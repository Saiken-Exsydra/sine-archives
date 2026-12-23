export const tau = Math.PI * 2;
export const size = 704;
export const width = 2048;
export const height = width / 2;
export const pitch = -.24;

export type TerraData = {
  texture: Uint8ClampedArray;
  activeCount: number;
  pixelOffset: Int32Array;
  rowOffset: Int32Array;
  colPos: Float32Array;
  exp: Float32Array;
  lit: Float32Array;
};

// A periodic, engraved relief field. It carries no surveyed coastlines or site coordinates.
function relief(): Uint8ClampedArray {
  const data = new Float32Array(width * height);
  let seed = 1427;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const smooth = (v: number) => v * v * (3 - 2 * v);
  const colA = new Int32Array(width);
  const colB = new Int32Array(width);
  const uTab = new Float32Array(width);

  for (let columns = 16; columns <= 1024; columns *= 2) {
    const rows = columns / 2;
    const noise = Float32Array.from({ length: columns * (rows + 1) }, random);
    const weight = (16 / columns) ** .72;
    const xStep = columns / width;
    for (let x = 0; x < width; x++) {
      const i = x * xStep;
      const a = Math.floor(i);
      colA[x] = a;
      colB[x] = (a + 1) % columns;
      uTab[x] = smooth(i % 1);
    }
    const yStep = rows / height;
    for (let y = 0; y < height; y++) {
      const j = y * yStep;
      const lowRow = Math.floor(j) * columns;
      const highRow = lowRow + columns;
      const v = smooth(j % 1);
      const yRow = y * width;
      for (let x = 0; x < width; x++) {
        const a = colA[x];
        const b = colB[x];
        const u = uTab[x];
        const na = noise[lowRow + a];
        const low = na + (noise[lowRow + b] - na) * u;
        const ha = noise[highRow + a];
        const high = ha + (noise[highRow + b] - ha) * u;
        data[yRow + x] += (low + (high - low) * v - .5) * weight;
      }
    }
  }

  const ink = new Uint8ClampedArray(data.length);
  for (let i = 0; i < data.length; i++) {
    const level = data[i];
    const line = Math.abs(level * 12 - Math.round(level * 12));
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
export function computeTerraData(): TerraData {
  const texture = relief();
  const count = size * size;
  const cosPitch = Math.cos(pitch);
  const sinPitch = Math.sin(pitch);

  let activeCount = 0;
  for (let i = 0; i < count; i++) {
    const x = ((i % size) + .5) * 2 / size - 1;
    const y = (Math.floor(i / size) + .5) * 2 / size - 1;
    const r = x * x + y * y;
    if (r >= 1) continue;
    const z = Math.sqrt(1 - r);
    const south = y * cosPitch + z * sinPitch;
    const band = Math.exp(-south * south * 94);
    const shading = .62 + .3 * south - .22 * x;
    const exposure = Math.fround(shading * (.66 + .34 * z) + band * .38);
    if (exposure) activeCount++;
  }

  const pixelOffset = new Int32Array(activeCount);
  const rowOffset = new Int32Array(activeCount);
  const colPos = new Float32Array(activeCount);
  const exp = new Float32Array(activeCount);
  const lit = new Float32Array(activeCount);

  let k = 0;
  for (let i = 0; i < count; i++) {
    const x = ((i % size) + .5) * 2 / size - 1;
    const y = (Math.floor(i / size) + .5) * 2 / size - 1;
    const r = x * x + y * y;
    if (r >= 1) continue;
    const z = Math.sqrt(1 - r);
    const south = y * cosPitch + z * sinPitch;
    const band = Math.exp(-south * south * 94);
    const shading = .62 + .3 * south - .22 * x;
    const exposure = Math.fround(shading * (.66 + .34 * z) + band * .38);
    if (!exposure) continue;
    const lat = Math.asin(south);
    const lon = Math.atan2(x, z * cosPitch - y * sinPitch);
    const row = Math.min(height - 1, Math.floor(height * (.5 + lat / Math.PI)));
    const pos32 = Math.fround(row * width + width * (.5 + lon / tau));
    const limb = (1 - z) ** 4;
    const grid = Math.abs(Math.sin(lat * 18)) < .023;
    pixelOffset[k] = i * 4;
    rowOffset[k] = pos32 & -width;
    colPos[k] = pos32;
    exp[k] = exposure;
    lit[k] = Math.fround(
      3 + limb * (150 + 60 * south) + band * 13 + (grid ? 21 : 0)
        + (Math.abs(south) < .003 ? 74 : 0) + 9 * south,
    );
    k++;
  }

  return { texture, activeCount, pixelOffset, rowOffset, colPos, exp, lit };
}
