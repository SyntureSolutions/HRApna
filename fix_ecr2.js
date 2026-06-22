const fs = require('fs');
let lines = fs.readFileSync('src/app/(dashboard)/payroll/reports/page.jsx', 'utf8').split('\n');
const newButtons = `              <div className="flex gap-2">
                <button onClick={() => downloadCSV(ecrData, \`PF_ECR_\${month}_\${year}\`)} className="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-xl px-5 py-2.5 font-bold flex items-center gap-2 transition-all duration-200 cursor-pointer shadow-sm">
                  <Download size={18} />
                  CSV
                </button>
                <button onClick={() => downloadECRTxt(ecrData, \`PF_ECR_\${month}_\${year}\`)} className="bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white rounded-xl px-5 py-2.5 font-bold flex items-center gap-2 shadow-md shadow-emerald-100 hover:scale-[1.02] active:scale-95 transition-all duration-200 cursor-pointer">
                  <ArrowDownToLine size={18} />
                  Download EPFO .txt
                </button>
              </div>`;

// Replace lines 1596 to 1603 (0-indexed 1595 to 1602)
lines.splice(1596, 8, newButtons);
fs.writeFileSync('src/app/(dashboard)/payroll/reports/page.jsx', lines.join('\n'));
