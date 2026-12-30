@echo off
setlocal
cd /d "%~dp0" || exit /b 1
call Start.cmd --test || exit /b 1
for /f "usebackq tokens=*" %%i in (`"%ProgramFiles(x86)%\Microsoft Visual Studio\Installer\vswhere.exe" -latest -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath`) do set "VS=%%i"
if not defined VS exit /b 1
call :compile x86 || exit /b 1
call :compile x64 || exit /b 1
exit /b 0
:compile
setlocal
call "%VS%\VC\Auxiliary\Build\vcvarsall.bat" %1 || exit /b 1
set "D=dist\Nomkey-%1"
if not exist "%D%" mkdir "%D%"
cl /nologo /utf-8 /std:c++17 /EHsc /MT /O2 tests.cpp /Fe:tests.exe || exit /b 1
tests.exe || exit /b 1
cl /nologo /utf-8 /std:c++17 /MT /O2 /LD core.cpp /link /OUT:"%D%\NomCore.dll" /IMPLIB:NomCore.lib /DYNAMICBASE /NXCOMPAT || exit /b 1
"%SystemRoot%\Microsoft.NET\Framework\v4.0.30319\csc.exe" /nologo /codepage:65001 /target:winexe /platform:%1 /define:NATIVE /optimize+ /out:"%D%\Nomkey.exe" /resource:codes.tsv,codes.tsv /resource:WUBI-LICENSE.txt,WUBI-LICENSE.txt /r:System.Windows.Forms.dll /r:System.Drawing.dll Nomkey.cs || exit /b 1
for %%f in (words.tsv UNICODE-LICENSE.txt WUBI-LICENSE.txt LICENSE README.md) do copy /y %%f "%D%\" >nul || exit /b 1
start "" /wait "%CD%\%D%\Nomkey.exe" --test || exit /b 1
exit /b 0
