import { createRoomRenderer } from './room-renderer.js';

// Keep shader compilation, model decoding and drawing off the UI thread.
// Transfer the completed image rather than copying all its pixels through JS.
const surface = new OffscreenCanvas(1, 1);
function fail(error) {
  self.postMessage({ error: error.message });
}

surface.addEventListener('webglcontextlost', () => fail(new Error('WebGL context lost')));
try {
  const draw = await createRoomRenderer(surface);
  self.onmessage = ({ data }) => {
    try {
      draw(data);
      const frame = surface.transferToImageBitmap();
      self.postMessage({ frame }, [frame]);
    } catch (error) {
      fail(error);
    }
  };
  self.postMessage({ ready: true });
} catch (error) {
  fail(error);
}
