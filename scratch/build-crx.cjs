// build-crx.cjs — Creates signed CRX2 file using ONLY Node.js built-ins
// No external packages needed — ZIP already exists
'use strict';
const crypto = require('crypto');
const fs     = require('fs');
const path   = require('path');

const ROOT    = path.join(__dirname, '..');
const ZIP_IN  = path.join(ROOT, 'public', 'downloads', 'reshire-chrome-agent.zip');
const CRX_OUT = path.join(ROOT, 'public', 'downloads', 'reshire-chrome-agent.crx');
const PEM_OUT = path.join(__dirname, 'chrome-ext.pem');
const ID_OUT  = path.join(__dirname, 'extension-id.txt');

// Step 1: Generate or load RSA key pair
let privateKey, publicKey;
if (fs.existsSync(PEM_OUT)) {
  console.log('Loading existing PEM key...');
  privateKey = crypto.createPrivateKey(fs.readFileSync(PEM_OUT, 'utf8'));
  publicKey  = crypto.createPublicKey(privateKey);
} else {
  console.log('Generating new RSA-2048 key pair...');
  const kp = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  privateKey = kp.privateKey;
  publicKey  = kp.publicKey;
  fs.writeFileSync(PEM_OUT, privateKey.export({ type: 'pkcs1', format: 'pem' }));
  console.log('PEM key saved:', PEM_OUT);
}

// Step 2: DER-encoded SubjectPublicKeyInfo
const pubKeyDer = Buffer.from(publicKey.export({ type: 'spki', format: 'der' }));

// Step 3: Chrome extension ID
// SHA256 of public key DER → each nibble → letters a-p
const pubKeyHash = crypto.createHash('sha256').update(pubKeyDer).digest();
const extId = Array.from(pubKeyHash.slice(0, 16))
  .flatMap(b => [b >> 4, b & 0x0f])
  .map(n => String.fromCharCode('a'.charCodeAt(0) + n))
  .join('');
console.log('Extension ID:', extId);
fs.writeFileSync(ID_OUT, extId);

// Step 4: Read ZIP
if (!fs.existsSync(ZIP_IN)) {
  console.error('ERROR: ZIP not found at', ZIP_IN);
  process.exit(1);
}
const zipBytes = fs.readFileSync(ZIP_IN);
console.log('ZIP size:', zipBytes.length, 'bytes');

// Step 5: Sign ZIP with RSA-SHA256 (PKCS#1 v1.5)
const sign = crypto.createSign('RSA-SHA256');
sign.update(zipBytes);
const signature = sign.sign(privateKey);
console.log('Signature:', signature.length, 'bytes');
console.log('Public key DER:', pubKeyDer.length, 'bytes');

// Step 6: Assemble CRX2 file
// Format: magic(4) + version(4 LE) + pubkey_len(4 LE) + sig_len(4 LE) + pubkey + sig + zip
const header = Buffer.allocUnsafe(16);
header.write('Cr24', 0, 'ascii');           // magic
header.writeUInt32LE(2,                  4); // version
header.writeUInt32LE(pubKeyDer.length,   8); // pubkey length
header.writeUInt32LE(signature.length,  12); // sig length

const crxBuffer = Buffer.concat([header, pubKeyDer, signature, zipBytes]);
fs.writeFileSync(CRX_OUT, crxBuffer);

console.log('\n✅ CRX2 created successfully!');
console.log('   Path:', CRX_OUT);
console.log('   Size:', crxBuffer.length, 'bytes');
console.log('   Extension ID:', extId);
