const fs = require('fs');
const path = require('path');

const servfetch = require('./servfetch');
const login = require('./login');

async function dlModule(SERVARR_IP, PORT, API_VER, KEY, dirPath, USER, PASS) {
    const data = await servfetch(SERVARR_IP, PORT, API_VER, KEY);
    const urlPath = data.path;
    const url = `${SERVARR_IP}:${PORT}${urlPath}`;
    const name = data.name;
    const destination = path.join(dirPath, name);

    await fs.promises.mkdir(dirPath, { recursive: true });

    const res = await login(url, SERVARR_IP, PORT, KEY, USER, PASS);

    if (!res.ok) {
        throw new Error(`${name} Download Error: HTTP ${res.status} ${res.statusText}`);
    }

    const contentType = res.headers.get('content-type') || '';
    if (res.redirected || contentType.includes('text/html')) {
        throw new Error(
            `${name} Download Error: Redirected to login/HTML (${res.url}). ` +
            `Set "Authentication Required" to "Disabled for Local Addresses" in Settings > General > Security (or check login credentials in .env).`
        );
    }

    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.length === 0) {
        throw new Error(`${name} Download Error: Received 0 bytes from ${url}`);
    }
    if (buffer[0] !== 0x50 || buffer[1] !== 0x4B) {
        throw new Error(`${name} Download Error: Downloaded file is not a valid ZIP archive (${buffer.length} bytes, content-type: ${contentType})`);
    }

    await fs.promises.writeFile(destination, buffer);
    console.log(`${name} Downloaded (${buffer.length} bytes)`);

    return destination;
}

async function dl(SERVARR_IP, PORT, KEY) {
    const radarrPath = 'backups/radarr';
    const sonarrPath = 'backups/sonarr';
    const prowlarrPath = 'backups/prowlarr';

    const filepath = [
        await dlModule(SERVARR_IP, PORT[0], 'v3', KEY[0], radarrPath, process.env.RADARR_USER, process.env.RADARR_PASS),
        await dlModule(SERVARR_IP, PORT[1], 'v3', KEY[1], sonarrPath, process.env.SONARR_USER, process.env.SONARR_PASS),
        await dlModule(SERVARR_IP, PORT[2], 'v1', KEY[2], prowlarrPath, process.env.PROWLR_USER, process.env.PROWLR_PASS),
    ];

    return filepath;
}

module.exports = dl;