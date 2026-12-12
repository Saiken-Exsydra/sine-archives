import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

export const repo = path.resolve(import.meta.dirname, '../..');
export const staging = path.join(repo, '.asset-pipeline/upscaled');
const config = path.join(repo, '.asset-pipeline/upscaler.json');
const local = existsSync(config) ? JSON.parse(readFileSync(config, 'utf8').replace(/^\uFEFF/, '')) : {};
const home = path.resolve(repo, process.env.SINE_UPSCALER_HOME || local.home || '../Video 2x upscaler');
const bin = process.env.SINE_FFMPEG_DIR || local.ffmpegDir;
const ff = name => bin ? path.resolve(repo, bin, name + '.exe') : name;
const waifu = path.join(home, 'waifu2x/waifu2x-ncnn-vulkan.exe');
const video = path.join(home, 'video2x/video2x.exe');

function run(exe, args, allowShutdown = false) {
  return new Promise((resolve, reject) => {
    const child = spawn(exe, args, {
      cwd: path.isAbsolute(exe) ? path.dirname(exe) : repo,
      windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '', stderr = '';
    child.stdout.on('data', data => { stdout = (stdout + data).slice(-1048576); });
    child.stderr.on('data', data => { stderr = (stderr + data).slice(-4000); });
    child.on('error', error => reject(Error(error.message + ' (check tools/upscale/README.md)')));
    child.on('close', code => {
      const shutdown = allowShutdown && code !== null && (code >>> 0) === 0xc0000005;
      if (code !== 0 && !shutdown) reject(Error(path.basename(exe) + ' exited ' + code + '\n' + (stderr || stdout)));
      else resolve({ stdout, shutdown });
    });
  });
}

export async function doctor() {
  const checks = {};
  for (const [name, exe, args] of [
    ['GPU', video, ['--list-devices']], ['ffmpeg', ff('ffmpeg'), ['-version']], ['ffprobe', ff('ffprobe'), ['-version']],
  ]) {
    try {
      const line = (await run(exe, args)).stdout.split(/\r?\n/)[0];
      if (!line) throw Error('No device or version reported');
      checks[name] = line;
    } catch (error) { checks[name] = { error: error.message }; }
  }
  const files = [waifu];
  for (const ext of ['bin', 'param']) {
    for (const model of ['models-cunet', 'models-upconv_7_photo'])
      files.push(path.join(home, 'waifu2x', model, 'scale2.0x_model.' + ext));
    for (const model of ['realesr-animevideov3-x2', 'realesrgan-plus-x4'])
      files.push(path.join(home, 'video2x/models/realesrgan', model + '.' + ext));
  }
  const missing = files.filter(file => !existsSync(file));
  return { ok: !missing.length && Object.values(checks).every(v => !v.error), home, staging, checks, missing };
}

export async function imageInfo(file) {
  const meta = await sharp(file).metadata();
  if (!['jpeg', 'png', 'webp', 'tiff', 'avif', 'heif'].includes(meta.format) || (meta.pages ?? 1) > 1)
    throw Error('Use a single still image or a video file.');
  return { ...meta.autoOrient, alpha: meta.hasAlpha };
}

export async function still(plan, work, output) {
  const input = path.join(work, 'oriented.png');
  await sharp(plan.source).autoOrient().toColourspace('srgb').png().toFile(input);
  await run(waifu, ['-g', plan.gpu, '-i', input, '-o', output, '-m', plan.model, '-s', '2', '-n', plan.noise]);
  const meta = await imageInfo(output);
  if (meta.width !== plan.width * 2 || meta.height !== plan.height * 2 || plan.alpha && !meta.alpha)
    throw Error('Unexpected image dimensions or missing alpha.');
  await sharp(output).stats();
  return { outputWidth: meta.width, outputHeight: meta.height };
}

export async function probe(file, count = false) {
  const { stdout } = await run(ff('ffprobe'), ['-v', 'error', ...(count ? ['-count_frames'] : []),
    '-show_entries', 'stream=codec_type,width,height,nb_read_frames,avg_frame_rate:stream_side_data=rotation:format=duration',
    '-of', 'json', file]);
  const { streams, format } = JSON.parse(stdout);
  const videos = streams.filter(s => s.codec_type === 'video');
  if (videos.length !== 1) throw Error('Provide a clip with one video stream.');
  const v = videos[0];
  const rotate = v.side_data_list?.some(s => Math.abs(s.rotation) === 90);
  const [num, den] = v.avg_frame_rate.split('/').map(Number);
  return {
    width: rotate ? v.height : v.width, height: rotate ? v.width : v.height,
    duration: Number(format.duration), fps: num / den,
    audio: streams.filter(s => s.codec_type === 'audio').length,
    subtitles: streams.filter(s => s.codec_type === 'subtitle').length,
    ...(count ? { frames: Number(v.nb_read_frames) } : {}),
  };
}

export function verifyVideo(src, dst, scale) {
  if (!(src.frames > 0) || dst.frames !== src.frames ||
      dst.width !== src.width * scale || dst.height !== src.height * scale ||
      dst.audio !== src.audio || dst.subtitles !== src.subtitles ||
      !Number.isFinite(src.duration + dst.duration) ||
      Math.abs(src.duration - dst.duration) > Math.max(0.1, 1 / (src.fps || 24)))
    throw Error('Video validation failed. Input ' + JSON.stringify(src) + ' output ' + JSON.stringify(dst));
}

export async function clip(plan, work, output) {
  const raw = path.join(work, 'lossless.mkv');
  const processed = path.join(work, 'scaled.mkv');
  const convert = args => run(ff('ffmpeg'), ['-nostdin', '-v', 'error', '-xerror', ...args]);
  const src = await probe(plan.source, true);
  // Video2X 6.4 can lose delayed frames when decoding H.264 with B-frames.
  await convert(['-i', plan.source, '-map', '0:v:0', '-fps_mode', 'passthrough', '-c:v', 'ffv1', raw]);
  const { shutdown } = await run(video, ['--no-progress', '--log-level', 'error', '-i', raw, '-o', processed,
    '-d', plan.gpu, '-p', 'realesrgan', '--realesrgan-model', plan.model, '-s', String(plan.scale),
    '-c', 'libx264', '--pix-fmt', 'yuv420p', '-e', 'crf=20'], true);
  await convert(['-i', processed, '-i', plan.source, '-map', '0:v:0', '-map', '1:a?', '-map', '1:s?', '-c', 'copy', output]);
  const dst = await probe(output, true);
  verifyVideo(src, dst, plan.scale);
  await convert(['-i', output, '-map', '0:v', '-map', '0:a?', '-f', 'null', '-']);
  return { outputWidth: dst.width, outputHeight: dst.height, frames: dst.frames,
    ...(shutdown ? { warning: 'Video2X exited 0xC0000005. Remux, frame, stream, duration and decode checks passed.' } : {}) };
}
