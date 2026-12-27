Unicode true
!include "MUI2.nsh"
!include "FileFunc.nsh"
!define EXE "ValoAim.exe"
!define UK "Software\Microsoft\Windows\CurrentVersion\Uninstall\ValoAim"
Name "발로 에임 연습장"
OutFile "..\dist\ValoAim-Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\ValoAim"
RequestExecutionLevel user
SetCompressor /SOLID lzma
VIProductVersion "${VER}.0"
VIAddVersionKey "ProductName" "ValoAim"
VIAddVersionKey "FileDescription" "ValoAim Setup"
VIAddVersionKey "FileVersion" "${VER}"
VIAddVersionKey "ProductVersion" "${VER}"
VIAddVersionKey "LegalCopyright" ""
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXE}"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Korean"
Section
  ClearErrors
  IfFileExists "$INSTDIR\${EXE}" 0 fresh
  Delete "$INSTDIR\${EXE}"
  IfErrors 0 fresh
  MessageBox MB_OK|MB_ICONEXCLAMATION "연습장이 실행 중입니다. 종료한 뒤 다시 설치해 주세요." /SD IDOK
  Abort
fresh:
  SetOutPath "$INSTDIR"
  File /r "..\dist\win-unpacked\*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$DESKTOP\발로 에임 연습장.lnk" "$INSTDIR\${EXE}"
  CreateShortcut "$SMPROGRAMS\발로 에임 연습장.lnk" "$INSTDIR\${EXE}"
  WriteRegStr HKCU "${UK}" "DisplayName" "발로 에임 연습장"
  WriteRegStr HKCU "${UK}" "DisplayVersion" "${VER}"
  WriteRegStr HKCU "${UK}" "DisplayIcon" "$INSTDIR\${EXE}"
  WriteRegStr HKCU "${UK}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${UK}" "NoModify" 1
  WriteRegDWORD HKCU "${UK}" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  WriteRegDWORD HKCU "${UK}" "EstimatedSize" $0
SectionEnd
Section "Uninstall"
  ClearErrors
  Delete "$INSTDIR\${EXE}"
  IfErrors 0 +3
  MessageBox MB_OK|MB_ICONEXCLAMATION "연습장이 실행 중입니다. 종료한 뒤 다시 시도해 주세요." /SD IDOK
  Abort
  Delete "$INSTDIR\locales\en-US.pak"
  Delete "$INSTDIR\locales\ko.pak"
  RMDir "$INSTDIR\locales"
  Delete "$INSTDIR\resources\app.asar"
  RMDir "$INSTDIR\resources"
  Delete "$INSTDIR\vulkan-1.dll"
  Delete "$INSTDIR\chrome_100_percent.pak"
  Delete "$INSTDIR\vk_swiftshader.dll"
  Delete "$INSTDIR\LICENSE.electron.txt"
  Delete "$INSTDIR\snapshot_blob.bin"
  Delete "$INSTDIR\LICENSES.chromium.html"
  Delete "$INSTDIR\ffmpeg.dll"
  Delete "$INSTDIR\d3dcompiler_47.dll"
  Delete "$INSTDIR\resources.pak"
  Delete "$INSTDIR\vk_swiftshader_icd.json"
  Delete "$INSTDIR\electron_wer.dll"
  Delete "$INSTDIR\v8_context_snapshot.bin"
  Delete "$INSTDIR\chrome_200_percent.pak"
  Delete "$INSTDIR\ValoAim.exe"
  Delete "$INSTDIR\icudtl.dat"
  Delete "$INSTDIR\dxcompiler.dll"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  Delete "$DESKTOP\발로 에임 연습장.lnk"
  Delete "$SMPROGRAMS\발로 에임 연습장.lnk"
  DeleteRegKey HKCU "${UK}"
SectionEnd
