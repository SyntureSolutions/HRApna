const fs = require('fs'); 
let lines = fs.readFileSync('src/app/(dashboard)/payroll/taxes/page.jsx', 'utf8').split('\n'); 
const insertIdx = 41; 
const code = `  useEffect(() => {
    fetch("/api/payroll/employees")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setEmployees(data.data || []);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    if (selectedEmployee) {
      setLoadingDocs(true);
      fetch(
        \`/api/payroll/taxes/documents?employeeId=\${selectedEmployee}&financialYear=\${selectedFY}\`
      )
        .then((res) => res.json())
        .then((data) => {
          if (data.success) setDocuments(data.documents || []);
        })
        .finally(() => setLoadingDocs(false));
    } else {
      setDocuments([]);
    }
  }, [selectedEmployee, selectedFY]);`;
lines.splice(insertIdx, 0, code); 
fs.writeFileSync('src/app/(dashboard)/payroll/taxes/page.jsx', lines.join('\n'));
