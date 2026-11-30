import express from 'express'
import type { Express } from 'express';
import { PORT } from './config/server.config.ts';
import { consumer } from './consumers/video.consumer.ts';

const app : Express = express();

consumer.start();

const server = app.listen(PORT,()=>{
    console.log('Server is running on port ' + PORT);
})

let isShuttingDown = false;

async function shutdown(signal: string) {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`${signal} received. Shutting down...`);

  // Stop polling SQS for new messages.
  consumer.stop();

  // Stop accepting new HTTP requests.
  server.close(() => {
    console.log("HTTP server closed.");
  });
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
