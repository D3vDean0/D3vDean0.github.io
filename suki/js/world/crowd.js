import { cam, quality, calm } from '../core/stage.js';
import { CAST, passer } from './people.js';
const made = {};
export const folk = id => { const m = made[id] ||= passer(id); m.scale.setScalar(1.42 * (CAST[id].size || 1)); m.rotation.set(0, 0, 0); return m; };
// Below the best setting, a shopper who is far from the camera gets a shape with fewer corners, and no shadow of their own: the soft dark under the feet stays
const thin = {}; export function slim(m, id) { const k = quality.tier && (m.position.x - cam.position.x) ** 2 + (m.position.y - cam.position.y) ** 2 + (m.position.z - cam.position.z) ** 2 > (m.thin ? 121 : 144) ? 1 : 0; m.castShadow = !quality.tier; if (!!m.thin === !!k) return; m.thin = k; m.geometry = k ? (thin[id] ||= passer(id, 2).geometry) : folk(id).geometry; }
export const stepping = (m, t, i) => { if (calm) return; m.position.y = Math.abs(Math.sin(t * 5.5 + i)) * .05; m.rotation.z = Math.sin(t * 5.5 + i) * .035; };
