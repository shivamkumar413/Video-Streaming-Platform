import { SQSClient } from "@aws-sdk/client-sqs";
import { AWS_ACCESS_KEY, AWS_REGION, AWS_SECRET_ACCESS_KEY } from "./server.config.ts";
import { S3 } from "@aws-sdk/client-s3";

export const SQS_CLIENT = new SQSClient({
    region : AWS_REGION!,
    credentials : {
        accessKeyId : AWS_ACCESS_KEY!,
        secretAccessKey : AWS_SECRET_ACCESS_KEY!,
    }
})

export const S3_CLIENT = new S3({
    region : AWS_REGION!,
    credentials : {
        accessKeyId : AWS_ACCESS_KEY!,
        secretAccessKey : AWS_SECRET_ACCESS_KEY!,
    }
})