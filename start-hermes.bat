@echo off
setlocal

cd /d "%~dp0"

echo ============================================
echo   HERMES-IDE dev launcher
echo ============================================
echo.
echo Host:      http://127.0.0.1:1420/
echo Interface: Tauri window
echo.

where npm >nul 2>nul
if errorlevel 1 (
  echo [ERROR] npm was not found in PATH.
  echo Install Node.js or add npm to PATH, then run this file again.
  pause
  exit /b 1
)

if not exist "package.json" (
  echo [ERROR] package.json was not found in %CD%.
  pause
  exit /b 1
)

echo Starting HERMES...
echo Tauri will start the host first, then open the interface window.
echo.

for /f %%P in ('powershell -NoProfile -ExecutionPolicy Bypass -Command "$root=(Resolve-Path '.').Path; $p=Get-Process -Name hermes-ide -ErrorAction SilentlyContinue | Where-Object { $_.Path -like ($root + '*') } | Select-Object -First 1; if ($p) { Add-Type 'using System; using System.Runtime.InteropServices; public class Win32 { [DllImport(\"user32.dll\")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow); [DllImport(\"user32.dll\")] public static extern bool SetForegroundWindow(IntPtr hWnd); }'; [Win32]::ShowWindow($p.MainWindowHandle, 9) | Out-Null; [Win32]::SetForegroundWindow($p.MainWindowHandle) | Out-Null; $p.Id }"') do set EXISTING_HERMES_PID=%%P

if defined EXISTING_HERMES_PID (
  echo HERMES is already running. Brought existing window to front.
  echo Process ID: %EXISTING_HERMES_PID%
  echo.
  pause
  exit /b 0
)

set TAURI_DEV_HOST=127.0.0.1
npm run tauri dev

echo.
echo HERMES exited.
pause
endlocal
