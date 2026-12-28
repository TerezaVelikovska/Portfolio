// node tools/room-geometry.mjs pack raw.bin assets/room/room.bin
// node tools/room-geometry.mjs unpack assets/room/room.bin raw.bin
// With no arguments, verify the shipped geometry through the browser decoder.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync, gunzipSync } from 'node:zlib';
import { decodeRoomGeometry } from '../js/room-geometry.js';

const decode = (data) => Buffer.from(decodeRoomGeometry(Uint8Array.from(data).buffer));

const stride = 20;
const header = 8;

// The Blender export sorts vertices by position. In the production copy,
// number them in first-use order so neighboring triangles have small index
// deltas. Keep the index stream in draw order and copy every attribute intact.
export function optimizeGeometry(file) {
  const raw = decode(gunzipSync(file));
  const vertices = raw.readUInt32LE(0);
  const offset = header + vertices * stride;
  const reordered = Buffer.from(raw);
  const remap = new Int32Array(vertices).fill(-1);
  let next = 0;
  function place(index) {
    if (remap[index] < 0) {
      const start = header + stride * index;
      raw.copy(reordered, header + stride * next, start, start + stride);
      remap[index] = next++;
    }
    return remap[index];
  }
  for (let at = offset; at < raw.length; at += 2) {
    reordered.writeUInt16LE(place(raw.readUInt16LE(at)), at);
  }
  for (let index = 0; index < vertices; index++) place(index);

  const packed = gzipSync(encode(reordered), { level: 9 });
  const result = decode(gunzipSync(packed));
  assert(reordered.equals(result), 'Geometry round trip failed');
  for (let at = offset; at < raw.length; at += 2) {
    const from = header + raw.readUInt16LE(at) * stride;
    const to = header + result.readUInt16LE(at) * stride;
    assert.equal(raw.compare(result, to, to + stride, from, from + stride), 0, 'Triangle changed');
  }
  return packed.length < file.length ? packed : file;
}

function encode(raw) {
  const vertices = raw.readUInt32LE(0);
  const count = raw.readUInt32LE(4);
  const offset = header + vertices * stride;
  assert(vertices <= 65536 && raw.length === offset + count * 2, 'Expected raw Blender export');
  const data = Buffer.alloc(raw.length + 4);
  data.write('RMG1');
  raw.copy(data, 4, 0, 8);

  // Delta each index byte against the same corner of the previous triangle.
  const order = new Set();
  for (let i = 0; i < count; i++) {
    const at = offset + 2 * i;
    const index = raw.readUInt16LE(at);
    assert(index < vertices);
    order.add(index);
    data[4 + offset + i] = raw[at] - (i < 3 ? 0 : raw[at - 6]);
    data[4 + offset + count + i] = raw[at + 1] - (i < 3 ? 0 : raw[at - 5]);
  }
  // Append unused vertices in export order so the transform is always lossless.
  for (let i = 0; i < vertices; i++) order.add(i);
  const firstUse = Array.from(order);
  let write = 12;
  for (let channel = 0; channel < stride; channel++) {
    const sorted = channel < 6 && channel % 2 === 0;
    let previous = 0;
    for (let i = 0; i < vertices; i++) {
      const base = 8 + stride * (sorted ? i : firstUse[i]);
      let value = raw[base + channel];
      if (channel === 10 || channel === 12) value -= raw[base + 11];
      if (channel === 19) value -= raw[base + 18];
      data[write++] = value - previous;
      previous = value;
    }
  }
  return data;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [
    mode = 'test',
    input = fileURLToPath(new URL('../assets/room/room.bin', import.meta.url)),
    output,
  ] = process.argv.slice(2);
  assert(['pack', 'unpack', 'test'].includes(mode));
  const file = fs.readFileSync(input);
  const raw = mode === 'pack' ? file : decode(gunzipSync(file));
  const encoded = encode(raw);
  const packed = gzipSync(encoded, { level: 9 });
  assert(raw.equals(decode(gunzipSync(packed))), 'Geometry round trip failed');
  if (mode === 'test') assert(encoded.equals(gunzipSync(file)), 'Unexpected encoded data');
  if (mode !== 'test') fs.writeFileSync(output, mode === 'pack' ? packed : raw);
  console.log('Lossless round trip:', raw.length, 'raw bytes,', packed.length, 'packed bytes');
}
