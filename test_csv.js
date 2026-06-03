const XLSX = require('xlsx');
const fs = require('fs');

const bstr = fs.readFileSync('sample_employee_data.csv', 'binary');
const workbook = XLSX.read(bstr, { type: 'binary' });
const sheetName = workbook.SheetNames[0];
const worksheet = workbook.Sheets[sheetName];
const jsonData = XLSX.utils.sheet_to_json(worksheet);

console.log(jsonData);
