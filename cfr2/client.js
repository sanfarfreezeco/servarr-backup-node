const { S3Client } = require('@aws-sdk/client-s3');

const client = new S3Client({
    region: 'auto',
    endpoint: `https://${process.env.ACCOUNT_ID}.r2.cloudflarestorage.com`,
    forcePathStyle: true,
    credentials: async () => {
        const accessKeyId = process.env.ACCESS_KEY;
        const secretAccessKey = process.env.SECRET_ACCESS_KEY;
        if (!accessKeyId || !secretAccessKey) {
            throw new Error('Missing R2_ACCESS_KEY_ID or R2_SECRET_ACCESS_KEY in .env');
        }
        return { accessKeyId, secretAccessKey };
    },
});

module.exports = client;
