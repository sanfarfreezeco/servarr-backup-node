require("dotenv").config();

const cron = require('node-cron');

const chktimes = require('./servarr/chktimes');
const dl = require('./servarr/dl');
const up = require('./cfr2/up');
const del = require('./cfr2/del');
const rm = require('./local/rm');
const delayer = require("./local/delayer");

const SERVARR_IP = 'http://localhost';
const RADARR_PORT = '8088';
const SONARR_PORT = '8089';
const PROWLARR_PORT = '8087';
const RADARR_KEY = process.env.RADARR_KEY;
const SONARR_KEY = process.env.SONARR_KEY;
const PROWLARR_KEY = process.env.PROWLR_KEY;

const PORTS = [RADARR_PORT, SONARR_PORT, PROWLARR_PORT];
const KEYS = [RADARR_KEY, SONARR_KEY, PROWLARR_KEY];

let bucket = "aurellyan";
let folder = "servarr-bak";

let maxBackups = "8";
let delayBackups = "10"; // Minutes

(async () => {
    console.log("Starting Servarr Backup App...");

    const time = delayer(await chktimes(SERVARR_IP, PORTS, KEYS), delayBackups);
    const hour = time.hour;
    const minute = time.minute;
    cron.schedule(`${minute} ${hour} * * *`, main);

    console.log(`Automatic Backup in everyday at ${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`);
})();

async function main() {
    console.log("Starting Backup Schedule...");

    const filepath = await dl(SERVARR_IP, PORTS, KEYS);
    await up(filepath, folder, bucket);

    console.log("Starting Cleaning...");
    await del(bucket, folder, maxBackups);
    rm(maxBackups);

    const now = new Date();
    console.log(`Done Backuping Schedule at ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`);
}