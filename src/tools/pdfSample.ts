/** A real PDF made in the browser, so a PDF tool can be tried without finding a file. */
import { buildImagePdf } from '@/lib/pdfImages';
import { canvasOf, ctx2d, drawSample } from './imageShared';

const PICTURES = [
  { width: 600, height: 400, color: '#0f766e' },
  { width: 400, height: 600, color: '#7c2d12' },
  { width: 500, height: 500, color: '#1e3a8a' },
];

/** `pages` pages of drawn pictures, A4, orientation following each picture. */
export async function samplePdf(name = 'sample.pdf', pages = 3): Promise<File> {
  const images = [];
  for (let i = 0; i < pages; i++) {
    const picture = PICTURES[i % PICTURES.length]!;
    const canvas = canvasOf(picture.width, picture.height);
    const ctx = ctx2d(canvas);
    ctx.fillStyle = picture.color;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ffffff';
    ctx.font = '40px sans-serif';
    ctx.fillText(`${picture.width} × ${picture.height}`, 20, 60);
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('no image'))), 'image/jpeg', 0.9));
    images.push({ data: new Uint8Array(await blob.arrayBuffer()), width: picture.width, height: picture.height, components: 3 as const });
  }
  const pdf = buildImagePdf(images, { size: 'a4', orientation: 'auto', margin: 0, title: 'toolspace sample' });
  return new File([pdf as unknown as BlobPart], name, { type: 'application/pdf' });
}

/** A heavy file like a phone scan: each page is one large photo with a line of print on it. */
export async function sampleScanPdf(name = 'scan-example.pdf', pages = 2): Promise<File> {
  const images = [];
  for (let i = 0; i < pages; i++) {
    const canvas = drawSample(1240, 1754);
    const ctx = ctx2d(canvas);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(90, 90, 1060, 260);
    ctx.fillStyle = '#111111';
    ctx.font = '600 52px sans-serif';
    ctx.fillText('Application form', 130, 190);
    ctx.font = '34px sans-serif';
    ctx.fillText(`Page ${i + 1} of ${pages}, scanned with a phone`, 130, 280);
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('no image'))), 'image/jpeg', 0.92));
    images.push({ data: new Uint8Array(await blob.arrayBuffer()), width: canvas.width, height: canvas.height, components: 3 as const });
  }
  const pdf = buildImagePdf(images, { size: 'a4', orientation: 'auto', margin: 0, title: 'toolspace sample' });
  return new File([pdf as unknown as BlobPart], name, { type: 'application/pdf' });
}
