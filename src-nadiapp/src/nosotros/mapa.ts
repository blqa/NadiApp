/* Lo que comparten el mapa grande y el de elegir lugar (Leaflet + OpenStreetMap) */
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./mapa.css";
export { L };
export const CDMX: [number, number] = [19.41, -99.13];
export function nuevoMapa(e: HTMLElement, op: L.MapOptions = {}) {
  const m = L.map(e, { zoomControl: false, attributionControl: true, ...op });
  m.attributionControl.setPrefix(false);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(m);
  return m;
}
export const corazon = (n?: number, img?: string) => L.divIcon({ className: "pin", iconSize: [44, 52], iconAnchor: [22, 50], html: img ? `<b class="con-foto"><img src="${img}" alt=""></b>${n && n > 1 ? `<i>${n}</i>` : ""}` : `<svg viewBox="0 0 44 52"><path d="M22 50C8 36 3 28 3 19.500A19 19 0 0 1 41 19.500C41 28 36 36 22 50Z" fill="var(--bugambilia)" stroke="#fff" stroke-width="2.500"/><path d="M22 29C14 23.500 12.500 18.500 15 15.500C17.300 13 21 14.300 22 17.500C23 14.300 26.700 13 29 15.500C31.500 18.500 30 23.500 22 29Z" fill="#fff"/></svg>${n && n > 1 ? `<i>${n}</i>` : ""}` });
