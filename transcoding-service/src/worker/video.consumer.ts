import type { S3EventRecord } from 'aws-lambda'

export async function processVideo(record : S3EventRecord) : Promise<void>{

    const bucket = record.s3.bucket.name;

    const key = decodeURIComponent(
        record.s3.object.key.replace(/\+/g, " ")
    );

    console.log({bucket,key});
}