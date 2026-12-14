const { app, BrowserWindow, Tray, Menu, screen, ipcMain, nativeImage } = require('electron');
const path = require('path');

let gameWindow;
let petWindow;
let tray;
let quitting = false;
let lastPetState = null;

function makeGameWindow() {
  gameWindow = new BrowserWindow({
    width: 1120, height: 900, minWidth: 760, minHeight: 650,
    show: false, backgroundColor: '#eef5e9', autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }
  });
  gameWindow.loadFile(path.join(__dirname, 'game', 'index.html'));
  gameWindow.once('ready-to-show', () => gameWindow.show());
  gameWindow.on('close', e => {
    if (!quitting) { e.preventDefault(); gameWindow.hide(); }
  });
}

function makePetWindow() {
  const display = screen.getPrimaryDisplay();
  const { width } = display.workAreaSize;
  petWindow = new BrowserWindow({
    width: 310, height: 84, x: Math.round((width - 310) / 2), y: 12,
    frame: false, transparent: true, resizable: false, movable: false,
    minimizable: false, maximizable: false, closable: false,
    skipTaskbar: true, alwaysOnTop: true, show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }
  });
  petWindow.setAlwaysOnTop(true, 'screen-saver');
  petWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  petWindow.loadFile(path.join(__dirname, 'overlay.html'));
  petWindow.once('ready-to-show', () => petWindow.show());
  petWindow.on('closed', () => { petWindow = null; });
}

function showGame() {
  if (!gameWindow) return;
  if (gameWindow.isMinimized()) gameWindow.restore();
  gameWindow.show(); gameWindow.focus();
}

app.whenReady().then(() => {
  app.setAppUserModelId('com.littlewildling.desktop');
  makeGameWindow();
  makePetWindow();
  const icon = nativeImage.createFromPath(path.join(__dirname, 'assets', 'tray.png'));
  tray = new Tray(icon);
  tray.setToolTip('Little Wildling');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Open Little Wildling', click: showGame },
    { type: 'separator' },
    { label: 'Quit Little Wildling', click: () => { quitting = true; app.quit(); } }
  ]));
  tray.on('double-click', showGame);

  ipcMain.on('wildling-state', (_event, state) => {
    lastPetState = state;
    if (petWindow && !petWindow.isDestroyed()) petWindow.webContents.send('wildling-state', state);
  });
  ipcMain.on('show-game', showGame);

  // Read the desktop cursor position so the companion can playfully follow it
  // even when the pointer is over another application or browser tab.
  setInterval(() => {
    if (!petWindow || petWindow.isDestroyed()) return;
    const p = screen.getCursorScreenPoint();
    const b = petWindow.getBounds();
    petWindow.webContents.send('desktop-pointer', { x: p.x - b.x, y: p.y - b.y, inside: p.x >= b.x && p.x <= b.x+b.width && p.y >= b.y && p.y <= b.y+b.height });
  }, 90);

  app.on('activate', showGame);
});

app.on('before-quit', () => { quitting = true; });
app.on('window-all-closed', () => { /* Keep the companion and tray alive until Quit is chosen. */ });
