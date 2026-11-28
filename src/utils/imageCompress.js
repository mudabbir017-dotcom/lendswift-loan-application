const MAX_W = 1200; const MAX_BYTES = 2 * 1024 * 1024;
const loadImage = (url) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });

export default async function compressImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const s = Math.min(1, MAX_W / img.width);
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const toBlob = (q) => new Promise((r) => { c.toBlob(r, 'image/jpeg', q); });
    let q = 0.7; let blob = await toBlob(q);
    while (blob.size > MAX_BYTES && q > 0.3) { q = Math.round((q - 0.1) * 10) / 10; blob = await toBlob(q); }
    return new File([blob], file.name.replace(/\.\w+$/, '.jpg'), { type: 'image/jpeg' });
  } finally { URL.revokeObjectURL(url); }
}
