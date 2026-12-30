# Run in a dedicated interactive Windows test account with real Office.
param(
 [Parameter(Mandatory)][string]$Folder,
 [Parameter(Mandatory)][ValidatePattern('^[a-f0-9]{40}$')][string]$Commit,
 [Parameter(Mandatory)][string]$Publisher,
 [switch]$Publish
)
$ErrorActionPreference='Stop'
$repo='cryptofundsasia-code/Nomkey'
$tag='v0.5.0'
$root=(Resolve-Path -LiteralPath $Folder).Path
$report=[ordered]@{tag=$tag;commit=$Commit;time=[DateTime]::UtcNow.ToString('o');result='INCOMPLETE';verification='PENDING';chrome='PENDING';defender='PENDING';office='PENDING'}
$reportFile=Join-Path $root 'Nomkey-QA.json'
function Save-Report {
 $report | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $reportFile -Encoding utf8
}
function Get-Draft {
 $result=gh api "repos/$repo/releases?per_page=100"
 if($LASTEXITCODE -ne 0){throw 'GitHub releases inaccessible'}
 $items=@(($result -join "`n" | ConvertFrom-Json) | Where-Object {$_.tag_name -ceq $tag -and $_.draft -and $_.target_commitish -ceq $Commit})
 if($items.Count -ne 1){throw 'Matching draft not found'}
 return $items[0]
}
function Confirm-Assets($draft,$names){
 if($draft.assets.Count -ne $names.Count){throw 'Unexpected asset count'}
 foreach($name in $names){
    $asset=@($draft.assets | Where-Object {$_.name -ceq $name})
    $local=(Get-FileHash -LiteralPath (Join-Path $root $name) -Algorithm SHA256).Hash
    if($asset.Count -ne 1 -or $asset[0].digest -ne "sha256:$local"){throw "Remote asset mismatch: $name"}
 }
}
$names=@('Nomkey-x64.exe','Nomkey-x86.exe','LICENSE','UNICODE-LICENSE.txt','WUBI-LICENSE.txt','SHA256SUMS.txt','Build.json')
try{
 $draft=Get-Draft
 Confirm-Assets $draft $names
 $build=Get-Content -Raw -LiteralPath (Join-Path $root 'Build.json') | ConvertFrom-Json
 if($build.commit -cne $Commit -or $build.profileType -cne 'PublicTrust'){throw 'Wrong build metadata'}
 $report.verification=@(& "$PSScriptRoot/Verify.ps1" -Folder $root -Publisher $Publisher)
 $chrome=Get-Process chrome -ErrorAction Stop | Select-Object -First 1
 if(!$chrome.Path -or (Get-AuthenticodeSignature -LiteralPath $chrome.Path).Status -ne 'Valid' -or $chrome.Company -notlike 'Google*'){throw 'Open genuine Chrome first'}
 foreach($file in $names[0..1]){
    $zone=Get-Content -LiteralPath (Join-Path $root $file) -Stream Zone.Identifier -Raw
    if($zone -notmatch '(?m)^ZoneId=3\s*$' -or $zone -notmatch '(?mi)^HostUrl=https://(github\.com|[a-z0-9.-]+\.githubusercontent\.com)/'){throw 'Expected GitHub Internet download marking'}
 }
 $answer=Read-Host 'Inspect Chrome Downloads. Type PASS only if Safe Browsing was active, both EXEs finished without warning, bypass or exception'
 if($answer -cne 'PASS'){throw 'Chrome review not passed'}
 $report.chrome=@{version=$chrome.FileVersion;method='human observation in Chrome Downloads + Internet zone';result='PASS'}
 $report.defender=& "$PSScriptRoot/Scan.ps1" -Folder $root
 if($report.defender.result -ne 'PASS'){throw 'No Defender result'}
 if(Get-Process WINWORD,EXCEL,POWERPNT -ErrorAction SilentlyContinue){throw 'Use a clean QA session with Office closed'}
 $report.office=@(& "$PSScriptRoot/Office.ps1" -Folder $root)
 if($report.office.Count -ne 6 -or @($report.office | Where-Object {$_.result -ne 'PASS'}).Count){throw 'Office checks incomplete'}
 Confirm-Assets (Get-Draft) $names
 $report.result='PASS'
} catch {
 $report.result='BLOCKED'
 $report.failure=$_.Exception.Message
 throw
} finally {Save-Report}
if($Publish){
 gh release upload $tag $reportFile --repo $repo
 if($LASTEXITCODE -ne 0){throw 'QA upload failed. Draft retained.'}
 $final=Get-Draft
 if($final.id -ne $draft.id){throw 'Draft changed'}
 Confirm-Assets $final ($names+@('Nomkey-QA.json'))
 gh api --method PATCH "repos/$repo/releases/$($final.id)" -F draft=false --jq .html_url
 if($LASTEXITCODE -ne 0){throw 'Cannot confirm publication. Inspect GitHub before retrying.'}
}
