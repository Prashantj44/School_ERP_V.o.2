import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding ERP Relational Database for MySQL...');

  // 1. Organization & School
  const org = await prisma.organization.upsert({
    where: { code: 'ORG-GLOBAL' },
    update: {},
    create: {
      name: 'Global Academic Education Trust',
      code: 'ORG-GLOBAL',
      description: 'Educational trust governing international standard schools',
    },
  });

  const school = await prisma.school.upsert({
    where: { code: 'SCH-CENTRAL' },
    update: {},
    create: {
      organizationId: org.id,
      name: 'Central ERP International Academy',
      code: 'SCH-CENTRAL',
      email: 'principal@erp.internal',
      phone: '+1 800-555-0199',
      address: '450 Academic Boulevard, Silicon Valley, CA',
    },
  });

  // 2. Campuses
  const campusMain = await prisma.campus.upsert({
    where: { schoolId_code: { schoolId: school.id, code: 'CAMP-MAIN' } },
    update: {},
    create: {
      schoolId: school.id,
      name: 'Central Campus - Main Wing',
      code: 'CAMP-MAIN',
      city: 'San Jose',
      state: 'CA',
      address: '450 Academic Boulevard, Main Wing',
    },
  });

  const campusNorth = await prisma.campus.upsert({
    where: { schoolId_code: { schoolId: school.id, code: 'CAMP-NORTH' } },
    update: {},
    create: {
      schoolId: school.id,
      name: 'North Campus - Science & Tech Wing',
      code: 'CAMP-NORTH',
      city: 'San Jose',
      state: 'CA',
      address: '89 Innovation Parkway, North Wing',
    },
  });

  // 3. Academic Years (Multi-Year Academic History)
  const ay2025 = await prisma.academicYear.upsert({
    where: { schoolId_name: { schoolId: school.id, name: '2025-2026' } },
    update: { isCurrent: true },
    create: {
      schoolId: school.id,
      name: '2025-2026',
      startDate: new Date('2025-08-15'),
      endDate: new Date('2026-06-10'),
      isCurrent: true,
    },
  });

  const ay2026 = await prisma.academicYear.upsert({
    where: { schoolId_name: { schoolId: school.id, name: '2026-2027' } },
    update: { isCurrent: false },
    create: {
      schoolId: school.id,
      name: '2026-2027',
      startDate: new Date('2026-08-15'),
      endDate: new Date('2027-06-10'),
      isCurrent: false,
    },
  });

  // 4. Roles & Permissions
  const roles = [
    { name: 'super_admin', displayName: 'Super Administrator' },
    { name: 'admin', displayName: 'System Administrator' },
    { name: 'principal', displayName: 'Principal / Executive Director' },
    { name: 'teacher', displayName: 'Faculty Teacher' },
    { name: 'student', displayName: 'Enrolled Student' },
    { name: 'parent', displayName: 'Guardian / Parent' },
    { name: 'finance', displayName: 'Finance Officer' },
    { name: 'librarian', displayName: 'Librarian' },
    { name: 'transport', displayName: 'Transport Manager' },
    { name: 'staff', displayName: 'General Staff' },
  ];

  for (const r of roles) {
    await prisma.role.upsert({
      where: { name: r.name },
      update: {},
      create: {
        name: r.name,
        displayName: r.displayName,
        isSystem: true,
      },
    });
  }

  // 5. Classes & Sections
  const class10 = await prisma.class.upsert({
    where: { id: 'cls-10' },
    update: {},
    create: {
      id: 'cls-10',
      campusId: campusMain.id,
      name: 'Class 10',
      numericLevel: 10,
      capacity: 80,
      roomNumber: 'Room 301',
    },
  });

  const section10A = await prisma.section.upsert({
    where: { classId_name: { classId: class10.id, name: 'A' } },
    update: {},
    create: {
      classId: class10.id,
      name: 'A',
      roomNumber: 'Room 301-A',
      capacity: 40,
    },
  });

  const section10B = await prisma.section.upsert({
    where: { classId_name: { classId: class10.id, name: 'B' } },
    update: {},
    create: {
      classId: class10.id,
      name: 'B',
      roomNumber: 'Room 301-B',
      capacity: 40,
    },
  });

  // 6. Subjects
  const subjects = [
    { code: 'MTH-10', name: 'Mathematics Higher Level', department: 'Mathematics', credits: 4, type: 'Core' },
    { code: 'PHY-10', name: 'Applied Physics & Mechanics', department: 'Science', credits: 4, type: 'Core' },
    { code: 'ENG-10', name: 'World Literature & Composition', department: 'Languages', credits: 3, type: 'Core' },
    { code: 'CSC-10', name: 'Computer Science & AI Basics', department: 'Computer Science', credits: 3, type: 'Elective' },
  ];

  for (const s of subjects) {
    await prisma.subject.upsert({
      where: { code: s.code },
      update: {},
      create: s,
    });
  }

  // 7. Users & Demo Accounts
  const users = [
    { email: 'alexander.wright@erp.internal', name: 'Alexander Wright', role: 'admin' },
    { email: 'eleanor.vance@erp.internal', name: 'Dr. Eleanor Vance', role: 'principal' },
    { email: 'rajesh.nair@erp.internal', name: 'Prof. Rajesh Nair', role: 'teacher' },
    { email: 'rahul.sharma@student.erp.internal', name: 'Rahul Sharma', role: 'student' },
    { email: 'vikram.sharma@parent.erp.internal', name: 'Vikram Sharma', role: 'parent' },
    { email: 'marcus.foster@finance.erp.internal', name: 'Marcus Foster', role: 'finance' },
    { email: 'clara.oswald@library.erp.internal', name: 'Clara Oswald', role: 'librarian' },
    { email: 'gurpreet.singh@transport.erp.internal', name: 'Gurpreet Singh', role: 'transport' },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        schoolId: school.id,
        email: u.email,
        name: u.name,
        role: u.role,
      },
    });
  }

  console.log('✅ Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
