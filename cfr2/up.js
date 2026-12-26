const fs = require('fs');
const path = require('path');
const { PutObjectCommand } = require('@aws-sdk/client-s3');

const client = require('./client');

async function upModule(file, OBJECT_PATH, BUCKET) {
    const filename = path.basename(file);
    const objectPath = `${OBJECT_PATH}/${filename}`;
    const body = await fs.promises.readFile(file);

    if (body.length === 0) {
        throw new Error(`${filename} is 0 bytes locally; aborting upload`);
    }

    await client.send(
        new PutObjectCommand({
            Bucket: BUCKET,
            Key: objectPath,
            Body: body,
            ContentType: 'application/zip',
        })
    );

    console.log(`${filename} Uploaded to Cloudflare R2 (${body.length} bytes)`);
}

async function up(filepath, OBJECT_PATH, BUCKET) {
    let objectPath = OBJECT_PATH;
    if (OBJECT_PATH.length > 0) {
        objectPath = OBJECT_PATH + '/';
    }

    await upModule(filepath[0], objectPath + 'radarr', BUCKET);
    await upModule(filepath[1], objectPath + 'sonarr', BUCKET);
    await upModule(filepath[2], objectPath + 'prowlarr', BUCKET);
}

module.exports = up;