import ffmpeg from 'fluent-ffmpeg';
import { probeVideo, type VideoMetadata } from './probe.service.ts';

const RESOLUTIONS = [
    {},
    {},
    {}
]


export async function transcodeVideo(inputPath : string, outputPath : string) : Promise<void>{

    const data : VideoMetadata = await probeVideo(inputPath);
}