const fs = require('fs');
let content = fs.readFileSync('src/app/(dashboard)/payroll/reports/page.jsx', 'utf8');

const ecrFunc = `const downloadECRTxt = (data, filename) => {
    if (!data || data.length === 0) {
      toast.error("No data available to export.");
      return;
    }
    const txtRows = [];
    for (const row of data) {
      const values = [
        row.uan || "",
        row.memberName || "",
        row.grossWages || 0,
        row.epfWages || 0,
        row.epsWages || 0,
        row.edliWages || 0,
        row.epfContribution || 0,
        row.epsContribution || 0,
        row.epfEpsDifference || 0,
        row.ncpDays || 0,
        row.refundOfAdvances || 0
      ];
      txtRows.push(values.join("#~#"));
    }
    const blob = new Blob([txtRows.join("\\n")], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", \`\${filename}.txt\`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadCSV = (data, filename) => {`;

content = content.replace('const downloadCSV = (data, filename) => {', ecrFunc);

const buttonsStr = `              <div className="flex gap-2">
                <button 
                  onClick={() => downloadCSV(ecrData, \`PF_ECR_\${month}_\${year}\`)}
                  className="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-xl px-5 py-2.5 font-bold flex items-center gap-2 transition-all duration-200 cursor-pointer shadow-sm"
                >
                  <Download size={18} />
                  CSV
                </button>
                <button 
                  onClick={() => downloadECRTxt(ecrData, \`PF_ECR_\${month}_\${year}\`)}
                  className="bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white rounded-xl px-5 py-2.5 font-bold flex items-center gap-2 shadow-md shadow-emerald-100 hover:scale-[1.02] active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  <ArrowDownToLine size={18} />
                  Download EPFO .txt
                </button>
              </div>`;

content = content.replace(
  `<button 
                onClick={() => downloadCSV(ecrData, \`PF_ECR_\${month}_\${year}\`)}
                className="bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white rounded-xl px-5 py-2.5 font-bold flex items-center gap-2 shadow-md shadow-emerald-100 hover:scale-[1.02] active:scale-95 transition-all duration-200 cursor-pointer"
              >
                <Download size={18} />
                Export ECR (CSV)
              </button>`,
  buttonsStr
);

fs.writeFileSync('src/app/(dashboard)/payroll/reports/page.jsx', content);
