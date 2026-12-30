using System;
using System.IO;
using System.Drawing;
using System.Text;
using System.Windows.Forms;
using System.Runtime.InteropServices;
using System.Collections.Generic;

class Nomkey : Form {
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
    readonly CheckBox han=new CheckBox();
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
        foreach(string line in File.ReadAllLines(Path.Combine(Application.StartupPath,"words.tsv"),Encoding.UTF8)){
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
        method.Items.AddRange(new object[]{"Telex","VNI","VIQR","Trực tiếp"});
        method.SelectedIndex=0;
        han.Text="Hán Nôm  (Ctrl + Space)";
        han.AutoSize=true; han.Checked=true;
        bar.Controls.AddRange(new Control[]{method,han,new Label{Text="Đầu ra Unicode",AutoSize=true,Padding=new Padding(10,4,0,0)}});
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
            ActionButton("Xuống dòng",delegate{Commit(true,Environment.NewLine);}),
            ActionButton("Sao chép",delegate{Try(delegate{if(editor.TextLength>0){Clipboard.SetText(editor.Text);status.Text="Đã sao chép văn bản.";}});}),
            ActionButton("Lưu UTF-8",delegate{Try(delegate{
                using(SaveFileDialog d=new SaveFileDialog{Filter="Văn bản (*.txt)|*.txt",FileName="Nomkey.txt"}){
                    if(d.ShowDialog(this)==DialogResult.OK){ File.WriteAllText(d.FileName,editor.Text,new UTF8Encoding(true));editor.Modified=false;status.Text="Đã lưu văn bản."; }
                }
            });})
        });
        grid.Controls.Add(actions); status.Dock=DockStyle.Fill; grid.Controls.Add(status);
        input.TextChanged+=UpdateView; method.SelectedIndexChanged+=UpdateView; han.CheckedChanged+=UpdateView;
        choices.Click+=delegate{if(choices.SelectedIndex>=0)Commit(true,"");};
        Shown+=delegate{input.Focus();};
        FormClosing+=delegate(object sender,FormClosingEventArgs e){
            if((editor.Modified || input.TextLength>0) && MessageBox.Show("Đóng và bỏ nội dung chưa lưu?","Nomkey",MessageBoxButtons.YesNo)!=DialogResult.Yes)e.Cancel=true;
        };
        UpdateView(null,EventArgs.Empty);
    }
    void Try(Action act){try{act();}catch(Exception e){MessageBox.Show(e.Message,"Nomkey");}}
    void UpdateView(object sender,EventArgs e){
        current=method.SelectedIndex==3?input.Text:ConvertWord(input.Text,method.SelectedIndex);
        choices.Items.Clear();
        string[] list;
        if(han.Checked && words.TryGetValue(current,out list)){
            choices.Items.AddRange(list);choices.SelectedIndex=0;
        }
        preview.Text=current==""?"Gõ một âm ở ô trên. Ví dụ lễ, phúc, lộc, thọ.":"Âm Việt     "+current+(han.Checked && choices.Items.Count==0?"     •     Chưa có chữ tương ứng":"");
        status.Text="Space chọn chữ    •    Enter giữ âm Việt    •    ↑ ↓ đổi chữ    •    Esc bỏ âm";
    }
    void Commit(bool choose,string tail){
        editor.SelectedText=(choose && choices.SelectedItem!=null ? choices.SelectedItem.ToString():current)+tail;
        editor.Modified=true; editor.ScrollToCaret(); input.Clear(); input.Focus();
    }
    protected override bool ProcessCmdKey(ref Message msg,Keys key){
        if(key==(Keys.Control|Keys.Space)){han.Checked=!han.Checked;input.Focus();return true;}
        if(input.Focused){
            if(key==Keys.Escape){input.Clear();return true;}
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
                if(args.Length==1 && args[0]=="--test"){
                    if(ConvertWord("nguoi72",1)!="người" || ConvertWord("le^~",2)!="lễ")return 1;
                    app.input.Text="leex"; app.Commit(true,"");
                    return app.editor.Text=="禮"?0:1;
                }
                Application.Run(app);
            }
            return 0;
        }catch(Exception e){if(args.Length==0)MessageBox.Show(e.Message,"Nomkey");return 1;}
    }
}
