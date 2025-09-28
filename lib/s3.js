const {
    S3Client,
    ListBucketsCommand,
    DeleteBucketCommand,
    ListObjectsCommand,
    DeleteObjectCommand,
} = require("@aws-sdk/client-s3");

const rootusers = [
    /* add root users in formt {
        name: "name",
        accessKey: "accessKey",
        secretKey: "secretKey",
        id: "id",
    }*/
];


const deleteAllBuckets = async () => {
    try {
        for (let users of rootusers) {
            const client = new S3Client({
                region: "us-east-1",
                credentials: {
                    accessKeyId: users.accessKey,
                    secretAccessKey: users.secretKey,
                },
            });
            try {
                const data = await client.send(new ListBucketsCommand({}));
                for (let bucket of data.Buckets) {

                    const objects = await client.send(
                        new ListObjectsCommand({ Bucket: bucket.Name })
                    );
                    if (objects.Contents) {
                        for (let object of objects.Contents) {
                            try {
                                await client.send(
                                    new DeleteObjectCommand({
                                        Bucket: bucket.Name,
                                        Key: object.Key,
                                    })
                                );
                            } catch (e) {
                                console.log(e);
                            }
                        }
                    }

                    try {
                        await client.send(
                            new DeleteBucketCommand({ Bucket: bucket.Name })
                        );
                    } catch (e) {
                        console.log(e);
                    }

                    console.log(`Deleted bucket ${bucket.Name}`);
                }
            } catch (e) {
                console.log(e);
            }
        }
    } catch (e) {
        console.log(e);
    }
};

module.exports = {
    deleteAllBuckets,
};
