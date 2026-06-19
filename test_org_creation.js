const http = require('http');

async function testOrgCreation() {
  const formData = new FormData();
  formData.append('name', 'Test Auto Org');
  formData.append('email', 'testauto@example.com');
  formData.append('description', 'Testing auto admin creation');
  formData.append('phone', '1234567890');
  
  try {
    const res = await fetch('http://localhost:3000/api/crm/organizations', {
      method: 'POST',
      body: formData
    });
    
    const data = await res.json();
    console.log('Response:', data);
  } catch (err) {
    console.error('Error:', err);
  }
}

testOrgCreation();
