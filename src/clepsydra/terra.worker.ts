import { computeTerraData } from './terraData';

self.onmessage = () => {
  const data = computeTerraData();
  self.postMessage(data, {
    transfer: [
      data.texture.buffer,
      data.pixelOffset.buffer,
      data.rowOffset.buffer,
      data.colPos.buffer,
      data.exp.buffer,
      data.lit.buffer,
    ],
  });
};
