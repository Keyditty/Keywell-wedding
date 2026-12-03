// Encrypt / decrypt the scavenger hunt so it can't be read before reveal time.
//   node tools/hunt.mjs encrypt hunt.src.json "<KEY>" > hunt.enc.json
//   node tools/hunt.mjs decrypt hunt.enc.json "<KEY>"
import { readFileSync } from "node:fs";
import { webcrypto as crypto, randomBytes } from "node:crypto";
const [, , mode, file, key] = process.argv;
if (!mode || !file || !key) { console.error("usage: hunt.mjs encrypt|decrypt <file> <key>"); process.exit(1); }
const b64 = b => Buffer.from(b).toString("base64"), un = t => new Uint8Array(Buffer.from(t, "base64"));
const ITER = 150000;
async function derive(salt, iter) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(key.trim()), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: iter, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
if (mode === "encrypt") {
  JSON.parse(readFileSync(file, "utf8")); // must be valid JSON
  const salt = randomBytes(16), iv = randomBytes(12), k = await derive(salt, ITER);
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, new TextEncoder().encode(readFileSync(file, "utf8")));
  console.log(JSON.stringify({ v: 1, iter: ITER, salt: b64(salt), iv: b64(iv), ct: b64(new Uint8Array(ct)) }));
} else {
  const e = JSON.parse(readFileSync(file, "utf8")), k = await derive(un(e.salt), e.iter);
  console.log(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: un(e.iv) }, k, un(e.ct))));
}
