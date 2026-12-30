$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot)
$compiler=Join-Path $env:SystemRoot 'Microsoft.NET\Framework\v4.0.30319\csc.exe'
if(Test-Path out){throw 'Build requires a clean output directory.'}
New-Item out -ItemType Directory | Out-Null
foreach($arch in 'x86','x64'){
    $exe="out\Nomkey-$arch.exe"
    & $compiler /nologo /target:winexe /codepage:65001 "/platform:$arch" /define:PORTABLE /optimize+ "/out:$exe" /resource:words.tsv,words.tsv /resource:LICENSE,LICENSE /resource:UNICODE-LICENSE.txt,UNICODE-LICENSE.txt /resource:codes.tsv,codes.tsv /resource:WUBI-LICENSE.txt,WUBI-LICENSE.txt /r:System.Windows.Forms.dll /r:System.Drawing.dll Nomkey.cs Engine.cs
    if($LASTEXITCODE -ne 0){throw "Compile failed: $arch"}
    $process=Start-Process -FilePath (Resolve-Path $exe).Path -ArgumentList '--test' -Wait -PassThru
    if($process.ExitCode -ne 0){throw "Self-test failed: $arch"}
}
Copy-Item LICENSE,UNICODE-LICENSE.txt,WUBI-LICENSE.txt out
