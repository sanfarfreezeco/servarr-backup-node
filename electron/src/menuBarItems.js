const { app } = require("electron");

const isMac = process.platform === 'darwin';

const menuBarItems = [
    {
        label: app.name,
        submenu: [
            { role: 'about' },
            ...(isMac 
                ? [
                    { type: 'separator' },
                    { role: 'services' },
                    { type: 'separator' },
                    { role: 'hide' },
                    { role: 'hideOthers' },
                    { role: 'unhide' },
                    { type: 'separator' },
                    { role: 'quit' }
                ] : []
            )
        ]
    },
    {
        label: 'File',
        submenu: [
            ...(isMac
                ? [
                    { role: 'close' }
                ] : [
                    { role: 'quit' }
                ]
            )
        ]
    },

    // Dev //
    {
        label: 'Dev',
        submenu: [
            { role: 'toggleDevTools' }
        ]
    }
];

module.exports = menuBarItems;