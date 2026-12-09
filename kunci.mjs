// Pemakaian: node kunci.mjs "<url tujuan>" "<kunci>"
// Mengenkripsi URL tujuan dengan kunci, lalu menulis hasilnya ke index.html.
import { readFileSync, writeFileSync } from "node:fs";

const [url, kunci] = process.argv.slice(2);
if (!url || !kunci) {
  console.error('Pemakaian: node kunci.mjs "<url tujuan>" "<kunci>"');
  process.exit(1);
}
new URL(url); // berhenti dengan error jika URL tidak valid

const ITER = 250000;
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const bahan = await crypto.subtle.importKey(
  "raw", new TextEncoder().encode(kunci), "PBKDF2", false, ["deriveKey"]);
const aes = await crypto.subtle.deriveKey(
  { name: "PBKDF2", salt, iterations: ITER, hash: "SHA-256" },
  bahan, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, aes, new TextEncoder().encode(url));

const b64 = (b) => Buffer.from(b).toString("base64");
const data = JSON.stringify({ iter: ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct) });

const berkas = new URL("./index.html", import.meta.url);
const html = readFileSync(berkas, "utf8");
const baru = html.replace(/const DATA = .*;/, `const DATA = ${data};`);
if (baru === html && !html.includes(data)) throw new Error("Baris 'const DATA' tidak ditemukan di index.html");
writeFileSync(berkas, baru);
console.log("index.html diperbarui. URL tujuan tidak tersimpan dalam bentuk teks biasa.");
