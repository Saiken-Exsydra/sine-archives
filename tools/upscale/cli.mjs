import * as fs from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { createReadStream } from 'node:fs';
import { createHash } from 'node:crypto';
import { generate, inventory } from '../assets/engine.mjs';
import { doctor, staging, imageInfo, probe, still, clip } from './media.mjs';
import records from '../assets/approved.json' with { type: 'json' };

const characters = records.filter(r => r.category === 'character' && r.profile === 'portrait')
  .map(r => r.id.replace(/-portrait$/, ''));

const help = [
  'SiNE Archives | Upscale and stage character media',
  'Drop files on Upscale.bat or run npm.cmd run upscale -- "file" ["file2" ...]',
  '  --name "Character Name"   Override filename (one file)',
  '  --role portrait|hero|illustration|motion   Default by shape or media type',
  '  --photo   Photo 2x or live action 4x (default artwork 2x)',
  '  --noise 0..3   Image denoising (default off)     --gpu 0   Vulkan index',
  '  --dry-run   Plan only     --json   Machine results     --doctor   Check setup',
  'Private output: ' + staging,
].join('\n');

async function hash(file) {
  const h = createHash('sha256');
  for await (const chunk of createReadStream(file)) h.update(chunk);
  return h.digest('hex');
}

async function planFile(file, options) {
  const source = await fs.realpath(file);
  if (/[\\/]\.user_uploaded[\\/]/i.test(source)) {
    throw Error('Refusing chat-compressed preview in .user_uploaded/. Pass the original local file path or drop the original onto Upscale.bat.');
  }
  if (!(await fs.stat(source)).isFile()) throw Error('Provide individual media files.');
  const ext = path.extname(source).toLowerCase();
  const video = ['.mp4', '.mkv', '.mov', '.webm', '.avi', '.m4v'].includes(ext);
  if (!video && !['.png', '.jpg', '.jpeg', '.webp', '.avif', '.tiff', '.tif'].includes(ext))
    throw Error('Unsupported file extension ' + ext);
  const info = video ? await probe(source) : await imageInfo(source);
  const slug = (options.name ?? path.parse(source).name)
    .normalize('NFKD').replace(/\p{M}|['’]/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const suffix = slug.match(/-(hero|portrait|illustration|motion)$/)?.[1];
  const role = options.role ?? (video ? 'motion' : suffix ?? (info.width > info.height ? 'hero' : 'portrait'));
  if (video ? role !== 'motion' : !['portrait', 'hero', 'illustration'].includes(role))
    throw Error('Use motion for videos and portrait, hero or illustration for stills.');
  if (video && options.noise) throw Error('--noise applies to stills only.');
  const base = suffix ? slug.slice(0, -suffix.length - 1) : slug;
  if (!base) throw Error('Supply a Latin character slug with --name.');
  const matches = characters.filter(name => name.startsWith(base + '-'));
  const character = !options.name && !characters.includes(base) && matches.length === 1 ? matches[0] : base;
  const id = character.slice(0, 64).replace(/-$/, '') + '-' + role;
  const model = video ? (options.photo ? 'realesrgan-plus' : 'realesr-animevideov3')
    : (options.photo ? 'models-upconv_7_photo' : 'models-cunet');
  return { source, id, role, ...info, model, scale: video && options.photo ? 4 : 2,
    gpu: options.gpu ?? '0', ...(video ? {} : { noise: options.noise ?? '-1' }) };
}

async function stage(plan) {
  const video = plan.role === 'motion';
  const sourceSha256 = await hash(plan.source);
  await fs.mkdir(staging, { recursive: true });
  const temp = await fs.mkdtemp(path.join(staging, '.work-'));
  const folder = path.join(staging, plan.id + '-' + path.basename(temp).slice(-6));
  const filename = plan.id + (video ? '.mkv' : '.png');
  const master = path.join(temp, 'master', filename);
  const work = path.join(temp, 'scratch');
  try {
    await fs.mkdir(path.dirname(master));
    await fs.mkdir(work);
    const details = await (video ? clip : still)(plan, work, master);
    if (sourceSha256 !== await hash(plan.source)) throw Error('Source changed during processing. Retry.');
    const sha256 = await hash(master);
    const result = { ...plan, ...details, sourceSha256, sha256, folder, output: path.join(folder, 'master', filename) };
    if (!video) {
      const record = { id: plan.id, category: 'character', profile: plan.role, approvedSha256: sha256 };
      const job = { records: [record], sources: { [plan.id]: filename }, root: path.dirname(master),
        dir: path.join(temp, 'media'), manifest: path.join(temp, 'manifest.json'),
        cache: path.join(work, 'cache.json'), log() {} };
      await generate(job);
      await inventory(job);
      result.proposedRecord = record;
      result.manifest = path.join(folder, 'manifest.json');
    }
    await fs.rm(work, { recursive: true });
    await fs.writeFile(path.join(temp, 'receipt.json'), JSON.stringify(result, null, 2) + '\n');
    await fs.rename(temp, folder);
    return result;
  } catch (error) {
    await fs.rm(temp, { recursive: true, force: true });
    throw error;
  }
}

async function main() {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: {
    name: { type: 'string' }, role: { type: 'string' }, gpu: { type: 'string' }, noise: { type: 'string' },
    photo: { type: 'boolean' }, doctor: { type: 'boolean' }, json: { type: 'boolean' },
    'dry-run': { type: 'boolean' }, help: { type: 'boolean', short: 'h' },
  } });
  if (values.doctor) {
    const report = await doctor();
    console.log(JSON.stringify(report, null, 2));
    if (!report.ok) process.exitCode = 1;
    return;
  }
  if (values.help || !positionals.length) {
    if (values.json && !values.help) throw Error('Provide an input file.');
    return console.log(help);
  }
  if (values.name !== undefined && positionals.length !== 1) throw Error('--name requires exactly one input.');
  if (!/^\d+$/.test(values.gpu ?? '0') || !/^[0-3]$/.test(values.noise ?? '0')) throw Error('Invalid GPU or noise value.');
  const results = [];
  for (const file of positionals) {
    try {
      const plan = await planFile(file, values);
      if (!values.json) console.log('\n' + plan.id + '  |  ' + plan.model + '  |  ' + plan.scale + 'x');
      const data = values['dry-run'] ? plan : await stage(plan);
      results.push({ ok: true, ...data });
      if (!values.json) {
        if (data.warning) console.warn(data.warning);
        console.log(data.output ? 'Staged ' + data.output : JSON.stringify(plan, null, 2));
      }
    } catch (error) {
      results.push({ ok: false, file, error: error.message });
      if (!values.json) console.error(file, error.message);
      process.exitCode = 1;
    }
  }
  if (values.json) console.log(JSON.stringify({ ok: !process.exitCode, dryRun: !!values['dry-run'], results }));
}
main().catch(error => {
  if (process.argv.includes('--json')) console.log(JSON.stringify({ ok: false, error: error.message }));
  else console.error(error.message);
  process.exitCode = 1;
});
