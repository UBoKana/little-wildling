const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('wildlingDesktop', {
  sendState: state => ipcRenderer.send('wildling-state', state),
  showGame: () => ipcRenderer.send('show-game'),
  onState: callback => ipcRenderer.on('wildling-state', (_event, state) => callback(state)),
  onPointer: callback => ipcRenderer.on('desktop-pointer', (_event, point) => callback(point))
});

// The game already publishes its saved state through this same-window message.
window.addEventListener('message', event => {
  const d = event.data;
  if (d?.type === 'LITTLE_WILDLING_STATE' && d.state) {
    ipcRenderer.send('wildling-state', {
      ...d.state, art: d.art, name: d.name, status: d.status,
      playful: d.playful, sleeping: d.state.sleepUntil > Date.now()
    });
  }
});
