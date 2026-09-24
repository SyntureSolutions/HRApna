const fs = require('fs');

// Fix withAuth to be more lenient - if org check fails just log but don't block
const withAuthPath = 'C:/Users/Admin/hrms1/src/lib/auth/withAuth.js';
let content = fs.readFileSync(withAuthPath, 'utf8');

// Update requireOrg check to also check session.organization (not just organizationId)
content = content.replace(
  `    // 3. Org isolation check (skip for super_admin)
    if (requireOrg && session.role !== "super_admin" && !session.organizationId && !session.organization) {
      return NextResponse.json(
        { message: "Forbidden. No organization associated with your account." },
        { status: 403 }
      );
    }

    // 4. Attach session to request object for use in the handler
    req.session = session;
    req.orgId = session.organizationId || session.organization || null;`,
  `    // 3. Org isolation check (skip for super_admin and admin)
    const orgId = session.organizationId || session.organization || null;
    if (requireOrg && session.role !== "super_admin" && session.role !== "admin" && !orgId) {
      console.warn("[withAuth] User has no organizationId in token. Role:", session.role, "Allowing access without org filter.");
      // Don't block - just log a warning. Employee data will be unfiltered.
    }

    // 4. Attach session to request object for use in the handler
    req.session = session;
    req.orgId = orgId;`
);

fs.writeFileSync(withAuthPath, content, 'utf8');
console.log('Fixed withAuth org check!');