// The same ink mask goes onto the WebGL mesh and the still room's hit area.
// Never rasterize the actual lettering. At reading distance it stays native HTML.
export function createPaperSketch(paper, letter, wake) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 352;
  canvas.setAttribute('aria-hidden', 'true');
  paper.prepend(canvas);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const sketch = { revision: 0, pixels: () => ctx.getImageData(0, 0, canvas.width, canvas.height) };
  const range = document.createRange();

  function draw() {
    const box = letter.getBoundingClientRect();
    if (!box.width || !ctx) return;
    // Leave the same margins as the real sheet. Fit the full message even
    // when the reader has a scrollable viewport on a short landscape phone.
    const scale = (canvas.width * 0.85) / box.width;
    const height = Math.max(box.height, letter.scrollHeight);
    const vertical = Math.min(scale, (canvas.height * 0.9) / height);
    const top = (canvas.height - height * vertical) / 2;
    const left = (canvas.width - box.width * scale) / 2;

    // Stable strokes keep the handwriting still during camera and size changes.
    let seed = 1;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#352431';
    ctx.lineCap = 'round';
    for (const paragraph of letter.children) {
      range.selectNodeContents(paragraph);
      ctx.lineWidth = paragraph.tagName === 'H1' ? 3.5 : 2;
      ctx.beginPath();
      for (const rect of range.getClientRects()) {
        const start = left + (rect.left - box.left) * scale;
        const end = start + rect.width * scale;
        const y = top + (rect.top - box.top + letter.scrollTop + rect.height * 0.55) * vertical;
        const amplitude = Math.min(11, rect.height * vertical * 0.5);
        for (let x = start; x < end - 2; x += 5) {
          const pen = x + random() * 2;
          const base = y + random() * 2;
          const control = pen + 1 + random() * 3;
          const rise = base - amplitude * random();
          const tip = base - 2 + 4 * random();
          ctx.moveTo(pen, base);
          ctx.quadraticCurveTo(control, rise, pen + 4, tip);
          ctx.quadraticCurveTo(2 * (pen + 4) - control, 2 * tip - rise, pen + 7, tip);
        }
      }
      ctx.stroke();
    }
    sketch.revision++;
    wake();
  }

  // Measure only after layout, never in the render loop. A translation can
  // change line lengths without changing the box observed by ResizeObserver.
  new ResizeObserver(draw).observe(letter);
  document.fonts.addEventListener('loadingdone', ({ fontfaces }) => {
    if (fontfaces.some((font) => font.family.includes('Tereza Hand'))) draw();
  });
  window.addEventListener('portfolio-language', draw);
  return sketch;
}
