// build-crx.mjs — Creates signed CRX2 file using only Node.js built-ins
// The ZIP is already created at public/downloads/reshire-chrome-agent.zip
import { generateKeyPairSync, createSign, createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import archiver from 'archiver';

const require = createRequire(import.meta.url);

// Use require for CommonJS module
const archiverCjs = require('archiver');

const __dirname = dirname(fileURLToPath(import.meta.url));

const ZIP_IN  = join(__dirname, '..', 'public', 'downloads', 'reshire-chrome-agent.zip');
const CRX_OUT = join(__dirname, '..', 'public', 'downloads', 'reshire-chrome-agent.crx');
const PEM_OUT = join(__dirname, 'chrome-ext.pem');
const ID_OUT  = join(__dirname, 'extension-id.txt');

// Step 1: Generate or load RSA key pair
let privateKey, publicKey;
if (existsSync(PEM_OUT)) {
  console.log('Loading existing PEM key...');
  const { createPrivateKey, createPublicKey } = await import('node:crypto');
  privateKey = createPrivateKey(readFileSync(PEM_OUT, 'utf8'));
  publicKey  = createPublicKey(privateKey);
} else {
  console.log('Generating new RSA-2048 key pair...');
  const kp = generateKeyPairSync('rsa', { modulusLength: 2048 });
  privateKey = kp.privateKey;
  publicKey  = kp.publicKey;
  writeFileSync(PEM_OUT, privateKey.export({ type: 'pkcs1', format: 'pem' }));
  console.log('PEM saved:', PEM_OUT);
}

// Step 2: Get DER-encoded SubjectPublicKeyInfo
const pubKeyDer = Buffer.from(publicKey.export({ type: 'spki', format: 'der' }));

// Step 3: Compute Chrome extension ID
// SHA256 of public key DER → each nibble mapped to 'a'-'p'
const pubKeyHash = createHash('sha256').update(pubKeyDer).digest();
const extId = Array.from(pubKeyHash.slice(0, 16))
  .flatMap(b => [b >> 4, b & 0x0f])
  .map(n => String.fromCharCode('a'.charCodeAt(0) + n))
  .join('');
console.log('Extension ID:', extId);
writeFileSync(ID_OUT, extId);

// Step 4: Read the ZIP file
if (!existsSync(ZIP_IN)) {
  console.error('ZIP not found at:', ZIP_IN);
  process.exit(1);
}
const zipBytes = readFileSync(ZIP_IN);
console.log(`ZIP: ${zipBytes.length} bytes`);

// Step 5: Sign the ZIP with RSA-SHA256
const sign = createSign('SHA256');
sign.update(zipBytes);
const signature = Buffer.from(sign.sign(privateKey));
console.log(`Signature: ${signature.length} bytes`);
console.log(`Public key DER: ${pubKeyDer.length} bytes`);

// Step 6: Build CRX2 format
// 'Cr24' + version(2) LE + pubkey_len LE + sig_len LE + pubkey + sig + zip
const header = Buffer.allocUnsafe(16);
header.write('Cr24', 0, 'ascii');
header.writeUInt32LE(2,                0 + 4);
header.writeUInt32LE(pubKeyDer.length, 0 + 8);
header.writeUInt32LE(signature.length, 0 + 12);

const crxBuffer = Buffer.concat([header, pubKeyDer, signature, zipBytes]);
writeFileSync(CRX_OUT, crxBuffer);

console.log(`\n✅ CRX created: ${CRX_OUT}`);
console.log(`   Total size: ${crxBuffer.length} bytes`);
console.log(`   Extension ID: ${extId}`);
