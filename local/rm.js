const fs = require('fs');
const path = require('path');

const APPS = ['radarr', 'sonarr', 'prowlarr'];

function listFiles(APPS, maxBackups) {
    const folder = path.join('backups', APPS);
    const files = fs.readdirSync(folder);

    const sorted = files.map(name => ({
        name,
        mod: fs.statSync(path.join(folder, name)).mtimeMs
    }));

    sorted.sort((a, b) => a.mod - b.mod);
    return sorted.slice(0, sorted.length - maxBackups).map(file => path.join(folder, file.name));
}

function rmModule(file) {
    fs.rmSync(file);
}

function rm(maxBackups) {
    const oldFiles = [];

    for (const app of APPS) {
        const name = listFiles(app, maxBackups);
        oldFiles.push(...name);
    }

    if (oldFiles.length < 1) return;

    for (const file of oldFiles) {
        rmModule(file);

        console.log(`${file} Has Been Deleted from "backup" folder`);
    }
}

module.exports = rm;