const fs = require('fs');
const content = `// Dummy push notification utility to satisfy imports

export async function sendPushNotificationByEmail(email, title, body, link) {
  console.log("Mock push notification sent to:", email);
  console.log("Title:", title);
  console.log("Body:", body);
  return { success: true };
}

export async function subscribeToPushNotifications(userId, subscription) {
  console.log("Mock push notification subscription for:", userId);
  return { success: true };
}

export async function sendPushNotificationByRole(role, title, body, link) {
  console.log("Mock push notification sent to role:", role);
  return { success: true };
}
`;

fs.writeFileSync('C:/Users/Admin/hrms1/src/lib/utils/pushNotifications.js', content, 'utf8');
console.log("Created pushNotifications.js mockup.");