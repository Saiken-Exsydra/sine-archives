import { getTerraDataSync } from './prepareTerra';
import { pitch, size, tau, width } from './terraData';

const tilt = 18 * Math.PI / 180;
const cosTilt = Math.cos(tilt);
const sinTilt = Math.sin(tilt);
const cosPitch = Math.cos(pitch);
const sinPitch = Math.sin(pitch);

const meridianSamples = 101;
const sinLat = new Float64Array(meridianSamples);
const cosLat = new Float64Array(meridianSamples);
for (let i = 0; i < meridianSamples; i++) {
  const lat = (i / 100 - .5) * Math.PI;
  sinLat[i] = Math.sin(lat);
  cosLat[i] = Math.cos(lat);
}

// Keep a fixed equatorial endpoint on the relief, including during manual
// rotation. The schema shows the nearer of two illustrative endpoints.
export function surfaceSite(angle: number) {
  const longitude = angle - .23;
  const front = Math.cos(longitude);
  const x = 212 * Math.sin(longitude) * Math.sign(front);
  const y = -212 * sinPitch * Math.abs(front);
  return {
    x: x * cosTilt - y * sinTilt,
    y: x * sinTilt + y * cosTilt,
    opacity: Math.min(1, Math.abs(front) * 8),
  };
}

export function createTerra(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = canvas.height = size;
  const { texture, activeCount, pixelOffset, rowOffset, colPos, exp, lit } = getTerraDataSync();
  const image = ctx.createImageData(size, size);
  const pixels = image.data;
  for (let k = 0; k < activeCount; k++) {
    pixels[pixelOffset[k] + 3] = 255;
  }
  const mask = width - 1;
  const half = size / 2;
  const widthPerTau = width / tau;

  return (angle: number) => {
    const shift = (((angle % tau) + tau) % tau) * widthPerTau;
    const baseOffset = width - shift;
    for (let k = 0; k < activeCount; k++) {
      const x = colPos[k] + baseOffset;
      const colInt = x | 0;
      const column = colInt & mask;
      const row = rowOffset[k];
      const a = texture[row + column];
      const b = texture[row + ((column + 1) & mask)];
      const value = lit[k] + exp[k] * (a + (b - a) * (x - colInt));
      const p = pixelOffset[k];
      pixels[p] = value * .86 + 3;
      pixels[p + 1] = value * .98 + 5;
      pixels[p + 2] = value * 1.09 + 10;
    }
    ctx.putImageData(image, 0, 0);

    // Front-facing halves of the moving meridians.
    ctx.beginPath();
    for (let meridian = 0; meridian < 24; meridian++) {
      const lng = angle + meridian * tau / 24;
      const sinLng = Math.sin(lng);
      const cosLng = Math.cos(lng);
      let visible = false;
      for (let i = 0; i < meridianSamples; i++) {
        const y = sinLat[i];
        const cLat = cosLat[i];
        const z = cLat * cosLng;
        if (z * cosPitch + y * sinPitch < 0) { visible = false; continue; }
        const px = (1 + cLat * sinLng) * half;
        const py = (1 + y * cosPitch - z * sinPitch) * half;
        if (!visible) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
        visible = true;
      }
    }
    ctx.strokeStyle = 'rgba(205,210,222,.33)';
    ctx.lineWidth = 1;
    ctx.stroke();
  };
}
