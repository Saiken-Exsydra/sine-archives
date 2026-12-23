import { renderHourglassPlates } from './hourglassPlates';

self.onmessage = () => {
  const back = new OffscreenCanvas(900, 1440);
  const front = new OffscreenCanvas(900, 1440);
  const grains = new OffscreenCanvas(480, 1120);
  const backCtx = back.getContext('2d');
  const frontCtx = front.getContext('2d');
  const grainsCtx = grains.getContext('2d');
  if (!backCtx || !frontCtx || !grainsCtx) {
    self.postMessage(null);
    return;
  }
  const data = renderHourglassPlates(backCtx, frontCtx, grainsCtx);
  const backBitmap = back.transferToImageBitmap();
  const frontBitmap = front.transferToImageBitmap();
  const grainsBitmap = grains.transferToImageBitmap();
  self.postMessage(
    { back: backBitmap, front: frontBitmap, grains: grainsBitmap, ...data },
    {
      transfer: [
        backBitmap,
        frontBitmap,
        grainsBitmap,
        data.surfaceBright.buffer,
        data.surfaceDark.buffer,
        data.fallingWarm.buffer,
        data.fallingWhite.buffer,
      ],
    },
  );
};
