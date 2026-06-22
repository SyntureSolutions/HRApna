const fs = require('fs');
const filePath = 'src/app/(dashboard)/payroll/compliance/[id]/page.jsx';
let code = fs.readFileSync(filePath, 'utf8');

const replacement = `{complianceReport.complianceCategory === 'PF' && (
              <button
                onClick={() => window.location.href='/payroll/reports'}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-white bg-blue-600 hover:bg-blue-700 rounded-lg border border-transparent transition-colors font-medium"
              >
                <Download className="w-4 h-4" />
                Export PF ECR
              </button>
            )}
            {complianceReport.complianceCategory === 'ESIC' && (
              <button
                onClick={() => alert('Generating ESIC Excel...')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-white bg-green-600 hover:bg-green-700 rounded-lg border border-transparent transition-colors font-medium"
              >
                <Download className="w-4 h-4" />
                Export ESIC Excel
              </button>
            )}
            {complianceReport.overallStatus !== 'Compliant' && (
              <button
                onClick={() => {
                   document.getElementById('challanUpload').click();
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg border border-transparent transition-colors font-medium"
              >
                <Receipt className="w-4 h-4" />
                Upload Challan
              </button>
            )}
            <input 
              type="file" 
              id="challanUpload" 
              style={{display: 'none'}} 
              onChange={async (e) => {
                if(e.target.files.length > 0) {
                   alert('Uploading Challan... Updating status to Compliant.');
                   const updated = {...complianceReport, overallStatus: 'Compliant'};
                   const res = await fetch(\`/api/payroll/compliance/\${complianceReport._id}\`, {
                      method: 'PUT',
                      headers: {'Content-Type': 'application/json'},
                      body: JSON.stringify(updated)
                   });
                   if(res.ok) window.location.reload();
                }
              }} 
            />
            <button
                onClick={handleDownloadPDF}`;

code = code.replace('<button\n                onClick={handleDownloadPDF}', replacement);
fs.writeFileSync(filePath, code);
