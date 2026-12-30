#include <cstdint>
using Unit = char16_t;
#ifdef _WIN32
#define API extern "C" __declspec(dllexport)
#else
#define API extern "C"
#endif
// Keep this subset portable. tools.ts also emits the first-launch managed version.
static const Unit rows[] = u"aáàảãạăắằẳẵặâấầẩẫậeéèẻẽẹêếềểễệiíìỉĩịoóòỏõọôốồổỗộơớờởỡợuúùủũụưứừửữựyýỳỷỹỵAÁÀẢÃẠĂẮẰẲẴẶÂẤẦẨẪẬEÉÈẺẼẸÊẾỀỂỄỆIÍÌỈĨỊOÓÒỎÕỌÔỐỒỔỖỘƠỚỜỞỠỢUÚÙỦŨỤƯỨỪỬỮỰYÝỲỶỸỴ";
static const Unit tones[] = u"zsfrxj012345-'`?~.";
static int indexOf(Unit c) {
    if(c<'A' || (c>'z' && c<(Unit)192) || c>(Unit)7929) return -1;
    for(int i=0;i<144;i++) if(rows[i]==c) return i;
    return -1;
}
static int family(Unit c) {
    int p=indexOf(c);
    return p<0 ? -1 : p/6%12;
}
static Unit lower(Unit c) {
    return c>='A' && c<='Z' ? (Unit)(c+32) : c;
}
API int compose(const Unit* input, int len, int mode, Unit* dst, int cap) {
    if(!input || !dst || len<0 || len>64 || cap<len || mode<0 || mode>5) return -1;
    bool modern=mode>=3;
    mode=mode%3;
    int n=0, tone=0, pinned=-1;
    for(int k=0;k<len;k++) {
        Unit c=input[k], key=lower(c);
        // Optional explicit anchor. Only consume ':' directly before a tone key.
        if(key==':' && n>0 && family(dst[n-1])>=0 && k+1<len) {
            bool anchor=false;
            for(int j=1;j<6;j++) if(tones[mode*6+j]==lower(input[k+1])) anchor=true;
            if(anchor) { pinned=n-1; continue; }
        }
        // Triple Telex letters restore the two literal vowels (boong vs bông).
        if(mode==0 && n>0 && ((key=='o' && family(dst[n-1])==7) ||
             (key=='a' && family(dst[n-1])==2) || (key=='e' && family(dst[n-1])==4))) {
            int offset=key=='a'?12:6;
            dst[n-1]=rows[indexOf(dst[n-1])-offset]; dst[n++]=c; continue;
        }
        int last=-1;
        for(int i=n-1;i>=0;i--) if(family(dst[i])>=0) { last=i; break; }
        if(last>=0) {
            int t=-1;
            for(int j=0;j<6;j++) if(tones[mode*6+j]==key) t=j;
            if(t>=0 && (t>0 || tone>0)) {
                if(t==tone) { tone=0; dst[n++]=c; }
                else tone=t;
                continue;
            }
        }
        if((mode==1 && key=='9') || (mode!=1 && key=='d' && n>0 && lower(dst[n-1])=='d')) {
            int d=n-1;
            while(d>=0 && lower(dst[d])!='d') d--;
            if(d>=0) { dst[d]=(Unit)(dst[d]=='d' ? 0x111 : 0x110); continue; }
        }
        bool horn=key==(mode==0?'w':mode==1?'7':'+');
        bool breve=key==(mode==0?'w':mode==1?'8':'(');
        bool hat=key==(mode==1?'6':'^') && mode!=0;
        bool changed=false;
        for(int i=last;i>=0;i--) {
            int f=family(dst[i]), target=-1;
            if(f<0) continue;
            if((hat || (mode==0 && i==n-1 && key==lower(dst[i]))) && (f==0 || f==3 || f==6))
                target=f==0?2:f+1;
            if(breve && f==0) target=1;
            if(horn && (f==6 || f==9)) target=f+2-(f==9?1:0);
            if(target<0) continue;
            if(target==8 && i+1<n && i>0 && family(dst[i-1])==9 && !(i>1 && lower(dst[i-2])=='q'))
                dst[i-1]=rows[indexOf(dst[i-1])+6];
            dst[i]=rows[indexOf(dst[i])+6*(target-f)];
            changed=true;
            break;
        }
        if(changed) continue;
        int p=indexOf(c);
        if(p>=0 && p%6!=0) { tone=p%6; c=rows[p-tone]; }
        dst[n++]=c;
    }
    // A closed uơ cluster becomes ươ except after q.
    for(int j=1;j+1<n;j++) {
        if(family(dst[j])==8 && family(dst[j-1])==9 && !(j>1 && lower(dst[j-2])=='q'))
            dst[j-1]=rows[indexOf(dst[j-1])+6];
    }
    int first=-1, end=-1, strong=-1, count=0;
    for(int i=0;i<n;i++) {
        int f=family(dst[i]);
        if(f<0) continue;
        if(i==1 && i+1<n && family(dst[2])>=0 &&
           ((lower(dst[0])=='q' && f==9) || (lower(dst[0])=='g' && f==5))) continue;
        if(first<0) first=i;
        end=i; count++;
        if(f==1 || f==2 || f==4 || f==7 || f==8 || f==10) strong=i;
    }
    if(tone>0 && first>=0) {
        int at=strong>=0?strong:count>=3?first+1:end==n-1?first:end;
        if(modern && count==2 && end==n-1 && ((family(dst[first])==6 &&
            (family(dst[end])==0 || family(dst[end])==3)) ||
            (family(dst[first])==9 && family(dst[end])==11))) at=end;
        if(pinned>=0) at=pinned;
        if(family(dst[at])>=0) dst[at]=rows[indexOf(dst[at])+tone];
    }
    return n;
}
