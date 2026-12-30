@echo off
setlocal
cd /d "%~dp0" || exit /b 1
set "CSC=%SystemRoot%\Microsoft.NET\Framework\v4.0.30319\csc.exe"
if not exist "%CSC%" (
  echo Requires .NET Framework 4.8 with csc.exe.
  if /i "%~1"=="--test" exit /b 1
  pause
  exit /b 1
)
"%CSC%" /nologo /codepage:65001 /target:winexe /platform:anycpu /optimize+ /out:Nomkey.exe /resource:codes.tsv,codes.tsv /resource:WUBI-LICENSE.txt,WUBI-LICENSE.txt /r:System.Windows.Forms.dll /r:System.Drawing.dll Nomkey.cs Engine.cs
if errorlevel 1 goto failed
start "" /wait "%CD%\Nomkey.exe" --test
if errorlevel 1 goto failed
if /i "%~1"=="--test" exit /b 0
start "" "%CD%\Nomkey.exe"
exit /b 0
:failed
echo Build or self-test failed. Close any running Nomkey and check folder permissions.
if /i "%~1"=="--test" exit /b 1
pause
exit /b 1
