const pdfParse = require('pdf-parse');
console.log('Type of pdfParse:', typeof pdfParse);
if (typeof pdfParse !== 'function') {
    console.log('Keys of pdfParse:', Object.keys(pdfParse));
}
