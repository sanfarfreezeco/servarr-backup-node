const { app, BrowserWindow, ipcMain, Menu } = require('electron');
const path = require('path');

const menuBarItems = require('./menuBarItems');

const isMac = process.platform === 'darwin';

const menu = Menu.buildFromTemplate(menuBarItems);
Menu.setApplicationMenu(menu);

let aboutWin = null;

function createAboutWindow(parent) {
    if (aboutWin) {
        aboutWin.focus();
        return;
    }

    aboutWin = new BrowserWindow({
        width: 400,
        height: 300,
        parent,
        modal: true,
        resizable: false,
        frame: false,
        transparent: true,
        thickFrame: false,
        hasShadow: false,
        backgroundColor: '#00000000',
        webPreferences: {
            preload: path.join(__dirname, 'preload.js')
        }
    });

    aboutWin.loadFile(path.join(__dirname, 'about.html'));
    aboutWin.on('closed', () => {
        aboutWin = null;
    });
}

function createWindow() {
    const win = new BrowserWindow({
        width: 800,
        height: 600,
        resizable: false,
        frame: false,
        transparent: true,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js')
        }
    });

    win.loadFile(path.join(__dirname, 'setup.html'));
}

ipcMain.handle('app-menus:get', () => {
    const appMenus = Menu.getApplicationMenu();
    if (!appMenus) return [];
    return appMenus.items.map((item, menuIndex) => ({
        menuIndex,
        label: item.label,
        items: (item.submenu?.items || []).map((sub, itemIndex) => ({
            itemIndex,
            type: sub.type,
            label: sub.label,
        })),
    }));
});

ipcMain.handle('app-menus:trigger', (event, { menuIndex, itemIndex }) => {
    const targetWindow = BrowserWindow.fromWebContents(event.sender);
    const item = Menu.getApplicationMenu()?.items[menuIndex]?.submenu?.items[itemIndex];
    if (!targetWindow || !item) return;

    switch ((item.role || '').toLowerCase()) {
        case 'about': return createAboutWindow(targetWindow);
        case 'quit': return app.quit();
        case 'close': return targetWindow.close();
        case 'toggledevtools': return event.sender.toggleDevTools();
        default: if (typeof item.click === 'function') item.click(item, targetWindow, event.sender);
    }
});

ipcMain.on('window:minimize', (event) => {
    BrowserWindow.fromWebContents(event.sender)?.minimize();
});

ipcMain.on('window:close', (event) => {
    BrowserWindow.fromWebContents(event.sender)?.close();
});

app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (!isMac) {
        app.quit();
    }
});