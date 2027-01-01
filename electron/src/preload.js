const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('appMenus', {
    getMenu: () => ipcRenderer.invoke('app-menus:get'),
    trigger: (menuIndex, itemIndex) => ipcRenderer.invoke('app-menus:trigger', { menuIndex, itemIndex }),
});

contextBridge.exposeInMainWorld('windowControls', {
    minimize: () => ipcRenderer.send('window:minimize'),
    close: () => ipcRenderer.send('window:close')
});