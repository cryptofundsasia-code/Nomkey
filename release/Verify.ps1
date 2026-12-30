param(
 [Parameter(Mandatory)][string]$Folder,
 [switch]$Create,
 [switch]$BuildOnly,
 [string]$Publisher
)
$ErrorActionPreference='Stop'
$root=(Resolve-Path -LiteralPath $Folder).Path
$manifest=Join-Path $root 'SHA256SUMS.txt'
$files=@('Nomkey-x86.exe','Nomkey-x64.exe','LICENSE','UNICODE-LICENSE.txt','WUBI-LICENSE.txt')
if(!$BuildOnly -and [string]::IsNullOrWhiteSpace($Publisher)){throw 'Expected publisher subject required'}
function Get-Lines {
 foreach($name in $files){
    $p=Join-Path $root $name
    $hash=(Get-FileHash -LiteralPath $p -Algorithm SHA256).Hash.ToLowerInvariant()
    "$hash  $name"
 }
}
if($Create){Get-Lines | Set-Content -LiteralPath $manifest -Encoding ascii}
$expected=@(Get-Content -LiteralPath $manifest)
$actual=@(Get-Lines)
if($expected.Count -ne $files.Count -or ($actual -join "`n") -cne ($expected -join "`n")){throw 'SHA256SUMS mismatch'}
foreach($name in $files[0..1]){
 $p=Join-Path $root $name
 $sig=Get-AuthenticodeSignature -LiteralPath $p
 if(!$BuildOnly){
    if($sig.Status -ne 'Valid' -or $sig.SignatureType -ne 'Authenticode' -or !$sig.TimeStamperCertificate -or $sig.SignerCertificate.Subject -cne $Publisher){throw "Invalid signature, publisher or timestamp: $name"}
 }
 [pscustomobject]@{file=$name;sha256=(Get-FileHash -LiteralPath $p -Algorithm SHA256).Hash;signature=$sig.Status.ToString();publisher=$sig.SignerCertificate.Subject;thumbprint=$sig.SignerCertificate.Thumbprint;timestampCA=$sig.TimeStamperCertificate.Subject}
}
