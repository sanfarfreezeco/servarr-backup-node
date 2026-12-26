const servfetch = require('./servfetch');

async function parseTime(SERVARR_IP, PORT, API_VER, KEY) {
    const data = await servfetch(SERVARR_IP, PORT, API_VER, KEY);
    const time = new Date(data.time);

    let timeRes = time.getTime();

    return timeRes;
}

async function chktimes(SERVARR_IP, PORT, KEY) {
    const radarr = await parseTime(SERVARR_IP, PORT[0], 'v3', KEY[0]);
    const sonarr = await parseTime(SERVARR_IP, PORT[1], 'v3', KEY[1]);
    const prowlarr = await parseTime(SERVARR_IP, PORT[2], 'v1', KEY[2]);

    const times = [radarr, sonarr, prowlarr];
    let maxTime = Math.max(...times);

    return maxTime;
}

module.exports = chktimes;