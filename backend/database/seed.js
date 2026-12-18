const bcrypt = require('bcryptjs');
const { db, withTransaction, closeDatabase } = require('../config/db');

const CATEGORIES = [
  { name: 'Cleaning', description: 'Campus cleaning and sanitation services.' },
  { name: 'Computers', description: 'Computer laboratory and IT equipment maintenance.' },
  { name: 'Electrical', description: 'Electrical infrastructure and equipment maintenance.' },
  { name: 'Plumbing', description: 'Water supply and plumbing maintenance.' },
];

const LOCATIONS = [
  { name: 'Main Academic Block', building_code: 'MAB', zone: 'Academic Zone' },
  { name: 'Engineering & Technology Wing', building_code: 'ETW', zone: 'Academic Zone' },
  { name: 'Central Library', building_code: 'LIB', zone: 'Academic Zone' },
  { name: 'Science Research Complex', building_code: 'SRC', zone: 'Academic Zone' },
  { name: 'North Student Hostel', building_code: 'NSH', zone: 'Residential Zone' },
  { name: 'South Student Hostel', building_code: 'SSH', zone: 'Residential Zone' },
  { name: 'Administration Building', building_code: 'ADM', zone: 'Administrative Zone' },
  { name: 'Student Activity Center', building_code: 'SAC', zone: 'Common Zone' },
  { name: 'Campus Sports Complex', building_code: 'CSC', zone: 'Athletics Zone' },
];

const TEAMS = [
  {
    name: 'Electrical Maintenance Team',
    code: 'ELEC',
    specialty: 'Electrical Systems, Lighting & Power Distribution',
    contact_email: 'electrical.maint@campuscare.edu',
  },
  {
    name: 'Plumbing & Water Supply Team',
    code: 'PLUMB',
    specialty: 'Water Supply, Pipelines, Pumps & Washroom Fixtures',
    contact_email: 'plumbing.maint@campuscare.edu',
  },
  {
    name: 'IT & Network Infrastructure Team',
    code: 'NET',
    specialty: 'Wi-Fi Access Points, LAN Ports & AV Classroom Tech',
    contact_email: 'network.maint@campuscare.edu',
  },
  {
    name: 'Carpentry & Civil Works Team',
    code: 'CIVIL',
    specialty: 'Furniture, Doors, Locks, Masonry & Structural Repairs',
    contact_email: 'civil.maint@campuscare.edu',
  },
  {
    name: 'HVAC & Cooling Systems Team',
    code: 'HVAC',
    specialty: 'Air Conditioning, Ventilation & Lab Climate Control',
    contact_email: 'hvac.maint@campuscare.edu',
  },
  {
    name: 'Sanitation & Housekeeping Team',
    code: 'SANIT',
    specialty: 'Washroom Hygiene, Waste Management & Deep Cleaning',
    contact_email: 'sanitation.maint@campuscare.edu',
  },
  {
    name: 'General Campus Facilities Team',
    code: 'GEN',
    specialty: 'Elevators, Grounds, Signage & Miscellaneous Repairs',
    contact_email: 'facilities.maint@campuscare.edu',
  },
];

const DEMO_ACCOUNTS = [
  {
    full_name: 'Student User',
    email: 'student@campuscare.edu',
    password: 'Password@123',
    role: 'USER',
    department: 'Computer Science',
    phone: '+1-555-0101',
    team_code: null,
  },
  {
    full_name: 'Faculty Member',
    email: 'admin@campuscare.edu',
    password: 'Password@123',
    role: 'DEPT_ADMIN',
    department: 'University Maintenance Department',
    phone: '+1-555-0102',
    team_code: null,
  },
  {
    full_name: 'Rohan Kulkarni',
    email: 'tech.elec@campuscare.edu',
    password: 'Password@123',
    role: 'TEAM_MEMBER',
    department: 'Electrical Division',
    phone: '+1-555-0103',
    team_code: 'ELEC',
  },
  {
    full_name: 'Vikram Joshi',
    email: 'tech.plumb@campuscare.edu',
    password: 'Password@123',
    role: 'TEAM_MEMBER',
    department: 'Plumbing & Water Division',
    phone: '+1-555-0105',
    team_code: 'PLUMB',
  },
  {
    full_name: 'Priya Menon',
    email: 'tech.net@campuscare.edu',
    password: 'Password@123',
    role: 'TEAM_MEMBER',
    department: 'IT Infrastructure Division',
    phone: '+1-555-0104',
    team_code: 'NET',
  },
  {
    full_name: 'Arjun Verma',
    email: 'tech.civil@campuscare.edu',
    password: 'Password@123',
    role: 'TEAM_MEMBER',
    department: 'Carpentry & Civil Division',
    phone: '+1-555-0106',
    team_code: 'CIVIL',
  },
  {
    full_name: 'Neha Kapoor',
    email: 'tech.hvac@campuscare.edu',
    password: 'Password@123',
    role: 'TEAM_MEMBER',
    department: 'HVAC & Cooling Division',
    phone: '+1-555-0107',
    team_code: 'HVAC',
  },
  {
    full_name: 'Suresh Babu',
    email: 'tech.sanit@campuscare.edu',
    password: 'Password@123',
    role: 'TEAM_MEMBER',
    department: 'Sanitation & Housekeeping Division',
    phone: '+1-555-0108',
    team_code: 'SANIT',
  },
  {
    full_name: 'Kavita Rao',
    email: 'tech.gen@campuscare.edu',
    password: 'Password@123',
    role: 'TEAM_MEMBER',
    department: 'General Facilities Division',
    phone: '+1-555-0109',
    team_code: 'GEN',
  },
];

async function seedDatabase() {
  const hashedAccounts = await Promise.all(DEMO_ACCOUNTS.map(async (account) => ({
    ...account,
    password_hash: await bcrypt.hash(account.password, 10),
  })));

  withTransaction(() => {
    const insertCategory = db.prepare('INSERT OR IGNORE INTO categories (name, description) VALUES (?, ?)');
    for (const cat of CATEGORIES) {
      insertCategory.run(cat.name, cat.description);
    }

    const insertLocation = db.prepare('INSERT OR IGNORE INTO locations (name, building_code, zone) VALUES (?, ?, ?)');
    for (const loc of LOCATIONS) {
      insertLocation.run(loc.name, loc.building_code, loc.zone);
    }

    const insertTeam = db.prepare('INSERT OR IGNORE INTO teams (name, code, specialty, contact_email) VALUES (?, ?, ?, ?)');
    for (const team of TEAMS) {
      insertTeam.run(team.name, team.code, team.specialty, team.contact_email);
    }

    const teamRows = db.prepare('SELECT id, code FROM teams').all();
    const teamIdByCode = Object.fromEntries(teamRows.map((row) => [row.code, row.id]));

    const insertUser = db.prepare(`INSERT OR IGNORE INTO users
      (full_name, email, password_hash, role, department, phone, team_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)`);
    for (const account of hashedAccounts) {
      const teamId = account.team_code ? teamIdByCode[account.team_code] || null : null;
      insertUser.run(account.full_name, account.email.toLowerCase(), account.password_hash,
        account.role, account.department, account.phone, teamId);
    }
  });

  console.log('Seed completed (idempotent):');
  console.log(`- Categories configured: ${CATEGORIES.length}`);
  console.log(`- Locations configured:  ${LOCATIONS.length}`);
  console.log(`- Teams configured:      ${TEAMS.length}`);
  console.log(`- Demo accounts:         ${DEMO_ACCOUNTS.length}`);
}

if (require.main === module) {
  seedDatabase()
    .then(() => {
      closeDatabase();
    })
    .catch((err) => {
      console.error('Database seed failed:', err.message);
      closeDatabase();
      process.exitCode = 1;
    });
}

module.exports = {
  seedDatabase,
};
