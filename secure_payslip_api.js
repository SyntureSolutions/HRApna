const fs = require('fs');

function secureRoute(filePath) {
  let code = fs.readFileSync(filePath, 'utf8');

  // Add import if missing
  if (!code.includes('withAuth')) {
    code = code.replace(
      'import { NextResponse } from "next/server";',
      `import { NextResponse } from "next/server";\nimport { withAuth } from "@/lib/auth/withAuth";`
    );
  }

  // Secure GET (export async function GET -> const getHandler = async function GET... export const GET = withAuth(getHandler))
  if (code.includes('export async function GET(request') && !code.includes('export const GET = withAuth(')) {
    code = code.replace('export async function GET(request', 'const getHandler = async function(request, context');
    
    // In GET, inject req.orgId filter
    // Find: let filter = {};
    if (code.includes('let filter = {};')) {
        code = code.replace(
            'let filter = {};',
            `let filter = {};\n    if (request.orgId && request.session?.role !== "super_admin") {\n      filter.organizationId = request.orgId;\n    }`
        );
    }
    
    code += `\nexport const GET = withAuth(getHandler, { roles: ["hr", "admin", "super_admin", "org_admin", "employee"] });\n`;
  }

  // Secure GET_CHECK (used in some files)
  if (code.includes('export async function GET_CHECK(request') && !code.includes('export const GET_CHECK = withAuth(')) {
    code = code.replace('export async function GET_CHECK(request', 'const getCheckHandler = async function(request, context');
    code += `\nexport const GET_CHECK = withAuth(getCheckHandler, { roles: ["hr", "admin", "super_admin", "org_admin"] });\n`;
  }

  // Secure POST
  if (code.includes('export async function POST(request') && !code.includes('export const POST = withAuth(')) {
    code = code.replace('export async function POST(request', 'const postHandler = async function(request, context');
    
    // Inject organizationId into the POST body if required
    // Find: const body = await request.json();
    if (code.includes('const body = await request.json();')) {
      code = code.replace(
          'const body = await request.json();',
          `const body = await request.json();\n    if (request.orgId && request.session?.role !== "super_admin") {\n      body.organizationId = request.orgId;\n    }`
      );
    }

    code += `\nexport const POST = withAuth(postHandler, { roles: ["hr", "admin", "super_admin", "org_admin"] });\n`;
  }

  // Secure PUT
  if (code.includes('export async function PUT(request') && !code.includes('export const PUT = withAuth(')) {
    code = code.replace('export async function PUT(request, { params })', 'const putHandler = async function(request, context)');
    // Fix context params issue with next.js: in withAuth handler, context is second arg
    code = code.replace('const { id } = await params;', 'const { id } = await context.params;');

    // Security check before update
    if (code.includes('const payslip = await Payslip.findByIdAndUpdate')) {
      code = code.replace(
        'const payslip = await Payslip.findByIdAndUpdate(',
        `
    // RBAC Check
    const existingForAuth = await Payslip.findById(id);
    if (!existingForAuth) {
      return NextResponse.json({ error: 'Payslip not found' }, { status: 404 });
    }
    if (request.orgId && request.session?.role !== "super_admin" && existingForAuth.organizationId && existingForAuth.organizationId.toString() !== request.orgId) {
      return NextResponse.json({ error: 'Unauthorized to modify this payslip' }, { status: 403 });
    }
    
    const payslip = await Payslip.findByIdAndUpdate(`
      );
    }

    code += `\nexport const PUT = withAuth(putHandler, { roles: ["hr", "admin", "super_admin", "org_admin"] });\n`;
  }

  // Secure DELETE
  if (code.includes('export async function DELETE(request') && !code.includes('export const DELETE = withAuth(')) {
    code = code.replace('export async function DELETE(request, { params })', 'const deleteHandler = async function(request, context)');
    code = code.replace('const { id } = await params;', 'const { id } = await context.params;');

    if (code.includes('const payslip = await Payslip.findByIdAndDelete(id);')) {
        code = code.replace(
          'const payslip = await Payslip.findByIdAndDelete(id);',
          `
      // RBAC Check
      const existingForAuth = await Payslip.findById(id);
      if (!existingForAuth) {
        return NextResponse.json({ error: 'Payslip not found' }, { status: 404 });
      }
      if (request.orgId && request.session?.role !== "super_admin" && existingForAuth.organizationId && existingForAuth.organizationId.toString() !== request.orgId) {
        return NextResponse.json({ error: 'Unauthorized to delete this payslip' }, { status: 403 });
      }
      
      const payslip = await Payslip.findByIdAndDelete(id);`
        );
      }

    code += `\nexport const DELETE = withAuth(deleteHandler, { roles: ["hr", "admin", "super_admin", "org_admin"] });\n`;
  }

  fs.writeFileSync(filePath, code);
  console.log('Secured: ' + filePath);
}

secureRoute('src/app/api/payroll/payslip/route.js');
secureRoute('src/app/api/payroll/payslip/[id]/route.js');

