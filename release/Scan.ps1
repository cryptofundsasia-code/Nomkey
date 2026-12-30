param([Parameter(Mandatory)][string]$Folder)
$ErrorActionPreference='Stop'
$state=Get-MpComputerStatus
if(!$state.AntivirusEnabled -or !$state.AMServiceEnabled -or !$state.RealTimeProtectionEnabled -or $state.AntivirusSignatureAge -gt 1 -or $null -eq $state.AntivirusSignatureLastUpdated){throw 'Defender inactive or definitions stale'}
$tool=Get-ChildItem "$env:ProgramData\Microsoft\Windows Defender\Platform\*\MpCmdRun.exe" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
if(!$tool){$tool=Get-Item "$env:ProgramFiles\Windows Defender\MpCmdRun.exe"}
$dir=(Resolve-Path -LiteralPath $Folder).Path
foreach($arch in 'x86','x64'){
 $path=Join-Path $dir "Nomkey-$arch.exe"
 $hash=(Get-FileHash -LiteralPath $path).Hash
 $started=Get-Date
 & $tool.FullName -Scan -ScanType 3 -File $path | Out-Host
 if($LASTEXITCODE -ne 0){throw "Defender scan failed or threat detected: $arch"}
 if(Get-MpThreatDetection | Where-Object {$_.InitialDetectionTime -ge $started}){throw "Defender detected a threat during scan"}
 if((Get-FileHash -LiteralPath $path).Hash -ne $hash){throw 'File changed during scan'}
}
[pscustomobject]@{result='PASS';engine=$state.AMEngineVersion;definitions=$state.AntivirusSignatureVersion;updated=$state.AntivirusSignatureLastUpdated.ToUniversalTime().ToString('o');utc=[DateTime]::UtcNow.ToString('o')}
