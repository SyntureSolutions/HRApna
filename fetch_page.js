fetch("http://localhost:3001/payroll/employees/6a8dd4e360a8af2db7ed8c6b/edit")
  .then(res => console.log("Status:", res.status))
  .catch(console.error);