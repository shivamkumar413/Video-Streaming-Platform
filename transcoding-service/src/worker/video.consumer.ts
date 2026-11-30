import { BucketType } from '@aws-sdk/client-s3';
import type { S3EventRecord } from 'aws-lambda'

export async function processVideo(record : S3EventRecord){

    const bucket = record.s3.bucket.name;

    const key = decodeURIComponent(
        record.s3.object.key.replace(/\+/g, " ")
    );

    console.log({bucket,key});
}