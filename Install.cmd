@echo off
setlocal
cd /d "%~dp0" || exit /b 1
set "D=%LOCALAPPDATA%\Nomkey"
if exist "%D%" (
  echo Destination already exists. Back up and rename it before reinstalling.
  pause
  exit /b 1
)
mkdir "%D%" || exit /b 1
for %%f in (Start.cmd Nomkey.cs Engine.cs words.tsv codes.tsv WUBI-LICENSE.txt UNICODE-LICENSE.txt LICENSE README.md) do copy /y "%%f" "%D%\" >nul || exit /b 1
call "%D%\Start.cmd" || exit /b 1
powershell.exe -NoProfile -NonInteractive -Command "$w=New-Object -ComObject WScript.Shell; $s=$w.CreateShortcut((Join-Path ([Environment]::GetFolderPath('Programs')) 'Nomkey.lnk')); $s.TargetPath=Join-Path $env:D 'Nomkey.exe'; $s.WorkingDirectory=$env:D; $s.Save()"
