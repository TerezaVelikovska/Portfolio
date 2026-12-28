// A slow GPU must never accumulate a queue of obsolete camera positions.
// Keep one frame in flight and just the most recent request behind it.
function connectWorker(canvas, onFailure) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(canvas.dataset.worker, { type: 'module' });
    let display, present, queued;

    function fail(error) {
      worker.terminate();
      if (display) onFailure(error);
      else reject(error);
    }
    function send(data, done) {
      if (present) {
        // A superseded frame may contain the only copy of a new ink mask.
        if (!data.ink && queued?.data.ink) data.ink = queued.data.ink;
        queued = { data, done };
        return;
      }
      present = done;
      worker.postMessage(data);
    }
    worker.onerror = (event) => {
      event.preventDefault();
      fail(new Error(event.message || 'Room worker unavailable'));
    };
    worker.onmessageerror = () => fail(new Error('Invalid room frame'));
    worker.onmessage = ({ data }) => {
      if (data.error) return fail(new Error(data.error));
      if (data.ready) {
        display = canvas.getContext('bitmaprenderer');
        if (!display) return fail(new Error('Bitmap display unavailable'));
        resolve(send);
        return;
      }
      const { frame } = data;
      // Discard frames superseded by a rotation or by entering the desktop.
      if (present()) {
        if (canvas.width !== frame.width || canvas.height !== frame.height) {
          canvas.width = frame.width;
          canvas.height = frame.height;
        }
        display.transferFromImageBitmap(frame);
      } else frame.close();
      present = null;
      if (queued) {
        const next = queued;
        queued = null;
        send(next.data, next.done);
      }
    };
  });
}

// Keep the direct WebGL path for browsers without module workers or worker WebGL.
// If neither renderer is available the room still works with its two stills.
async function connect(canvas, onFailure) {
  if (
    window.Worker &&
    window.OffscreenCanvas?.prototype.transferToImageBitmap &&
    window.ImageBitmapRenderingContext &&
    window.createImageBitmap
  ) {
    try {
      return await connectWorker(canvas, onFailure);
    } catch {
      // Some mobile browsers expose OffscreenCanvas but only support 2D contexts.
    }
  }
  const { createRoomRenderer } = await import('./room-renderer.js');
  const draw = await createRoomRenderer(canvas);
  return (data, done) => {
    draw(data);
    done();
  };
}

export async function createRoomDisplay(canvas, sketch, onFailure) {
  const send = await connect(canvas, onFailure);
  let revision = -1;
  return (camera, strength, width, height, props, present) => {
    const { matrix, eye, paperHover, paperFocus } = camera;
    const { rocker, lamp, tilt, arm, pivot, keys } = props;
    const ink = revision === sketch.revision ? null : sketch.pixels();
    revision = sketch.revision;
    send(
      {
        view: { matrix, eye, paperHover, paperFocus },
        props: { rocker, lamp, tilt, arm, pivot, keys },
        width,
        height,
        dpr: devicePixelRatio,
        strength,
        ink,
      },
      present
    );
  };
}
