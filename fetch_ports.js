fetch("http://localhost:3000/payroll/employees/6a8dd4e360a8af2db7ed8c6b/edit")
  .then(res => console.log("Status 3000:", res.status))
  .catch(e => console.log("3000 err:", e.message));

fetch("http://localhost:3001/payroll/employees/6a8dd4e360a8af2db7ed8c6b/edit")
  .then(res => console.log("Status 3001:", res.status))
  .catch(e => console.log("3001 err:", e.message));