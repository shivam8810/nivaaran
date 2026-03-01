import { S3Client, PutBucketPolicyCommand } from "@aws-sdk/client-s3";

const s3Client = new S3Client({
    endpoint: "http://localhost:9000",
    region: "us-east-1",
    credentials: {
        accessKeyId: "minio_access",
        secretAccessKey: "minio_secret",
    },
    forcePathStyle: true,
});

const bucketName = "civic-platform";

const policy = {
    Version: "2012-10-17",
    Statement: [
        {
            Effect: "Allow",
            Principal: "*",
            Action: ["s3:GetObject"],
            Resource: [`arn:aws:s3:::${bucketName}/*`],
        },
    ],
};

async function setPublicPolicy() {
    try {
        await s3Client.send(
            new PutBucketPolicyCommand({
                Bucket: bucketName,
                Policy: JSON.stringify(policy),
            })
        );
        console.log(`Successfully set public policy for bucket: ${bucketName}`);
    } catch (err) {
        console.error("Error setting bucket policy:", err);
    }
}

setPublicPolicy();
