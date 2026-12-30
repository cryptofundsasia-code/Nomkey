#include "core.cpp"
#include <cassert>
#include <string>
#include <random>
#include <iostream>
int main(){
    Unit buf[65]={};
    int total=0;
    auto check=[&](int m,std::u16string s,std::u16string want){
        int n=compose(s.data(),(int)s.size(),m,buf,64);
        if(n<0 || std::u16string(buf,n)!=want){std::cerr<<"case "<<total<<" failed\n"; std::abort();}
        total++;
    };
    check(0,u"leex",u"lễ"); check(1,u"le64",u"lễ"); check(2,u"le^~",u"lễ");
    check(0,u"nguwowif",u"người"); check(1,u"nguoi72",u"người");
    check(2,u"nguo+i`",u"người"); check(0,u"Tieengs",u"Tiếng");
    check(0,u"Vieetj",u"Việt"); check(0,u"DDAATS",u"ĐẤT");
    check(0,u"quas",u"quá"); check(0,u"giaf",u"già"); check(0,u"hoaf",u"hòa");
    check(0,u"tieengsz",u"tiêng"); check(0,u"ass",u"as"); check(1,u"123",u"123");
    check(1,u"d9u7o72ng",u"đường"); check(2,u"dda(.ng",u"đặng");
    check(3,u"hoaf",u"hoà"); check(4,u"thuy3",u"thuỷ"); check(5,u"gi:.a",u"gịa");
    check(3,u"boong",u"bông"); check(3,u"booong",u"boong"); check(3,u"huow",u"huơ");
    check(3,u"gi:ja",u"gịa"); check(4,u"dui:2",u"duì"); check(5,u"ia:?",u"iả");
    for(int m=0;m<3;m++) for(int i=0;i<144;i++){
        std::u16string s(1,rows[i-i%6]);
        if(i%6) s+=tones[m*6+i%6];
        check(m,s,std::u16string(1,rows[i]));
    }
    assert(compose(nullptr,0,0,buf,64)==-1);
    assert(compose(u"x",1,0,buf,0)==-1);
    assert(compose(u"x",1,6,buf,1)==-1);
    assert(compose(u"x",65,0,buf,64)==-1);
    std::mt19937 rng(42);
    for(int i=0;i<50000;i++){
        Unit s[64]; int len=rng()%65;
        for(auto &c:s)c=(Unit)(32+rng()%65536);
        buf[len]=1234;
        int n=compose(s,len,i%6,buf,len);
        assert(n>=0 && n<=len && buf[len]==1234);
    }
    std::cout<<total<<" vectors, 4 bounds, 50000 random cases passed\n";
}
