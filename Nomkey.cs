using System;
using System.IO;
using System.Text.RegularExpressions;

using System.Drawing;
using System.Text;
using System.Windows.Forms;
using System.Runtime.InteropServices;
using System.Collections.Generic;

[assembly: System.Reflection.AssemblyTitle("Nomkey")]
[assembly: System.Reflection.AssemblyCompany("Long Ngo")]
[assembly: System.Reflection.AssemblyCopyright("Copyright © 2026 Long Ngo · MIT")]
[assembly: System.Reflection.AssemblyVersion("0.5.0.0")]
class Nomkey : Form {
    readonly Dictionary<string,string> codes=new Dictionary<string,string>(StringComparer.OrdinalIgnoreCase);
    bool IsCode { get { return method.SelectedIndex>=4; } }
    void LoadCodes(){
        using(Stream stream=typeof(Nomkey).Assembly.GetManifestResourceStream("codes.tsv"))
        using(StreamReader reader=new StreamReader(stream,Encoding.UTF8)){
            string row;
            while((row=reader.ReadLine())!=null){
                string[] pair=row.Split('\t');
                codes.Add(pair[0],pair[1]);
            }
        }
    }
    void ShowCode(string raw){
        int mode=method.SelectedIndex-4;
        string[] samples={"AB → 明, ETLO → 漢","JEG → 明, KHK → 中","MK → 明, VS → 中"};
        current=raw.Trim();
        choices.Items.Clear();
        string chars;
        if(codes.TryGetValue("cws"[mode]+current,out chars)){
            choices.BeginUpdate();
            try{
                var it=System.Globalization.StringInfo.GetTextElementEnumerator(chars);
                while(it.MoveNext())choices.Items.Add(it.GetTextElement());
                if(choices.Items.Count>0)choices.SelectedIndex=0;
            }finally{choices.EndUpdate();}
        }
        preview.Text=current==""?samples[mode]:current.ToUpperInvariant()+"   ·   "+choices.Items.Count+" chữ";
        status.Text="Space / Enter chọn chữ    •    ↑ ↓ đổi chữ    •    Shift+Enter giữ mã    •    Esc bỏ mã";
    }
    static IEnumerable<string> ReadWords(){
#if PORTABLE
        using(Stream stream=typeof(Nomkey).Assembly.GetManifestResourceStream("words.tsv"))
        using(StreamReader reader=new StreamReader(stream,Encoding.UTF8)){
            string row;
            while((row=reader.ReadLine())!=null)yield return row;
        }
#else
        foreach(string row in File.ReadAllLines(Path.Combine(Application.StartupPath,"words.tsv"),Encoding.UTF8))yield return row;
#endif
    }
#if NATIVE
    [DllImport("NomCore.dll", CallingConvention=CallingConvention.Cdecl, CharSet=CharSet.Unicode, ExactSpelling=true)]
    [DefaultDllImportSearchPaths(DllImportSearchPath.AssemblyDirectory | DllImportSearchPath.System32)]
    static extern int compose(string input,int len,int mode,[Out] char[] dst,int cap);
#endif
    static string ConvertWord(string input,int mode){
        char[] dst=new char[64];
#if NATIVE
        int n=compose(input,input.Length,mode,dst,dst.Length);
#else
        int n=Engine.compose(input,input.Length,mode,dst,dst.Length);
#endif
        return n<0 ? input : new string(dst,0,n);
    }
    readonly Dictionary<string,string[]> words=new Dictionary<string,string[]>(StringComparer.OrdinalIgnoreCase);
    readonly ComboBox method=new ComboBox();
    readonly CheckBox han=new CheckBox(), modern=new CheckBox{AutoSize=true,Checked=true,Text="Dấu kiểu hoà"};
    readonly TextBox input=new TextBox(), editor=new TextBox();
    readonly ListBox choices=new ListBox();
    readonly Label preview=new Label(), status=new Label();
    static Color blue=Color.FromArgb(19,85,188);
    string current="";
    static Button ActionButton(string title,EventHandler click){
        Button b=new Button{Text=title,AutoSize=true,Height=38,FlatStyle=FlatStyle.Flat,BackColor=blue,ForeColor=Color.White};
        b.Click+=click;
        return b;
    }
    Nomkey(){
        Text="Nomkey   •   Long Ngo";
        Font=new Font("Segoe UI",11);
        BackColor=Color.FromArgb(240,246,255);
        ForeColor=Color.FromArgb(16,48,96);
        AutoScaleMode=AutoScaleMode.Dpi;
        MinimumSize=new Size(670,570);
        ClientSize=new Size(780,630);
        StartPosition=FormStartPosition.CenterScreen;
        foreach(string line in ReadWords()){
            string[] pair=line.Split('\t');
            if(pair.Length==2 && pair[0].Length>0 && pair[1].Length>0) words[pair[0]]=pair[1].Split(' ');
        }
        TableLayoutPanel grid=new TableLayoutPanel{Dock=DockStyle.Fill,ColumnCount=1,RowCount=8,Padding=new Padding(20)};
        grid.ColumnStyles.Add(new ColumnStyle(SizeType.Percent,100));
        foreach(int h in new int[]{60,48,45,40,90,0,52,34})
            grid.RowStyles.Add(h==0?new RowStyle(SizeType.Percent,100):new RowStyle(SizeType.Absolute,h));
        Controls.Add(grid);
        grid.Controls.Add(new Label{Text="  Nomkey     /     Soạn tiếng Việt và Hán Nôm",Dock=DockStyle.Fill,Font=new Font("Segoe UI",16,FontStyle.Bold),TextAlign=ContentAlignment.MiddleLeft,BackColor=blue,ForeColor=Color.White});
        FlowLayoutPanel bar=new FlowLayoutPanel{Dock=DockStyle.Fill};
        method.DropDownStyle=ComboBoxStyle.DropDownList;
        method.Items.AddRange(new object[]{"Telex","VNI","VIQR","Trực tiếp","Cangjie","Wubi 86","Song phím"});
        LoadCodes();
        method.SelectedIndex=0;
        han.Text="Hán Nôm  (Ctrl + Space)";
        han.AutoSize=true; han.Checked=true;
        bar.Controls.AddRange(new Control[]{method,han,modern,new Label{Text="Unicode",AutoSize=true,Padding=new Padding(10,4,0,0)}});
        grid.Controls.Add(bar);
        input.Font=new Font("Segoe UI",16); input.Dock=DockStyle.Fill; input.MaxLength=64;
        grid.Controls.Add(input);
        preview.Dock=DockStyle.Fill; preview.ForeColor=blue;
        grid.Controls.Add(preview);
        choices.Dock=DockStyle.Fill; choices.Font=new Font("Microsoft JhengHei",16);
        choices.MultiColumn=true; choices.ColumnWidth=80; choices.IntegralHeight=false;
        grid.Controls.Add(choices);
        editor.Multiline=true; editor.Dock=DockStyle.Fill; editor.ScrollBars=ScrollBars.Vertical;
        editor.Font=new Font("Segoe UI",15); editor.MaxLength=1000000;
        grid.Controls.Add(editor);
        FlowLayoutPanel actions=new FlowLayoutPanel{Dock=DockStyle.Fill};
        actions.Controls.AddRange(new Control[]{
            ActionButton("Chèn chữ",delegate{Commit(true,"");}),
            ActionButton("Chuyển đoạn",delegate{Try(ConvertSelection);}),
            ActionButton("Sao chép",delegate{Try(delegate{if(editor.TextLength>0){Clipboard.SetText(editor.Text);status.Text="Đã sao chép văn bản.";}});}),
            ActionButton("Lưu UTF-8",delegate{Try(delegate{
                using(SaveFileDialog d=new SaveFileDialog{Filter="Văn bản (*.txt)|*.txt",FileName="Nomkey.txt"}){
                    if(d.ShowDialog(this)==DialogResult.OK){ File.WriteAllText(d.FileName,editor.Text,new UTF8Encoding(true));editor.Modified=false;status.Text="Đã lưu văn bản."; }
                }
            });})
        });
        grid.Controls.Add(actions); status.Dock=DockStyle.Fill; grid.Controls.Add(status);
        modern.CheckedChanged+=UpdateView; input.TextChanged+=UpdateView; method.SelectedIndexChanged+=UpdateView; han.CheckedChanged+=UpdateView;
        choices.Click+=delegate{if(choices.SelectedIndex>=0)Commit(true,"");};
        Shown+=delegate{input.Focus();};
        FormClosing+=delegate(object sender,FormClosingEventArgs e){
            if((editor.Modified || input.TextLength>0) && MessageBox.Show("Đóng và bỏ nội dung chưa lưu?","Nomkey",MessageBoxButtons.YesNo)!=DialogResult.Yes)e.Cancel=true;
        };
        UpdateView(null,EventArgs.Empty);
    }
    void Try(Action act){try{act();}catch(Exception e){MessageBox.Show(e.Message,"Nomkey");}}
    static string ConvertText(string text,int mode){
        if(mode==6)return text;
        return Regex.Replace(text.Normalize(),@"\S+",delegate(Match token){
            string chunk=token.Value;
            if(Regex.IsMatch(chunk,@"@|://|^www\.|[\\/_]|\.[a-z]{2,}(?:$|[.,!?])",RegexOptions.IgnoreCase))return chunk;
            string pattern=mode%3==2?@"[a-zA-Z][a-zA-Z^+('~`?.:]*":@"[a-zA-Z0-9:]+";
            return Regex.Replace(chunk,pattern,delegate(Match hit){
                string part=hit.Value;
                int i=hit.Index,j=i+part.Length;
                if(part.Length>64 || Char.IsDigit(part[0]) || (i>0 && Char.IsLetter(chunk[i-1])) ||
                   (j<chunk.Length && Char.IsLetter(chunk[j])))return part;
                if(mode%3==2 && Regex.IsMatch(part,@"['~`?.].*[?.]$"))
                    return ConvertWord(part.Substring(0,part.Length-1),mode)+part[part.Length-1];
                return ConvertWord(part,mode);
            });
        });
    }
    int Mode(){return method.SelectedIndex==3?6:method.SelectedIndex+(modern.Checked?3:0);}
    void ConvertSelection(){
        if(IsCode){status.Text="Chuyển đoạn chỉ dùng cho Telex, VNI và VIQR.";return;}
        bool all=editor.SelectionLength==0;
        string old=all?editor.Text:editor.SelectedText;
        string next=ConvertText(old,Mode());
        if(next==old){status.Text="Không có thay đổi.";return;}
        if(all)editor.SelectAll();
        editor.SelectedText=next;
        editor.Modified=true;editor.Focus();status.Text="Đã chuyển đoạn sang Unicode. Ctrl+Z để hoàn tác.";
    }
    void UpdateView(object sender,EventArgs e){
        string raw=input.Text.Normalize();
        han.Enabled=modern.Enabled=!IsCode;
        if(IsCode){ShowCode(raw);return;}
        current=Mode()==6?raw:ConvertWord(raw,Mode());
        string other=Mode()==6?raw:ConvertWord(raw,(Mode()+3)%6);
        choices.Items.Clear();
        string[] list;
        if(han.Checked){
            foreach(string key in new string[]{current,other})
                if(words.TryGetValue(key,out list))
                    foreach(string c in list) if(!choices.Items.Contains(c))choices.Items.Add(c);
            if(choices.Items.Count>0)choices.SelectedIndex=0;
        }
        preview.Text=current==""?"Gõ một âm ở ô trên. Ví dụ lễ, phúc, lộc, thọ.":"Âm Việt     "+current+(han.Checked && choices.Items.Count==0?"     •     Chưa có chữ tương ứng":"");
        status.Text="Space chọn chữ    •    Enter giữ âm Việt    •    ↑ ↓ đổi chữ    •    Esc bỏ âm";
    }
    void Commit(bool choose,string tail){
        if(IsCode && choose && choices.SelectedIndex<0){status.Text="Chưa khớp mã. Shift+Enter để giữ mã.";return;}
        editor.SelectedText=(choose && choices.SelectedItem!=null ? choices.SelectedItem.ToString():current)+tail;
        editor.Modified=true; editor.ScrollToCaret(); input.Clear(); input.Focus();
    }
    protected override bool ProcessCmdKey(ref Message msg,Keys key){
        if(!IsCode && key==(Keys.Control|Keys.Space)){han.Checked=!han.Checked;input.Focus();return true;}
        if(input.Focused){
            if(key==Keys.Escape){input.Clear();return true;}
            if(IsCode && key==(Keys.Shift|Keys.Enter)){Commit(false,"");return true;}
            if(IsCode && (key==Keys.Enter||key==Keys.Space)){Commit(true,"");return true;}
            if(key==Keys.Space){Commit(true,choices.SelectedIndex<0?" ":"");return true;}
            if(key==Keys.Enter){Commit(false,current==""?Environment.NewLine:"");return true;}
            if((key==Keys.Down || key==Keys.Up) && choices.Items.Count>0){
                choices.SelectedIndex=(choices.SelectedIndex+(key==Keys.Down?1:-1)+choices.Items.Count)%choices.Items.Count;return true;
            }
        }
        return base.ProcessCmdKey(ref msg,key);
    }
    [STAThread]
    static int Main(string[] args){
        Application.EnableVisualStyles();
        try{
            using(Nomkey app=new Nomkey()){
                if(args.Length==2 && args[0]=="--office-fixture"){
                    app.input.Text="leex"; app.Commit(true,"");
                    string sample=ConvertText("Tieengs Vieetj",3)+" | "+app.editor.Text+app.words["người"][0];
                    using(FileStream output=new FileStream(args[1],FileMode.CreateNew,FileAccess.Write))
                    using(StreamWriter writer=new StreamWriter(output,new UTF8Encoding(true)))writer.Write(sample);
                    return sample=="Tiếng Việt | 禮𠊛"?0:1;
                }
                if(args.Length==1 && args[0]=="--test"){
                    if(ConvertWord("nguoi72",1)!="người" || ConvertWord("le^~",2)!="lễ")return 1;
                    if(ConvertText("Tooi yeeu Tieengs Vieetj!",3)!="Tôi yêu Tiếng Việt!")return 1;
                    app.input.Text="leex"; app.Commit(true,"");
                    string[] keys={"AB","jeg","mk"};
                    for(int i=0;i<keys.Length;i++){
                        app.method.SelectedIndex=i+4;
                        app.input.Text=keys[i];
                        app.Commit(true,"");
                    }
                    return app.editor.Text=="禮明明明"?0:1;
                }
                Application.Run(app);
            }
            return 0;
        }catch(Exception e){if(args.Length==0)MessageBox.Show(e.Message,"Nomkey");return 1;}
    }
}
