// Mobile texture downscaling for GPU-memory-constrained devices.
// Preserve source files on disk; resize decoded images before they are uploaded to WebGL.
import * as gfx from './graphics.js';
import { touchFirst } from './device.js';

const resized = new WeakSet();
const MAX_MOBILE_TEXTURE_SIZE = 1024;

/** Reduce oversized decoded textures when the low-texture graphics option is active. */
export function optimizeTexture(texture) {
  if (!touchFirst || !gfx.get('lowTextureLod') || !texture?.isTexture) return;
  const source = texture.source;
  if (!source) return;
  if (!resized.has(source)) {
    const image = source.data;
    const width = image?.naturalWidth ?? image?.videoWidth ?? image?.width ?? 0;
    const height = image?.naturalHeight ?? image?.videoHeight ?? image?.height ?? 0;
    const largest = Math.max(width, height);
    if (!width || !height || largest <= MAX_MOBILE_TEXTURE_SIZE) {
      resized.add(source);
      return;
    }
    const scale = MAX_MOBILE_TEXTURE_SIZE / largest;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext('2d');
    if (!context) return;
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    source.data = canvas;
    resized.add(source);
  }
  texture.needsUpdate = true;
}
