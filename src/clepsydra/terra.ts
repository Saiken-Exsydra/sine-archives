const tau = Math.PI * 2;
const size = 704;
const width = 2048;
const height = width / 2;
const pitch = -.24;
const tilt = 18 * Math.PI / 180;

// Keep a fixed equatorial endpoint on the relief, including during manual
// rotation. The schema shows the nearer of two illustrative endpoints.
export function surfaceSite(angle: number) {
  const longitude = angle - .23;
  const front = Math.cos(longitude);
  const x = 212 * Math.sin(longitude) * Math.sign(front);
  const y = -212 * Math.sin(pitch) * Math.abs(front);
  return {
    x: x * Math.cos(tilt) - y * Math.sin(tilt),
    y: x * Math.sin(tilt) + y * Math.cos(tilt),
    opacity: Math.min(1, Math.abs(front) * 8),
  };
}

// A periodic, engraved relief field. It carries no surveyed coastlines or site coordinates.
function relief() {
  const data = new Float32Array(width * height);
  let seed = 1427;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const smooth = (v: number) => v * v * (3 - 2 * v);
  for (let columns = 16; columns <= 1024; columns *= 2) {
    const rows = columns / 2;
    const noise = Float32Array.from({ length: columns * (rows + 1) }, random);
    const weight = (16 / columns) ** .72;
    for (let y = 0; y < height; y++) {
      const j = y * rows / height, row = Math.floor(j) * columns, v = smooth(j % 1);
      for (let x = 0; x < width; x++) {
        const i = x * columns / width, u = smooth(i % 1);
        const a = row + Math.floor(i), b = row + (Math.floor(i) + 1) % columns;
        const low = noise[a] + (noise[b] - noise[a]) * u;
        const high = noise[a + columns] + (noise[b + columns] - noise[a + columns]) * u;
        data[y * width + x] += (low + (high - low) * v - .5) * weight;
      }
    }
  }

  const ink = new Uint8ClampedArray(data.length);
  for (let i = 0; i < data.length; i++) {
    const level = data[i], line = Math.abs(level * 12 - Math.round(level * 12));
    const slope = data[i + width] - data[i - width] + data[i + 1] - data[i - 1];
    const grain = random();
    const dots = i % 4 === 0 && (i >> 11) % 4 === 0;
    const stipple = dots ? 54 : 0;
    ink[i] = 27 + grain * 20 + slope * 490
      + (level > 0 ? 40 + level * 58 + stipple : stipple * .32)
      + (line < .09 ? 30 : 0) + (Math.abs(level) < .018 ? 63 : 0)
      + (grain > .997 ? 118 : 0);
  }
  return ink;
}

// The viewing longitude moves. The Bright Side, Twilight Band and Dark Side keep
// their latitudes. Cache the projection and illumination for every visible sample.
function project() {
  const count = size * size;
  const offsets = new Float32Array(count);
  const exposure = new Float32Array(count);
  const light = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const x = ((i % size) + .5) * 2 / size - 1;
    const y = (Math.floor(i / size) + .5) * 2 / size - 1;
    const r = x * x + y * y;
    if (r >= 1) continue;
    const z = Math.sqrt(1 - r);
    const south = y * Math.cos(pitch) + z * Math.sin(pitch);
    const lat = Math.asin(south);
    const lon = Math.atan2(x, z * Math.cos(pitch) - y * Math.sin(pitch));
    const row = Math.min(height - 1, Math.floor(height * (.5 + lat / Math.PI)));
    offsets[i] = row * width + width * (.5 + lon / tau);
    const band = Math.exp(-south * south * 94);
    const limb = (1 - z) ** 4;
    const grid = Math.abs(Math.sin(lat * 18)) < .023;
    const shading = .62 + .3 * south - .22 * x;
    exposure[i] = shading * (.66 + .34 * z) + band * .38;
    light[i] = 3 + limb * (150 + 60 * south) + band * 13 + (grid ? 21 : 0)
      + (Math.abs(south) < .003 ? 74 : 0) + 9 * south;
  }
  return { offsets, exposure, light };
}

export function createTerra(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = canvas.height = size;
  const texture = relief();
  const { offsets, exposure, light } = project();
  const image = ctx.createImageData(size, size);
  const pixels = image.data;
  return (angle: number) => {
    const shift = (angle % tau) * width / tau;
    for (let i = 0; i < offsets.length; i++) {
      if (!exposure[i]) continue;
      const pos = offsets[i], x = pos - shift + width;
      const row = pos & -width, column = x & (width - 1);
      const a = texture[row + column], b = texture[row + ((column + 1) & (width - 1))];
      const value = light[i] + exposure[i] * (a + (b - a) * (x % 1));
      const p = i * 4;
      pixels[p] = value * .86 + 3;
      pixels[p + 1] = value * .98 + 5;
      pixels[p + 2] = value * 1.09 + 10;
      pixels[p + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);

    // Front-facing halves of the moving meridians.
    ctx.beginPath();
    for (let meridian = 0; meridian < 24; meridian++) {
      const lng = angle + meridian * tau / 24;
      let visible = false;
      for (let i = 0; i <= 100; i++) {
        const lat = (i / 100 - .5) * Math.PI;
        const y = Math.sin(lat), z = Math.cos(lat) * Math.cos(lng);
        if (z * Math.cos(pitch) + y * Math.sin(pitch) < 0) { visible = false; continue; }
        const px = (1 + Math.cos(lat) * Math.sin(lng)) * size / 2;
        const py = (1 + y * Math.cos(pitch) - z * Math.sin(pitch)) * size / 2;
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
