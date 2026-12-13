import { execFile } from "node:child_process";
import { stat } from "node:fs/promises";

export interface VideoMetadata {
    duration: number;
    fileSize: number;
    format: string;

    width: number;
    height: number;
    rotation: number;
    isPortrait: boolean;

    videoCodec: string;
    audioCodec: string | null;
    frameRate: number;
    bitrate: number;
    pixelFormat: string | null;

    audioChannels: number | null;
    sampleRate: number | null;
}

function parseFrameRate(rate?: string): number {
    if (!rate) return 0;

    const [numerator, denominator] = rate.split("/").map(Number);

    if (!numerator || !denominator) return 0;

    const result = numerator / denominator;

    return Number.isFinite(result) ? result : 0;
}

export async function asyncffprobe(inputPath : string) : Promise<string>{

    const args = [
        "-v", "error",
        "-show_format",
        "-show_streams",
        "-of", "json",
        inputPath
    ];

    return new Promise((resolve,reject)=>{
        execFile(
            "ffprobe",
            args,
            (error, stdout, stderr) => {
                if (error) {
                    reject(
                        new Error(
                            `FFprobe failed: ${stderr || error.message}`
                        )
                    );
                    return;
                }

                resolve(stdout);
            }
        )
    })
    
}

export async function probeVideo(inputPath : string) : Promise<VideoMetadata>{

    const fileStats = await stat(inputPath);

    if (!fileStats.isFile()) {
        throw new Error("Input path is not a file");
    }
    const data = await asyncffprobe(inputPath);
    const info = JSON.parse(data);

    const video = info.streams.find((s : any)=>s.codec_type === "video");

    if(!video?.width || !video?.height){
        throw new Error("No video stream found");
    }

    const audio = info.streams.find((s : any)=>s.codec_type === "audio");
    const duration = Number(info.format.duration) || 0;

    if (!Number.isFinite(duration) || duration <= 0) {
        throw new Error("Invalid video duration");
    }


    const rotation = video.side_data_list?.find(
        (item: any) => item.rotation !== undefined
    )?.rotation ?? 0;

    const normalizedRotation = ((rotation % 360) + 360) % 360;
    const rotated = normalizedRotation === 90 || normalizedRotation === 270;
    const width = rotated ? video.height! : video.width!;
    const height = rotated ? video.width! : video.height!;

    if (!width || !height) {
        throw new Error("Invalid video dimensions");
    }


    return {
        duration,
        fileSize: fileStats.size,
        format: info.format?.format_name ?? "unknown",

        width,
        height,
        rotation,
        isPortrait: height > width,

        videoCodec: video.codec_name ?? "unknown",
        audioCodec: audio?.codec_name ?? null,

        frameRate: parseFrameRate(video.avg_frame_rate || video.r_frame_rate),
        

        bitrate: Number(
            video.bit_rate ?? info.format?.bit_rate ?? 0
        ),

        pixelFormat: video.pix_fmt ?? null,

        audioChannels: audio?.channels ?? null,
        sampleRate: audio?.sample_rate
            ? Number(audio.sample_rate)
            : null
    };
}