// peek-excel.cjs — Reads Excel files and shows column headers + first 2 rows
'use strict';
const XLSX = require('xlsx');
const path = require('path');

const files = [
  "C:\\Users\\Harsha\\Downloads\\Marketing Data - Hiring.xlsx",
  "C:\\Users\\Harsha\\Downloads\\Untitled spreadsheet (1).xlsx",
  "C:\\Users\\Harsha\\Downloads\\Untitled spreadsheet.xlsx",
  "C:\\Users\\Harsha\\Downloads\\GLORY_GLOBAL_LIST.xlsx",
];

for (const file of files) {
  try {
    console.log('\n=== ' + path.basename(file) + ' ===');
    const wb = XLSX.readFile(file, { sheetRows: 4 });
    const sheetName = wb.SheetNames[0];
    const ws = wb.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
    rows.slice(0, 3).forEach((row, i) => {
      console.log('Row ' + i + ': ' + row.slice(0, 8).join(' | '));
    });
    // Full sheet row count
    const wb2 = XLSX.readFile(file);
    const ws2 = wb2.Sheets[wb2.SheetNames[0]];
    const allRows = XLSX.utils.sheet_to_json(ws2, { header: 1, defval: '' });
    console.log('Total rows: ' + allRows.length);
  } catch (e) {
    console.log('Error: ' + e.message);
  }
}
