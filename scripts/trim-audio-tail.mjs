import {execFileSync} from 'node:child_process';
import {renameSync} from 'node:fs';
// AAC packet padding can extend the MP4 container by ~53 ms. Keep the exact
// 592-frame composition duration while preserving the rendered video stream.
execFileSync('ffmpeg',['-loglevel','error','-y','-i','out/k3-attnres.mp4','-c:v','copy','-c:a','aac','-b:a','128k','-t','9.866667','-movflags','+faststart','out/k3-attnres-normalized.mp4'],{stdio:'inherit'});
renameSync('out/k3-attnres-normalized.mp4','out/k3-attnres.mp4');
