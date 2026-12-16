import { fieldScale, paintField } from './fieldPaint';

self.onmessage = ({ data: { width, height, density } }) => {
  const scale = fieldScale(width, height, density);
  const canvas = new OffscreenCanvas(Math.round(width * scale), Math.round(height * scale));
  const context = canvas.getContext('2d');
  if (!context) { self.postMessage(null); return; }
  context.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
  const motes = paintField(context, width, height);
  const bitmap = canvas.transferToImageBitmap();
  self.postMessage({ bitmap, motes }, { transfer: [bitmap] });
};
