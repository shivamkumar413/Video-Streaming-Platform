import { Consumer } from "sqs-consumer";
import { AWS_SQS_QUEUE_URL } from "../config/server.config.ts";
import { SQS_CLIENT } from "../config/aws.config.ts";
import { processVideo } from "../worker/video.consumer.ts";

export const consumer = Consumer.create({
    queueUrl : AWS_SQS_QUEUE_URL!,
    sqs : SQS_CLIENT,
    batchSize : 1,
    waitTimeSeconds : 60,
    heartbeatInterval: 60,
    visibilityTimeout: 120,

    handleMessage : async (message)=>{
        try {
            if(!message.Body){
                throw new Error("Empty SQS Queue");
            }
            const event = JSON.parse(message.Body);

            if (event.Event === "s3:TestEvent") {
                return message;
            }

            if (!Array.isArray(event.Records)) {
                throw new Error("Invalid S3 event");
            }

            for (const record of event.Records) {
                if (!record.eventName?.startsWith("ObjectCreated:")) {
                    continue;
                }
                await processVideo(record);
            }

            // Successfully processed all records
            return message;

        } catch (error) {
            console.log("Video processing failed");
            throw error;
        }
    }
});

consumer.on("message_received", (message) => {
  console.log("Message received:", message.MessageId);
});

consumer.on("message_processed", (message) => {
  console.log("Message processed:", message.MessageId);
});

consumer.on("processing_error", (error, message) => {
  console.error("Video processing failed:", {
    messageId: message.MessageId,
    error,
  });
});

consumer.on("error", (error) => {
  console.error("SQS consumer error:", error);
});

consumer.on("timeout_error", (error) => {
  console.error("Message processing timed out:", error);
});

