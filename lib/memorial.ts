export type Photo = { id: string; name: string; src: string };
export type Memorial = {
  id: string; name: string; species: 'cat' | 'dog' | 'other'; birth: string;
  passing: string; story: string; dedication: string; photos: Photo[];
};
export type Draft = Memorial & { savedAt: number };

// Deliberately not sessionStorage: unsaved photos and text disappear on reload.
let current: Memorial | null = null;
let returnFocus = false;
export const readMemorial = () => current;
export function setMemorial(value: Memorial) { current = value; }
export function requestEditFocus() { returnFocus = true; }
export function takeEditFocus() { const value = returnFocus; returnFocus = false; return value; }
export function newMemorial(): Memorial {
  return { id: crypto.randomUUID(), name: '', species: 'cat', birth: '', passing: '', story: '', dedication: '', photos: [] };
}

function openDrafts(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('pet-memorial', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('drafts', { keyPath: 'id' });
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}
async function draftOperation<T>(mode: IDBTransactionMode, operation: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDrafts();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction('drafts', mode);
      const request = operation(tx.objectStore('drafts'));
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error ?? request.error);
      tx.onerror = () => reject(tx.error ?? request.error);
    });
  } finally { db.close(); }
}
export async function listDrafts(): Promise<Draft[]> {
  const drafts = await draftOperation<Draft[]>('readonly', store => store.getAll());
  return drafts.sort((a, b) => b.savedAt - a.savedAt);
}
export async function saveDraft(memorial: Memorial) {
  await draftOperation('readwrite', store => store.put({ ...memorial, savedAt: Date.now() }));
}
export async function removeDraft(id: string) {
  await draftOperation('readwrite', store => store.delete(id));
  if (current?.id === id) current = null;
}

export async function encodePhoto(file: File): Promise<Photo> {
  const url = URL.createObjectURL(file);
  const canvas = document.createElement('canvas');
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (!image.naturalWidth || !image.naturalHeight) throw new Error('empty image');
    const scale = Math.min(1, 2400 / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas unavailable');
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const src = canvas.toDataURL('image/webp', 0.9);
    if (!src.startsWith('data:image/')) throw new Error('encoding failed');
    return { id: crypto.randomUUID(), name: file.name, src };
  } finally {
    URL.revokeObjectURL(url);
    canvas.width = canvas.height = 0;
  }
}

export type MemorialLabels = { unnamed: string; birth: string; passing: string; story: string; photos: string; dedication: string; cat: string; dog: string; other: string };
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
export function memorialHtml(record: Memorial, labels: MemorialLabels, language: string): string {
  const e = escapeHtml;
  const title = e(record.name.trim() || labels.unnamed);
  const section = (heading: string, text: string) => text.trim() ? `<section><h2>${e(heading)}</h2><p>${e(text)}</p></section>` : '';
  const dates = ([['birth', record.birth], ['passing', record.passing]] as const)
    .filter(([, value]) => value.trim()).map(([key, value]) => `<dt>${e(labels[key])}</dt><dd>${e(value)}</dd>`).join('');
  const photos = record.photos.filter(photo => /^data:image\/(png|webp|jpeg);base64,[a-z0-9+/=]+$/i.test(photo.src));
  return `<!doctype html>
<html lang="${e(language)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>
*{box-sizing:border-box}body{margin:0;background:#eef1ed;color:#243831;font:17px/1.75 system-ui,sans-serif}main{max-width:52rem;margin:auto;padding:clamp(20px,5vw,64px)}h1{font-size:clamp(32px,7vw,62px);line-height:1.2}h2{font-size:24px}section{margin-block:2rem}p,dd{white-space:pre-wrap;overflow-wrap:anywhere}h1,figcaption{overflow-wrap:anywhere}dl{display:grid;grid-template-columns:auto 1fr;gap:.3rem 1rem}dd,figure{margin:0}figure+figure{margin-top:1.2rem}img{display:block;width:100%;height:auto;border-radius:8px}figcaption{margin-top:.25rem}
</style></head><body><main><header><h1>${title}</h1><p>${e(labels[record.species])}</p>${dates ? `<dl>${dates}</dl>` : ''}</header>${section(labels.story, record.story)}${photos.length ? `<section><h2>${e(labels.photos)}</h2>${photos.map(photo => `<figure><img src="${photo.src}" alt="${e(photo.name)}"><figcaption>${e(photo.name)}</figcaption></figure>`).join('')}</section>` : ''}${section(labels.dedication, record.dedication)}</main></body></html>`;
}
export function downloadMemorial(record: Memorial, labels: MemorialLabels, language: string) {
  const html = memorialHtml(record, labels, language);
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${(record.name.trim() || labels.unnamed).replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').slice(0, 100)}.html`;
  document.body.append(anchor);
  try { anchor.click(); } finally {
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
}
