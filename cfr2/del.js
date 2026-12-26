const { DeleteObjectCommand, paginateListObjectsV2 } = require('@aws-sdk/client-s3');

const client = require('./client');

const APPS = ['radarr', 'sonarr', 'prowlarr'];

async function getList(BUCKET, OBJECT_PATH, name, maxBackups) {
    const limit = Number(maxBackups);
    const basePrefix = OBJECT_PATH ? `${OBJECT_PATH.replace(/\/+$/, '')}/` : '';
    const prefix = `${basePrefix}${name}/`;

    const objectRes = [];
    for await (const page of paginateListObjectsV2(
        { client },
        { Bucket: BUCKET, Prefix: prefix }
    )) {
        for (const obj of page.Contents || []) {
            if (obj.Key && obj.Key.endsWith('.zip')) {
                objectRes.push(obj);
            }
        }
    }

    if (objectRes.length <= limit) return [];

    objectRes.sort((a, b) => new Date(a.LastModified) - new Date(b.LastModified));
    return objectRes.slice(0, objectRes.length - limit).map((obj) => obj.Key);
}

async function delModule(BUCKET, object) {
    await client.send(
        new DeleteObjectCommand({
            Bucket: BUCKET,
            Key: object,
        })
    );
}

async function del(BUCKET, OBJECT_PATH, maxBackups) {
    const oldFiles = [];
    for (const app of APPS) {
        const keys = await getList(BUCKET, OBJECT_PATH, app, maxBackups);
        oldFiles.push(...keys);
    }

    if (oldFiles.length < 1) return;

    for (const file of oldFiles) {
        await delModule(BUCKET, file);

        console.log(`${file} Has Been Deleted from Cloudflare R2`);
    }
}

module.exports = del;
