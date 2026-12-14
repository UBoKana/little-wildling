# Little Wildling — Windows desktop build

This packages the supplied Little Wildling game as a Windows desktop application. The desktop companion is a separate transparent, always-on-top window, so it remains visible over browser tabs and other applications. It polls the desktop pointer and lets a playful pet chase the cursor. The game itself stores progress in Electron's persistent app profile using its existing localStorage autosave.

## Build the Windows installer

Requires Windows 10/11, Node.js 20+ and an internet connection for the first dependency install.

1. Install Node.js LTS from https://nodejs.org/ if it is not already installed.
2. Open this folder in File Explorer.
3. Double-click `build-windows.bat`.
4. When it finishes, the installer is in `release\Little-Wildling-Setup-1.0.0.exe`.

The installer creates Start Menu and Desktop shortcuts and launches the game after installation. Closing the game window hides it to the system tray; use the tray menu to reopen or quit. The pet overlay stays above normal application windows until you quit the app.

## Developer run

```powershell
npm install
npm start
```
