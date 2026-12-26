async function servfetch(SERVARR_IP, PORT, API_VER, KEY) {
    const req = await fetch(`${SERVARR_IP}:${PORT}/api/${API_VER}/system/backup`, {
        method: 'GET',
        headers: {
            'X-Api-Key': KEY
        }
    });

    const res = JSON.parse(JSON.stringify(await req.json()))[0];
    
    return res;
}

module.exports = servfetch;