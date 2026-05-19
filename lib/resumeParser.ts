/**
 * resumeParser.ts
 * Extracts plain text from resume files: PDF, DOCX, DOC, TXT
 * Uses pdf-parse for reliable PDF text extraction.
 */

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function extractTextFromFile(file: File): Promise<string> {
    const name = file.name.toLowerCase();

    if (name.endsWith('.txt')) {
        const text = await file.text();
        if (text.trim().length < 20) throw new Error('Text file appears to be empty.');
        return text;
    }

    if (name.endsWith('.pdf')) {
        return extractFromPDF(file);
    }

    if (name.endsWith('.docx') || name.endsWith('.doc')) {
        return extractFromDOCX(file);
    }

    throw new Error(
        `Unsupported file type ".${file.name.split('.').pop()}". Please upload a .pdf, .docx, or .txt file.`
    );
}

// ─── PDF via pdf-parse ────────────────────────────────────────────────────────
async function extractFromPDF(file: File): Promise<string> {
  // Import via the internal lib path — this bypasses the index.js wrapper that
  // tries to load a test file and breaks in Next.js App Router environments.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const mod = require('pdf-parse/lib/pdf-parse.js');
  // pdf-parse 1.x exports the function directly; guard against any default-wrap.
  const pdfParse: (buf: Buffer) => Promise<{ text: string }> =
    typeof mod === 'function' ? mod : (mod.default ?? mod.parse ?? mod);

  if (typeof pdfParse !== 'function') {
    throw new Error(
      'PDF parser is unavailable on this server. Please use the "Paste Text" option instead.'
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const result = await pdfParse(buffer);
  const text   = (result.text ?? '').trim();

  if (text.length < 30) {
    throw new Error(
      'Could not extract text from this PDF. It appears to be scanned/image-based. ' +
      'Try: (1) Save as .docx from Word/Google Docs, or (2) Use the "Paste Text" option.'
    );
  }
  return cleanText(text);
}

// ─── DOCX via ZIP + XML ───────────────────────────────────────────────────────
async function extractFromDOCX(file: File): Promise<string> {
    try {
        const data = new Uint8Array(await file.arrayBuffer());
        const xml = await findInZip(data, 'word/document.xml');

        if (!xml) {
            throw new Error('Could not read this .docx file. Please re-save it and try again.');
        }

        const text = xml
            .replace(/<w:br[^>]*\/>/gi, '\n')
            .replace(/<w:br[^>]*>/gi, '\n')
            .replace(/<\/w:p>/gi, '\n')
            .replace(/<[^>]+>/g, ' ')
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&apos;/g, "'")
            .replace(/&#x([0-9A-Fa-f]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/[ \t]{2,}/g, ' ')
            .replace(/\n{3,}/g, '\n\n')
            .trim();

        if (text.length < 30) {
            throw new Error('Could not extract text from this .docx. Try re-saving or use "Paste Text".');
        }

        return cleanText(text);
    } catch (err) {
        if (err instanceof Error && (err.message.includes('.docx') || err.message.includes('Paste'))) {
            throw err;
        }
        throw new Error('Failed to read .docx file. Please try uploading as .txt or use "Paste Text".');
    }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function cleanText(raw: string): string {
    return raw
        .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
        .replace(/\r\n/g, '\n')
        .replace(/\r/g, '\n')
        .replace(/[ \t]{2,}/g, ' ')
        .replace(/\n{4,}/g, '\n\n\n')
        .trim();
}

async function findInZip(data: Uint8Array, target: string): Promise<string | null> {
    let i = 0;

    while (i < data.length - 30) {
        if (data[i] !== 0x50 || data[i + 1] !== 0x4B || data[i + 2] !== 0x03 || data[i + 3] !== 0x04) { i++; continue; }

        const compression = data[i + 8] | (data[i + 9] << 8);
        const cSize = u32(data, i + 18);
        const nameLen = data[i + 26] | (data[i + 27] << 8);
        const extraLen = data[i + 28] | (data[i + 29] << 8);
        const name = new TextDecoder().decode(data.slice(i + 30, i + 30 + nameLen));
        const dataStart = i + 30 + nameLen + extraLen;
        const dataEnd = dataStart + cSize;

        if (name === target) {
            const chunk = data.slice(dataStart, dataEnd);

            if (compression === 0) {
                return new TextDecoder('utf-8', { fatal: false }).decode(chunk);
            }

            if (compression === 8) {
                try {
                    const ds = new DecompressionStream('deflate-raw');
                    const writer = ds.writable.getWriter();
                    writer.write(chunk); writer.close();
                    const pieces: Uint8Array[] = [];
                    const reader = ds.readable.getReader();
                    for (; ;) {
                        const { done, value } = await reader.read();
                        if (done) break;
                        pieces.push(value);
                    }
                    const total = pieces.reduce((n, p) => n + p.length, 0);
                    const merged = new Uint8Array(total);
                    let pos = 0;
                    for (const p of pieces) { merged.set(p, pos); pos += p.length; }
                    return new TextDecoder('utf-8', { fatal: false }).decode(merged);
                } catch { return null; }
            }
        }

        i = dataEnd;
    }

    return null;
}

function u32(d: Uint8Array, o: number): number {
    return (d[o] | (d[o + 1] << 8) | (d[o + 2] << 16) | (d[o + 3] << 24)) >>> 0;
}