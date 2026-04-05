const dns = require('dns');

// Try with current servers first
const hostname = '_mongodb._tcp.cluster0.fqf0bni.mongodb.net';

function testDNS() {
  console.log(`Resolving SRV for ${hostname} using current DNS...`);
  dns.resolveSrv(hostname, (err, addresses) => {
    if (err) {
      console.error('❌ DNS Resolve Error (Current):', err.code, err.message);
      
      console.log('🔄 Trying with Google DNS (8.8.8.8)...');
      dns.setServers(['8.8.8.8']);
      
      dns.resolveSrv(hostname, (err2, addresses2) => {
        if (err2) {
          console.error('❌ DNS Resolve Error (8.8.8.8):', err2.code, err2.message);
          return;
        }
        console.log('✅ Found SRV records using Google DNS:', addresses2);
      });
      return;
    }
    console.log('✅ Found SRV records:', addresses);
  });
}

testDNS();
