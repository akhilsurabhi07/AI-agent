const pdfParse = require('pdf-parse');
console.log('Keys:', Object.keys(pdfParse));
if (pdfParse.PDFParse) {
    console.log('Type of PDFParse:', typeof pdfParse.PDFParse);
}
