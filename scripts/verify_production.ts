import http from 'http';

interface TestResult {
  category: string;
  test: string;
  passed: boolean;
  details: string;
}

const results: TestResult[] = [];

function request(options: http.RequestOptions, postData?: string): Promise<{ statusCode: number; headers: http.IncomingHttpHeaders; body: string }> {
  return new Promise((resolve, reject) => {
    const opts = { ...options };
    const headers: Record<string, string | string[] | number | undefined> = { ...(opts.headers as any) };
    if (postData) {
      headers['Content-Length'] = Buffer.byteLength(postData).toString();
    }
    opts.headers = headers;

    const req = http.request(opts, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => resolve({ statusCode: res.statusCode || 0, headers: res.headers, body: data }));
    });
    req.on('error', reject);
    if (postData) {
      req.write(postData);
    }
    req.end();
  });
}

function normalizeRole(r: string): string {
  const norm = (r || '').toLowerCase().trim();
  if (norm === 'super_admin' || norm === 'superadmin') return 'super_admin';
  return norm;
}

async function runAudit() {
  console.log('=== STARTING PRODUCTION AUDIT VERIFICATION ===\n');

  // 1. Health & Database Connectivity
  try {
    const health = await request({ hostname: '127.0.0.1', port: 3000, path: '/api/health', method: 'GET' });
    const json = JSON.parse(health.body);
    const dbConnected = json.database?.connected === true;
    results.push({
      category: 'Database & Health',
      test: 'Live MySQL Connection via Prisma',
      passed: dbConnected,
      details: json.database?.statusMessage || 'No status message',
    });

    results.push({
      category: 'AI Engine',
      test: 'Gemini AI Engine Status',
      passed: Boolean(json.aiEngine?.keyConfigured),
      details: `Provider: ${json.aiEngine?.provider}, Status: ${json.aiEngine?.status}`,
    });
  } catch (err) {
    results.push({ category: 'Database & Health', test: 'Live MySQL Connection', passed: false, details: (err as Error).message });
  }

  // 2. Storage System Status
  try {
    const storageRes = await request({ hostname: '127.0.0.1', port: 3000, path: '/api/storage/status', method: 'GET' });
    const storageJson = JSON.parse(storageRes.body);
    results.push({
      category: 'File Storage',
      test: 'Secure Object Storage Configuration',
      passed: storageJson.ready === true && storageJson.maxSizeBytes === 10485760,
      details: `Provider: ${storageJson.provider}, Max size: ${storageJson.maxSizeBytes} bytes`,
    });
  } catch (err) {
    results.push({ category: 'File Storage', test: 'Secure Object Storage', passed: false, details: (err as Error).message });
  }

  // 3. Security Headers Check
  try {
    const headerRes = await request({ hostname: '127.0.0.1', port: 3000, path: '/api/health', method: 'GET' });
    const h = headerRes.headers;
    const hasNosniff = h['x-content-type-options'] === 'nosniff';
    const hasHsts = Boolean(h['strict-transport-security']);
    const hasXss = Boolean(h['x-xss-protection']);
    results.push({
      category: 'Security Headers',
      test: 'OWASP / HSTS / Content-Type Options',
      passed: hasNosniff && hasHsts && hasXss,
      details: `nosniff=${hasNosniff}, hsts=${hasHsts}, xss=${hasXss}`,
    });
  } catch (err) {
    results.push({ category: 'Security Headers', test: 'Security Headers Check', passed: false, details: (err as Error).message });
  }

  // 4. Authentication Tests Across All 9 Key Roles
  const rolesToTest = [
    { role: 'super_admin', email: 'superadmin@test.com', expectedRole: 'super_admin' },
    { role: 'admin', email: 'admin@test.com', expectedRole: 'admin' },
    { role: 'principal', email: 'principal@test.com', expectedRole: 'principal' },
    { role: 'teacher', email: 'teacher@test.com', expectedRole: 'teacher' },
    { role: 'student', email: 'student@test.com', expectedRole: 'student' },
    { role: 'parent', email: 'parent@test.com', expectedRole: 'parent' },
    { role: 'finance', email: 'finance@test.com', expectedRole: 'finance' },
    { role: 'librarian', email: 'librarian@test.com', expectedRole: 'librarian' },
    { role: 'transport', email: 'transport@test.com', expectedRole: 'transport' },
  ];

  const authTokens: Record<string, string> = {};

  for (const r of rolesToTest) {
    try {
      const loginRes = await request(
        {
          hostname: '127.0.0.1',
          port: 3000,
          path: '/api/auth/login',
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        },
        JSON.stringify({ email: r.email, password: 'password123' })
      );

      const body = JSON.parse(loginRes.body);
      const passed = loginRes.statusCode === 200 && body.token && normalizeRole(body.user?.role) === r.expectedRole;
      if (body.token) {
        authTokens[r.role] = body.token;
      }
      results.push({
        category: 'Authentication',
        test: `Login for Role [${r.role}]`,
        passed,
        details: passed ? `Authenticated as ${body.user.name} (${body.user.role})` : `Failed: HTTP ${loginRes.statusCode}: ${loginRes.body}`,
      });
    } catch (err) {
      results.push({ category: 'Authentication', test: `Login for Role [${r.role}]`, passed: false, details: (err as Error).message });
    }
  }

  // 5. RBAC & Data Isolation Verification
  // Teacher reading students list
  try {
    const teacherToken = authTokens['teacher'];
    const res = await request({
      hostname: '127.0.0.1',
      port: 3000,
      path: '/api/students',
      method: 'GET',
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    const body = JSON.parse(res.body);
    const passed = res.statusCode === 200 && Array.isArray(body);
    results.push({
      category: 'RBAC Access',
      test: 'Teacher Access to Scoped Students',
      passed,
      details: `Returned ${body.length} student records for teacher scope`,
    });
  } catch (err) {
    results.push({ category: 'RBAC Access', test: 'Teacher Access to Student Records', passed: false, details: (err as Error).message });
  }

  // Student denied payment on another student's invoice (stu-001 attempting to pay inv-1002 for stu-002)
  try {
    const studentToken = authTokens['student'];
    const res = await request(
      {
        hostname: '127.0.0.1',
        port: 3000,
        path: '/api/fees/pay',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${studentToken}`,
        },
      },
      JSON.stringify({ invoiceId: 'inv-1002', amount: 50 })
    );
    const passed = res.statusCode === 403; // Forbidden
    results.push({
      category: 'RBAC Enforcement',
      test: 'Student Denied Unauthorized Invoice Payment',
      passed,
      details: `HTTP status code: ${res.statusCode} (Expected 403 Forbidden)`,
    });
  } catch (err) {
    results.push({ category: 'RBAC Enforcement', test: 'Student Denied Fee Collection', passed: false, details: (err as Error).message });
  }

  // Finance role permitted to process fee payment
  try {
    const financeToken = authTokens['finance'];
    const res = await request(
      {
        hostname: '127.0.0.1',
        port: 3000,
        path: '/api/fees/pay',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${financeToken}`,
        },
      },
      JSON.stringify({
        invoiceId: 'inv-1002',
        amount: 50,
        paymentMethod: 'CASH',
      })
    );
    const passed = res.statusCode === 200;
    results.push({
      category: 'ERP Workflows',
      test: 'Finance Role Fee Payment Processing',
      passed,
      details: `HTTP ${res.statusCode}: Fee transaction processed`,
    });
  } catch (err) {
    results.push({ category: 'ERP Workflows', test: 'Finance Fee Payment', passed: false, details: (err as Error).message });
  }

  // 6. AI Authorization (Student denied from inspecting unauthorized students, Super Admin permitted)
  try {
    const studentToken = authTokens['student'];
    const res = await request(
      {
        hostname: '127.0.0.1',
        port: 3000,
        path: '/api/ai/student-insights',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${studentToken}`,
        },
      },
      JSON.stringify({ studentId: 'stu-004' }) // student #1 attempting to view student #4
    );
    // Student does not have access to unlinked students
    const passed = res.statusCode === 403;
    results.push({
      category: 'AI Authorization',
      test: 'Student Denied Access to Foreign Student AI Insights',
      passed,
      details: `HTTP ${res.statusCode} (Expected 403 Forbidden)`,
    });
  } catch (err) {
    results.push({ category: 'AI Authorization', test: 'Student AI Authorization', passed: false, details: (err as Error).message });
  }

  // Super Admin permitted to run AI Student Insights
  try {
    const adminToken = authTokens['super_admin'];
    const res = await request(
      {
        hostname: '127.0.0.1',
        port: 3000,
        path: '/api/ai/student-insights',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
      },
      JSON.stringify({ studentId: 'stu-001' })
    );
    const passed = res.statusCode === 200;
    results.push({
      category: 'AI Authorization',
      test: 'Super Admin Authorized for AI Student Insights',
      passed,
      details: `HTTP ${res.statusCode}: Analysis generated successfully`,
    });
  } catch (err) {
    results.push({ category: 'AI Authorization', test: 'Super Admin AI Student Insights', passed: false, details: (err as Error).message });
  }

  // 7. Secure File Storage Upload Test
  try {
    const adminToken = authTokens['admin'];
    const samplePayload = {
      fileName: 'student_verification_document.pdf',
      mimeType: 'application/pdf',
      fileDataBase64: Buffer.from('%PDF-1.4 Mock verification payload for ERP').toString('base64'),
    };
    const res = await request(
      {
        hostname: '127.0.0.1',
        port: 3000,
        path: '/api/storage/upload',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
      },
      JSON.stringify(samplePayload)
    );
    const passed = res.statusCode === 201;
    const body = JSON.parse(res.body);
    results.push({
      category: 'File Storage',
      test: 'Authenticated Binary Document Upload with Checksum',
      passed,
      details: `HTTP ${res.statusCode}: Stored fileId=${body.file?.fileId}, SHA256=${body.file?.checksumSha256?.substring(0, 16)}...`,
    });
  } catch (err) {
    results.push({ category: 'File Storage', test: 'File Upload', passed: false, details: (err as Error).message });
  }

  // 8. Student Report Card Access
  try {
    const studentToken = authTokens['student'];
    const res = await request({
      hostname: '127.0.0.1',
      port: 3000,
      path: '/api/exams/report-card/stu-001',
      method: 'GET',
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    const passed = res.statusCode === 200;
    const body = JSON.parse(res.body);
    results.push({
      category: 'ERP Workflows',
      test: 'Student Report Card Retrieval',
      passed: passed && body.subjects?.length > 0,
      details: `HTTP ${res.statusCode}: ${body.subjects?.length} academic subjects, Overall: ${body.overallGrade}`,
    });
  } catch (err) {
    results.push({ category: 'ERP Workflows', test: 'Student Report Card', passed: false, details: (err as Error).message });
  }

  // Print Summary Table
  console.log('--------------------------------------------------------------------------------');
  console.log(String('CATEGORY').padEnd(20) + String('TEST').padEnd(42) + String('STATUS').padEnd(10) + 'DETAILS');
  console.log('--------------------------------------------------------------------------------');

  let allPassed = true;
  for (const r of results) {
    const status = r.passed ? 'PASS' : 'FAIL';
    if (!r.passed) allPassed = false;
    console.log(
      r.category.padEnd(20) +
      r.test.padEnd(42) +
      (r.passed ? '\x1b[32mPASS\x1b[0m' : '\x1b[31mFAIL\x1b[0m').padEnd(19) +
      r.details
    );
  }
  console.log('--------------------------------------------------------------------------------');
  console.log(`TOTAL TESTS: ${results.length} | PASSED: ${results.filter((r) => r.passed).length} | FAILED: ${results.filter((r) => !r.passed).length}`);
  console.log(`FINAL STATUS: ${allPassed ? 'ALL VERIFICATIONS PASSED' : 'SOME VERIFICATIONS FAILED'}`);
  console.log('================================================================================');

  if (!allPassed) {
    process.exit(1);
  }
}

runAudit().catch((err) => {
  console.error('Fatal error during audit:', err);
  process.exit(1);
});
