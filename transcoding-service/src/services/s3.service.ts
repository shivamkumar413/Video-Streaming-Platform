import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { S3_CLIENT } from "../config/aws.config.ts";
import { pipeline } from "node:stream/promises";
import type { Readable } from "node:stream";
import { createWriteStream,} from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";


export async function getObjectFromS3(
    bucket : string,
    key : string,
    destination : string,    
): Promise<void>{
    const response = await S3_CLIENT.send(
        new GetObjectCommand({
            Bucket : bucket,
            Key : key
        })
    )

    if(!response){
        throw new Error("Empty object returned from s3");
    }

    await pipeline(
        response.Body as Readable,
        createWriteStream(destination)
    )

}



export async function uploadHlsToS3(
    localDirectory: string,
    bucket : string,
    s3keyPrefix : string,
): Promise<void>{
    const files = await readdir(localDirectory, {
        withFileTypes: true,
    });


    for (const file of files) {
        if (!file.isFile()) continue;

        const localPath = join(localDirectory, file.name);
        const s3Key = `${s3keyPrefix}/${file.name}`;

        const contentType = file.name.endsWith(".m3u8")
        ? "application/vnd.apple.mpegurl"
        : file.name.endsWith(".ts")
            ? "video/mp2t"
            : "application/octet-stream";

        await S3_CLIENT.send(
            new PutObjectCommand({
                Bucket: bucket,
                Key: s3Key,
                Body: await readFile(localPath),
                ContentType: contentType,
            })
        );
  }

}