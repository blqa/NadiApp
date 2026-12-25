/* Achica una foto del teléfono para poder guardarla en Firestore
   (cada documento aguanta 1 MB). Devuelve la grande y una miniatura. */
async function abrir(archivo: Blob): Promise<ImageBitmap | HTMLImageElement> {
  try { return await createImageBitmap(archivo, { imageOrientation: "from-image" }); } catch { /* Safari viejo */ }
  const url = URL.createObjectURL(archivo);
  try {
    const i = new Image(); i.src = url; await i.decode(); return i;
  } finally { setTimeout(() => URL.revokeObjectURL(url), 5000); }
}
function pintar(img: ImageBitmap | HTMLImageElement, lado: number, calidad: number) {
  const w0 = (img as any).naturalWidth || img.width, h0 = (img as any).naturalHeight || img.height;
  const k = Math.min(1, lado / Math.max(w0, h0));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w0 * k)); c.height = Math.max(1, Math.round(h0 * k));
  const x = c.getContext("2d")!;
  x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
  x.imageSmoothingQuality = "high"; x.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", calidad);
}
export async function achicar(archivo: Blob, tope = 620_000) {
  const img = await abrir(archivo);
  let lado = 1440, q = 0.8, grande = pintar(img, lado, q);
  while (grande.length > tope && lado > 640) {
    if (q > 0.62) q -= 0.08; else { lado = Math.round(lado * 0.82); q = 0.76; }
    grande = pintar(img, lado, q);
  }
  const w = (img as any).naturalWidth || img.width, h = (img as any).naturalHeight || img.height;
  return { grande, mini: pintar(img, 420, 0.6), razon: w / h };
}
