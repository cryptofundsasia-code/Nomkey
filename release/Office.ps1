param([Parameter(Mandatory)][string]$Folder)
$ErrorActionPreference='Stop'
$work=New-Item -ItemType Directory -Path (Join-Path $env:TEMP ([guid]::NewGuid().ToString()))
try{
 foreach($arch in 'x86','x64'){
    $path=Join-Path $Folder "Nomkey-$arch.exe"
    $proc=Start-Process -FilePath $path -ArgumentList "--office-fixture $arch.txt" -WorkingDirectory $work.FullName -Wait -PassThru
    if($proc.ExitCode -ne 0){throw "Fixture failed: $arch"}
    $text=[IO.File]::ReadAllText((Join-Path $work.FullName "$arch.txt"))
    if($text -cne 'Tiếng Việt | 禮𠊛'){throw 'Unexpected fixture'}
    foreach($product in 'Word','Excel','PowerPoint'){
        $app=$null
        $doc=$null
        $base=Join-Path $work.FullName $arch
        try{
            $app=New-Object -ComObject "$product.Application"
            $app.AutomationSecurity=3
            switch($product){
                'Word' {
                    $doc=$app.Documents.Add()
                    $doc.Content.Text=$text
                    $doc.SaveAs2("$base.docx",16)
                    $doc.Close(0)
                    $doc=$app.Documents.Open("$base.docx",$false,$true)
                    $value=$doc.Content.Text.TrimEnd([char]13)
                }
                'Excel' {
                    $doc=$app.Workbooks.Add()
                    $doc.Worksheets.Item(1).Range('A1').Value2=$text
                    $doc.SaveAs("$base.xlsx",51)
                    $doc.Close($false)
                    $doc=$app.Workbooks.Open("$base.xlsx",0,$true)
                    $value=$doc.Worksheets.Item(1).Range('A1').Value2
                }
                'PowerPoint' {
                    $doc=$app.Presentations.Add(0)
                    $slide=$doc.Slides.Add(1,12)
                    $shape=$slide.Shapes.AddTextbox(1,10,10,500,100)
                    $shape.TextFrame.TextRange.Text=$text
                    $doc.SaveAs("$base.pptx",24)
                    $doc.Close()
                    $doc=$app.Presentations.Open("$base.pptx",-1,0,0)
                    $value=$doc.Slides.Item(1).Shapes.Item(1).TextFrame.TextRange.Text
                }
            }
            if($value -cne $text){throw "$product Unicode mismatch"}
            [pscustomobject]@{arch=$arch;product=$product;version=$app.Version;result='PASS';test='save-reopen-unicode'}
        }finally{
            if($doc){$doc.Close()}
            if($app){$app.Quit();[void][Runtime.InteropServices.Marshal]::FinalReleaseComObject($app)}
        }
    }
 }
}finally{Remove-Item -LiteralPath $work.FullName -Recurse -Force}
