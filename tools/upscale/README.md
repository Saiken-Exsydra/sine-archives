# SiNE Upscale

Prepare character art and videos inside SiNE Archives. Processing runs on the local GPU. No account, upload, or open editor is required. The original stays where you put it.

## Pick a workflow

- **Chat** · Chat attachments saved under `.user_uploaded/` are downscaled, recompressed previews (~1024 px) and cannot be upscaled directly (`cli.mjs` rejects them). Paste the original local file path in chat, copy the original into the workspace (for example `Video 2x upscaler/input/`), or drop the original onto [Upscale.bat](../../Upscale.bat). Try “Upscale `D:\Art\Lenore.png` for Le’nore’s portrait.”
- **Explorer** · Drop one or more files onto [Upscale.bat](../../Upscale.bat), or double-click it to select files. The launcher opens the results folder after success. A meaningful filename helps, e.g. `Hisui Kirasagi Hero.jpg`.
- **Terminal** · Run these commands from the repo. Use `npm` in shells without `npm.cmd`.

```powershell
npm.cmd run upscale -- --doctor
npm.cmd run upscale -- "D:\Art\Velvet.png" "D:\Clips\Velvet.mp4"
npm.cmd run upscale -- --name lenore-engelmeyer --role portrait "D:\Art\draft 7.jpg"
npm.cmd run upscale -- --photo "D:\Clips\Live action.mov"
npm.cmd run upscale -- --dry-run --json "D:\Art\Velvet.png"
```

## Where the files go

Open [the local staging folder](../../.asset-pipeline/upscaled/) and sort by modification time. Each successful run gets a unique folder. Repeating a job keeps earlier versions. For example, a portrait produces

```text
.asset-pipeline/upscaled/lenore-engelmeyer-portrait-<unique>/
  master/lenore-engelmeyer-portrait.png
  media/          responsive WebP previews
  manifest.json   private SiNE image manifest
  receipt.json    settings, paths, dimensions, SHA-256 hashes and proposed record
```

Video jobs contain a named MKV master and receipt. The site image pipeline has no video profile. Keep clips staged until a destination and playback requirements are agreed. Git and Vite exclude this staging tree. Local paths are private and OneDrive may sync this folder.

## How choices are made

| Input | Default | Override |
| --- | --- | --- |
| PNG, JPEG, WebP, AVIF, TIFF still | Waifu2x CUnet 2×, oriented sRGB PNG, denoising off | `--photo` for the 2× photo model. Add `--noise 0` through `3` for increasing cleanup |
| MP4, MKV, MOV, WebM, AVI, M4V | Video2X Real-ESRGAN anime video 2×, H.264 CRF 20 in MKV | `--photo` for general live action 4× |
| Tall or square still | portrait | `--role portrait`, `hero` or `illustration` |
| Wide still | hero | Explicit role wins over filename suffix, then shape |
| Clip | motion | Use `--name` to change the subject |

The CLI assumes illustration or animation. It reads filenames and dimensions, without recognizing faces or classifying the scene. It normalizes accents, apostrophes and spaces, expands a unique registered first-name prefix, and appends the role once. Use `--name` for a single input to force a specific base slug, especially for generic filenames. Use `--gpu 1` to select another Vulkan index. Jobs run sequentially.

## Instructions for chat assistants and automation

1. Never upscale or import an Antigravity `.user_uploaded/` chat attachment or a screenshot—chat attachments are downscaled (~1024 px), recompressed previews and `cli.mjs` rejects them. Always request the untouched original file path (or have the author copy the original into the workspace / drop it onto `Upscale.bat`), and verify its native dimensions and file size before upscaling. Use the subject and intended placement from the user’s request or current character draft. Check [registered IDs](../assets/approved.json) for spelling. For a new character use their established slug. If unclear, stage under a descriptive provisional name and flag the uncertainty before associating it with a character.
2. Prefer the defaults for character artwork. Choose photo mode only for photographic material. Keep delicate lines and textures by leaving noise off unless compression artifacts warrant cleanup. Use the actual intended role when known. Do not crop automatically.
3. Invoke Node directly for clean JSON. Pass paths as separate arguments after `--`. Use one invocation per explicit name. Add `--dry-run` before `--` to inspect the plan without generating files.

```powershell
node tools/upscale/cli.mjs --json --name hisui-kirasagi --role hero -- "D:\Art\attached image.png"
```

4. Check the process exit and parse stdout. Success returns `{ok:true, dryRun:false, results:[...]}`. Read each result’s `ok`, `id`, `output`, `folder`, `outputWidth`, `outputHeight`, `sha256`, optional `manifest` and `warning`. Exit 1 means at least one failure. Inspect each `error` and retain successes. A global argument error returns `{ok:false,error}`. Dry runs have no output path.
5. Inspect the result if possible, report dimensions, link the master and relay warnings. The [asset engine](../assets/engine.mjs) generates and verifies private image variants. A receipt’s `proposedRecord` is a candidate only. Never copy it into approvals automatically. Follow [asset publication](../../docs/ASSET_PIPELINE.md) and [character publication](../../docs/CHARACTER_PUBLICATION.md) for localhost framing checks and exact image/use approval. When a single upscaled 16:9 hero master will also supply the character’s 2:3 Registry portrait, both `<slug>-hero` and `<slug>-portrait` can share that approved master using an integer `crop` on the portrait entry in [approved.json](../assets/approved.json) — see [deriving a 2:3 portrait from a wide hero master](../../docs/ASSET_PIPELINE.md#deriving-a-23-portrait-from-a-wide-169-hero-master). Obtain separate authorization before writing a master to the Archive. Preserve its hash when registering the approved file. Never deploy as part of upscaling.

## Installation and diagnostics

This workstation is configured. For a new Windows checkout, install Node 22.18+ and run `npm.cmd ci` in the repo. Keep the portable engines and their models together outside Git. The default sibling folder is `Video 2x upscaler` containing [Waifu2x](https://github.com/nihui/waifu2x-ncnn-vulkan/releases/tag/20250915) under `waifu2x/` and [Video2X](https://github.com/k4yt3x/video2x/releases/tag/6.4.0) under `video2x/`. Use a Vulkan-capable GPU and driver. Video additionally needs both ffmpeg.exe and ffprobe.exe on PATH or in the same configured folder. Stills can run independently.

Override locations with `SINE_UPSCALER_HOME` and `SINE_FFMPEG_DIR` in the process environment, or create the ignored file `.asset-pipeline/upscaler.json` with your own paths. Environment values take priority.

```json
{
  "home": "D:/Tools/Video 2x upscaler",
  "ffmpegDir": "D:/Tools/ffmpeg/bin"
}
```

Run `npm.cmd run upscale -- --doctor` for dependency and device discovery and `npm.cmd run upscale:test` for CPU-only regression tests. Test a small file to verify actual GPU processing. The BAT launcher pauses and opens Explorer for interactive use. Use Node for unattended tasks.

- **Video2X shutdown warning** · This installation can exit with 0xC0000005 even after encoding. A lossless FFV1 intermediate avoids observed dropped H.264 frames. FFmpeg then remuxes original audio and subtitles. The plugin accepts that specific exit only if remux, frame count, dimensions, duration, stream counts and full video/audio decoding pass. Review timing visually for variable-rate clips. Other errors fail the job.
- **Disk and formats** · Allow room for a large lossless temporary file and the final master. Use one video stream, SDR footage and single stills. HDR, animated images, layered artwork, attachment streams and multiple video tracks are outside this workflow. Some subtitle codecs cannot be copied to MKV. Keep the original.
- **Interrupted jobs** · Failed jobs normally clean up automatically. A forced stop can leave a hidden `.work-*` folder. Check that processing has ended before removing that job’s temporary folder. A finished folder contains a receipt.
