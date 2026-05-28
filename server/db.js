import initSqlJs from 'sql.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'school.db');

let db = null;

function saveDb() {
  if (db) {
    const data = db.export();
    fs.writeFileSync(DB_PATH, Buffer.from(data));
  }
}

setInterval(saveDb, 5000);

export async function initDatabase() {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const buf = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buf);
  } else {
    db = new SQL.Database();
  }

  db.run('PRAGMA foreign_keys = ON');

  db.run(`CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    school_name TEXT DEFAULT 'The Violet Academy',
    school_address TEXT DEFAULT '123 Jinnah Road, Lahore, Pakistan',
    school_phone TEXT DEFAULT '+92-300-1234567',
    school_email TEXT DEFAULT 'info@violetacademy.edu.pk',
    school_logo TEXT DEFAULT '',
    academic_year TEXT DEFAULT '2025-2026',
    grade_a_plus_min INTEGER DEFAULT 90,
    grade_a_min INTEGER DEFAULT 80,
    grade_b_min INTEGER DEFAULT 70,
    grade_c_min INTEGER DEFAULT 60,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS teachers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE,
    phone TEXT,
    cnic TEXT,
    address TEXT,
    gender TEXT,
    subject TEXT,
    qualification TEXT,
    join_date TEXT,
    salary REAL DEFAULT 0,
    photo TEXT DEFAULT '',
    status TEXT DEFAULT 'Active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS classes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    section TEXT DEFAULT 'A',
    teacher_id INTEGER,
    room_number TEXT,
    capacity INTEGER DEFAULT 40,
    academic_year TEXT DEFAULT '2025-2026',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE SET NULL
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    photo TEXT DEFAULT '',
    bform_cnic TEXT,
    date_of_birth TEXT,
    gender TEXT,
    blood_group TEXT,
    religion TEXT,
    phone TEXT,
    email TEXT,
    address TEXT,
    class_id INTEGER,
    roll_number TEXT,
    admission_date TEXT,
    father_name TEXT,
    father_cnic TEXT,
    father_phone TEXT,
    father_occupation TEXT,
    mother_name TEXT,
    mother_cnic TEXT,
    mother_phone TEXT,
    guardian_name TEXT,
    guardian_cnic TEXT,
    guardian_phone TEXT,
    guardian_relation TEXT,
    status TEXT DEFAULT 'Active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE SET NULL
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    class_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    status TEXT NOT NULL,
    remarks TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(student_id, date),
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS grades (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    class_id INTEGER NOT NULL,
    subject TEXT NOT NULL,
    exam_type TEXT NOT NULL,
    marks_obtained REAL NOT NULL,
    total_marks REAL NOT NULL DEFAULT 100,
    grade TEXT,
    remarks TEXT,
    date TEXT,
    month TEXT,
    week_number INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS fee_structure (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    class_id INTEGER,
    fee_type TEXT NOT NULL,
    amount REAL NOT NULL,
    frequency TEXT DEFAULT 'Monthly',
    academic_year TEXT DEFAULT '2025-2026',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS fees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    fee_type TEXT NOT NULL,
    amount REAL NOT NULL,
    due_date TEXT NOT NULL,
    paid_date TEXT,
    status TEXT DEFAULT 'Pending',
    payment_method TEXT,
    receipt_number TEXT,
    month TEXT,
    remarks TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS timetable (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    class_id INTEGER NOT NULL,
    day_of_week TEXT NOT NULL,
    period_number INTEGER NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    subject TEXT NOT NULL,
    teacher_id INTEGER,
    replacement_teacher_id INTEGER,
    room TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(class_id, day_of_week, period_number),
    FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
    FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE SET NULL,
    FOREIGN KEY (replacement_teacher_id) REFERENCES teachers(id) ON DELETE SET NULL
  )`);

  // Seed admin
  const adminCheck = db.exec("SELECT id FROM admins WHERE username = 'admin'");
  if (adminCheck.length === 0 || adminCheck[0].values.length === 0) {
    const hash = bcrypt.hashSync('admin123', 10);
    db.run("INSERT INTO admins (username, password_hash, name) VALUES ('admin', ?, 'Administrator')", [hash]);
    console.log('✓ Admin seeded (admin / admin123)');
  }

  const settingsCheck = db.exec('SELECT id FROM settings LIMIT 1');
  if (settingsCheck.length === 0 || settingsCheck[0].values.length === 0) {
    db.run("INSERT INTO settings (school_name, grade_a_plus_min, grade_a_min, grade_b_min, grade_c_min) VALUES ('The Violet Academy', 90, 80, 70, 60)");
  }

  const tCount = db.exec('SELECT COUNT(*) as count FROM teachers');
  if (tCount[0].values[0][0] === 0) seedDemoData();

  saveDb();
  console.log('✓ Database initialized');
}

function seedDemoData() {
  console.log('⏳ Seeding demo data...');

  const teachers = [
    ['Usman Ahmed Khan', 'usman.khan@school.edu.pk', '0300-1234567', '35201-1234567-1', 'Male', 'Mathematics', 'M.Sc. Mathematics', '2020-08-15', 85000],
    ['Ayesha Siddiqui', 'ayesha.siddiqui@school.edu.pk', '0301-2345678', '35201-2345678-2', 'Female', 'Physics', 'M.Sc. Physics', '2019-06-20', 78000],
    ['Fatima Noor', 'fatima.noor@school.edu.pk', '0302-3456789', '35201-3456789-3', 'Female', 'English', 'M.A. English', '2021-01-10', 72000],
    ['Ali Raza', 'ali.raza@school.edu.pk', '0303-4567890', '35201-4567890-4', 'Male', 'Chemistry', 'M.Sc. Chemistry', '2018-09-01', 80000],
    ['Sana Malik', 'sana.malik@school.edu.pk', '0304-5678901', '35201-5678901-5', 'Female', 'Biology', 'M.Sc. Biology', '2022-03-15', 70000],
    ['Hassan Tariq', 'hassan.tariq@school.edu.pk', '0305-6789012', '35201-6789012-6', 'Male', 'Urdu', 'M.A. Urdu', '2020-11-20', 68000],
    ['Zainab Hussain', 'zainab.hussain@school.edu.pk', '0306-7890123', '35201-7890123-7', 'Female', 'Computer Science', 'M.S. CS', '2021-07-01', 82000],
    ['Bilal Shahid', 'bilal.shahid@school.edu.pk', '0307-8901234', '35201-8901234-8', 'Male', 'Islamiat', 'M.A. Islamic Studies', '2019-04-10', 65000],
  ];
  for (const t of teachers) {
    db.run('INSERT INTO teachers (name,email,phone,cnic,gender,subject,qualification,join_date,salary) VALUES (?,?,?,?,?,?,?,?,?)', t);
  }

  const classes = [
    ['Class 1', 'A', 1, 'Room 101', 35], ['Class 2', 'A', 2, 'Room 102', 38],
    ['Class 3', 'A', 3, 'Room 103', 32], ['Class 4', 'A', 4, 'Room 201', 36],
    ['Class 5', 'A', 5, 'Room 202', 40], ['Class 6', 'A', 6, 'Room 203', 34],
  ];
  for (const c of classes) {
    db.run('INSERT INTO classes (name,section,teacher_id,room_number,capacity) VALUES (?,?,?,?,?)', c);
  }

  const firstNames = ['Ahmad','Fatima','Ali','Ayesha','Hassan','Zainab','Usman','Hira','Bilal','Mariam','Hamza','Sana','Ibrahim','Khadija','Omar','Amina','Saad','Noor','Talha','Rimsha','Faisal','Rabia','Zubair','Iqra','Yousuf','Mahnoor','Arslan','Hafsa','Danish','Alisha'];
  const lastNames = ['Khan','Ahmed','Ali','Hussain','Malik','Siddiqui','Raza','Shah','Iqbal','Tariq','Nawaz','Butt','Qureshi','Chaudhry','Aslam','Javed','Riaz','Mirza','Akbar','Baig','Abbasi','Sheikh','Hashmi','Niazi','Gill','Awan','Bhatti','Rajput','Dar','Zahid'];
  const fatherNames = ['Muhammad','Abdul','Shahid','Khalid','Tariq','Nadeem','Imran','Sajid','Rashid','Arif','Zahid','Waqas','Asim','Saleem','Nasir','Akram','Azam','Farooq','Kamran','Shafiq','Javed','Naveed','Pervaiz','Ghulam','Amir','Sohail','Tahir','Hamid','Mushtaq','Anwar'];

  for (let i = 0; i < 30; i++) {
    const name = `${firstNames[i]} ${lastNames[i]}`;
    const classId = (i % 6) + 1;
    const roll = String((i % 5) + 1).padStart(3, '0');
    const gender = i % 2 === 0 ? 'Male' : 'Female';
    const yr = 2012 + (i % 6);
    const mo = String((i % 12) + 1).padStart(2, '0');
    const dy = String((i % 28) + 1).padStart(2, '0');
    const fName = `${fatherNames[i]} ${lastNames[i]}`;
    const bform = `35201-${String(1000000 + i * 13).padStart(7, '0')}-${i % 2}`;
    const fCnic = `35201-${String(2000000 + i * 17).padStart(7, '0')}-${(i+1) % 2}`;

    db.run(`INSERT INTO students (name,bform_cnic,date_of_birth,gender,blood_group,religion,phone,address,class_id,roll_number,admission_date,
      father_name,father_cnic,father_phone,father_occupation,mother_name,mother_cnic,mother_phone,guardian_name,guardian_cnic,guardian_phone,guardian_relation)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [name, bform, `${yr}-${mo}-${dy}`, gender, ['A+','B+','O+','AB+','A-','B-'][i%6], 'Islam',
        `0300-${String(1000000+i).slice(0,7)}`, `House ${i+1}, Street ${(i%10)+1}, Lahore`,
        classId, roll, '2024-04-01',
        fName, fCnic, `0301-${String(2000000+i).slice(0,7)}`, ['Business','Govt. Service','Private Job','Teacher','Doctor','Engineer'][i%6],
        `Mrs. ${lastNames[i]}`, `35201-${String(3000000+i*11).padStart(7,'0')}-${i%2}`, `0302-${String(3000000+i).slice(0,7)}`,
        fName, fCnic, `0301-${String(2000000+i).slice(0,7)}`, 'Father']);
  }

  // Attendance
  const statuses = ['Present','Present','Present','Present','Absent','Late','Present','Present'];
  const today = new Date();
  for (let d = 0; d < 20; d++) {
    const date = new Date(today); date.setDate(date.getDate() - d);
    if (date.getDay() === 0 || date.getDay() === 6) continue;
    const dateStr = date.toISOString().split('T')[0];
    for (let s = 1; s <= 30; s++) {
      db.run('INSERT OR IGNORE INTO attendance (student_id,class_id,date,status) VALUES (?,?,?,?)',
        [s, ((s-1)%6)+1, dateStr, statuses[Math.floor(Math.random()*statuses.length)]]);
    }
  }

  // Grades with weekly/monthly tests
  const subjects = ['Mathematics','Physics','English','Chemistry','Biology','Urdu','Computer Science','Islamiat'];
  const examTypes = ['Mid-term','Final','Weekly Test','Monthly Test'];
  for (let s = 1; s <= 30; s++) {
    const classId = ((s-1)%6)+1;
    for (const subj of subjects.slice(0,4)) {
      // Mid-term and Final
      for (const exam of ['Mid-term','Final']) {
        const marks = Math.floor(Math.random()*40)+60;
        const grade = marks>=90?'A+':marks>=80?'A':marks>=70?'B':marks>=60?'C':'F';
        db.run('INSERT INTO grades (student_id,class_id,subject,exam_type,marks_obtained,total_marks,grade,date,month) VALUES (?,?,?,?,?,?,?,?,?)',
          [s, classId, subj, exam, marks, 100, grade, '2025-04-15', '2025-04']);
      }
      // Weekly tests (4 weeks)
      for (let w = 1; w <= 4; w++) {
        const marks = Math.floor(Math.random()*30)+20;
        const grade = marks>=45?'A+':marks>=40?'A':marks>=35?'B':marks>=25?'C':'F';
        db.run('INSERT INTO grades (student_id,class_id,subject,exam_type,marks_obtained,total_marks,grade,date,month,week_number) VALUES (?,?,?,?,?,?,?,?,?,?)',
          [s, classId, subj, 'Weekly Test', marks, 50, grade, `2025-05-${String(w*7).padStart(2,'0')}`, '2025-05', w]);
      }
      // Monthly test
      const mMarks = Math.floor(Math.random()*30)+45;
      const mGrade = mMarks>=90?'A+':mMarks>=80?'A':mMarks>=70?'B':mMarks>=60?'C':'F';
      db.run('INSERT INTO grades (student_id,class_id,subject,exam_type,marks_obtained,total_marks,grade,date,month) VALUES (?,?,?,?,?,?,?,?,?)',
        [s, classId, subj, 'Monthly Test', mMarks, 100, mGrade, '2025-05-25', '2025-05']);
    }
  }

  // Fee structure in PKR
  for (let c = 1; c <= 6; c++) {
    db.run('INSERT INTO fee_structure (class_id,fee_type,amount,frequency) VALUES (?,?,?,?)', [c, 'Tuition Fee', 5000+c*1000, 'Monthly']);
    db.run('INSERT INTO fee_structure (class_id,fee_type,amount,frequency) VALUES (?,?,?,?)', [c, 'Lab Fee', 2000, 'Quarterly']);
    db.run('INSERT INTO fee_structure (class_id,fee_type,amount,frequency) VALUES (?,?,?,?)', [c, 'Library Fee', 500, 'Yearly']);
    db.run('INSERT INTO fee_structure (class_id,fee_type,amount,frequency) VALUES (?,?,?,?)', [c, 'Exam Fee', 3000, 'Yearly']);
  }

  // Fees in PKR
  for (let s = 1; s <= 30; s++) {
    for (const m of ['2025-01','2025-02','2025-03','2025-04','2025-05']) {
      const status = m <= '2025-03' ? 'Paid' : (s%4===0 ? 'Overdue' : s%3===0 ? 'Pending' : 'Paid');
      const paidDate = status==='Paid' ? `${m}-10` : null;
      const method = status==='Paid' ? ['Cash','Online','Bank Transfer'][s%3] : null;
      const receipt = status==='Paid' ? `VAS-${m.replace('-','')}-${String(s).padStart(3,'0')}` : null;
      db.run('INSERT INTO fees (student_id,fee_type,amount,due_date,paid_date,status,payment_method,receipt_number,month) VALUES (?,?,?,?,?,?,?,?,?)',
        [s, 'Tuition Fee', 6000+((s-1)%6)*1000, `${m}-05`, paidDate, status, method, receipt, m]);
    }
  }

  // Timetable with conflict-free teacher assignments
  const days = ['Monday','Tuesday','Wednesday','Thursday','Friday'];
  const periods = [
    {num:1,start:'08:00',end:'08:40'},{num:2,start:'08:45',end:'09:25'},{num:3,start:'09:30',end:'10:10'},
    {num:4,start:'10:25',end:'11:05'},{num:5,start:'11:10',end:'11:50'},{num:6,start:'12:30',end:'13:10'},
    {num:7,start:'13:15',end:'13:55'},{num:8,start:'14:00',end:'14:40'},
  ];

  // Track teacher assignments to prevent conflicts
  const teacherBusy = {};
  for (let c = 1; c <= 6; c++) {
    for (const day of days) {
      for (const p of periods) {
        const si = (c + p.num + days.indexOf(day)) % subjects.length;
        let ti = (si % 8) + 1;
        const busyKey = `${day}-${p.num}`;
        if (!teacherBusy[busyKey]) teacherBusy[busyKey] = new Set();
        let attempts = 0;
        while (teacherBusy[busyKey].has(ti) && attempts < 8) {
          ti = (ti % 8) + 1; attempts++;
        }
        teacherBusy[busyKey].add(ti);
        db.run('INSERT OR IGNORE INTO timetable (class_id,day_of_week,period_number,start_time,end_time,subject,teacher_id) VALUES (?,?,?,?,?,?,?)',
          [c, day, p.num, p.start, p.end, subjects[si], ti]);
      }
    }
  }

  console.log('✓ Demo data seeded (Pakistani context with PKR fees, weekly/monthly tests)');
}

export function getDb() { return db; }

export function dbAll(sql, params = []) {
  const result = db.exec(sql, params);
  if (result.length === 0) return [];
  const cols = result[0].columns;
  return result[0].values.map(row => {
    const obj = {};
    cols.forEach((col, i) => { obj[col] = row[i]; });
    return obj;
  });
}

export function dbGet(sql, params = []) {
  const rows = dbAll(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

export function dbRun(sql, params = []) {
  db.run(sql, params);
  const lastId = db.exec('SELECT last_insert_rowid() as id');
  const changes = db.exec('SELECT changes() as c');
  return {
    lastInsertRowid: lastId[0]?.values[0]?.[0] || 0,
    changes: changes[0]?.values[0]?.[0] || 0
  };
}

export function dbSave() { saveDb(); }

export default { dbAll, dbGet, dbRun, dbSave };
