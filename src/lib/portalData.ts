export type StudentStatus = 'Active' | 'Completed' | 'Suspended' | 'Dropped';
export type FeeType = 'Monthly Tuition' | 'Admission Fee' | 'Examination Fee' | 'Course Material';
export type PaymentStatus = 'Paid' | 'Partial' | 'Pending';
export type DiplomaStatus = 'Exams Pending' | 'Diploma Received';

export interface StudentRecord {
  id: string;
  fullName: string;
  fatherName: string;
  cnic: string;
  dob: string;
  gender: 'Male' | 'Female' | 'Other';
  contact: string;
  whatsapp: string;
  address: string;
  course: string;
  batch: string;
  admissionDate: string;
  admissionFee: number;
  monthlyFee: number;
  status: StudentStatus;
  notes: string;
}

export interface FeePayment {
  id: string;
  studentId: string;
  studentName: string;
  month: string;
  year: number;
  feeType: FeeType;
  amountDue: number;
  amountPaid: number;
  remainingBalance: number;
  status: PaymentStatus;
  paymentDate: string;
  paymentMethod: string;
  referenceNo: string;
  collectedBy: string;
  remarks?: string;
}

export interface InstituteSettings {
  name: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  currency: string;
  studentIdPrefix: string;
  receiptNote: string;
}

export interface DiplomaRecord {
  id: string;
  name: string;
  fatherName: string;
  rollNumber: string;
  courseName: string;
  status: DiplomaStatus;
  contactNumber: string;
  date: string;
  remarks: string;
  createdAt: number;
  updatedAt: number;
}

export const PORTAL_STORAGE_KEYS = {
  STUDENTS: 'apex_standalone_students',
  PAYMENTS: 'apex_standalone_payments',
  SETTINGS: 'apex_standalone_settings',
  DIPLOMAS: 'akit_standalone_records_v2',
} as const;

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

export const PORTAL_COURSES = [
  '3 Months Certificate Program',
  '6 Months Diploma Program',
  'Graphics Designing',
  'Video Edition',
  '1 Year Diploma Program',
] as const;

export const DIPLOMA_COURSES = [
  'DIT (Diploma in Information Technology)',
  'CIT (Certificate in Information Technology)',
  'Full-Stack Web Development',
  'Graphic Design & UI/UX',
  'Mobile App Development (Flutter)',
  'Python Programming & AI Basics',
  'Office Automation & Management',
  'Cyber Security Essentials',
] as const;

export const BATCHES = [
  '09:00 AM - 10:00 AM',
  '10:00 AM - 11:00 AM',
  '11:00 AM - 12:00 PM',
  '12:00 PM - 01:00 PM',
  '01:00 PM - 02:00 PM',
  '02:00 PM - 03:00 PM',
  '03:00 PM - 04:00 PM',
  '04:00 PM - 05:00 PM',
] as const;

export const DEFAULT_SETTINGS: InstituteSettings = {
  name: 'Azad Kashmir School of IT',
  tagline: 'Empowering Future Tech Leaders & Software Professionals in AJK',
  phone: '+92 5822 920123',
  whatsapp: '+923008123456',
  email: 'admissions@aksit.edu.pk',
  address: 'School Wali Gali, Near GOVT. Boys High School, Lower Muhalla, Hattian Bala, AJK',
  currency: 'Rs.',
  studentIdPrefix: 'AKIT',
  receiptNote: 'Fees once deposited are strictly non-refundable and non-transferable.',
};

export const INITIAL_STUDENTS: StudentRecord[] = [
  {
    id: 'AKIT-2026-0001',
    fullName: 'Hamza Tariq',
    fatherName: 'Tariq Mehmood',
    cnic: '82101-1234567-1',
    dob: '2004-03-15',
    gender: 'Male',
    contact: '+92 300 8123456',
    whatsapp: '+923008123456',
    address: 'House # 42, Sector G-9/2, Islamabad',
    course: '1 Year Diploma Program',
    batch: '09:00 AM - 10:00 AM',
    admissionDate: '2026-01-10',
    admissionFee: 5000,
    monthlyFee: 8000,
    status: 'Active',
    notes: 'Enrolled in 1 Year Diploma Program.',
  },
  {
    id: 'AKIT-2026-0002',
    fullName: 'Ayesha Khan',
    fatherName: 'Muhammad Arshad Khan',
    cnic: '82101-2345678-2',
    dob: '2003-08-22',
    gender: 'Female',
    contact: '+92 321 9543210',
    whatsapp: '+923219543210',
    address: 'Apartment 3B, Falcon Heights, Rawalpindi',
    course: 'Graphics Designing',
    batch: '10:00 AM - 11:00 AM',
    admissionDate: '2026-01-15',
    admissionFee: 4000,
    monthlyFee: 6500,
    status: 'Active',
    notes: 'Adobe Illustrator, Photoshop & Brand Identity.',
  },
  {
    id: 'AKIT-2026-0003',
    fullName: 'Zain Ul Abideen',
    fatherName: 'Ghulam Mustafa',
    cnic: '82101-3456789-3',
    dob: '2002-11-05',
    gender: 'Male',
    contact: '+92 333 4455667',
    whatsapp: '+923334455667',
    address: 'Street 14, Cavalry Ground, Lahore Cantt',
    course: '6 Months Diploma Program',
    batch: '11:00 AM - 12:00 PM',
    admissionDate: '2026-02-01',
    admissionFee: 5000,
    monthlyFee: 9000,
    status: 'Active',
    notes: '6 Months Diploma Track. Admitted February 2026.',
  },
  {
    id: 'AKIT-2026-0004',
    fullName: 'Fatima Zahra',
    fatherName: 'Syed Qasim Ali',
    cnic: '82101-4567890-4',
    dob: '2005-01-19',
    gender: 'Female',
    contact: '+92 312 7788990',
    whatsapp: '+923127788990',
    address: 'Plot 88, Model Town Extension, Lahore',
    course: 'Graphics Designing',
    batch: '02:00 PM - 03:00 PM',
    admissionDate: '2026-02-15',
    admissionFee: 4000,
    monthlyFee: 7500,
    status: 'Active',
    notes: 'Vector & UI graphics focus. Admitted February 2026.',
  },
  {
    id: 'AKIT-2026-0005',
    fullName: 'Bilal Ahmed',
    fatherName: 'Bashir Ahmed',
    cnic: '82101-5678901-5',
    dob: '2001-05-30',
    gender: 'Male',
    contact: '+92 345 1122334',
    whatsapp: '+923451122334',
    address: 'Flat 12, Gulshan-e-Iqbal Block 6, Karachi',
    course: 'Video Edition',
    batch: '03:00 PM - 04:00 PM',
    admissionDate: '2026-03-01',
    admissionFee: 3500,
    monthlyFee: 6000,
    status: 'Active',
    notes: 'Premiere Pro and After Effects video edition. Admitted March 2026.',
  },
];

export const INITIAL_PAYMENTS: FeePayment[] = [
  {
    id: 'RCP-2026-0001',
    studentId: 'AKIT-2026-0001',
    studentName: 'Hamza Tariq',
    month: 'October',
    year: 2026,
    feeType: 'Monthly Tuition',
    amountDue: 8000,
    amountPaid: 8000,
    remainingBalance: 0,
    status: 'Paid',
    paymentDate: '2026-10-04',
    paymentMethod: 'Cash',
    referenceNo: 'CSH-101',
    collectedBy: 'Admin Office',
  },
  {
    id: 'RCP-2026-0002',
    studentId: 'AKIT-2026-0002',
    studentName: 'Ayesha Khan',
    month: 'October',
    year: 2026,
    feeType: 'Monthly Tuition',
    amountDue: 6500,
    amountPaid: 4000,
    remainingBalance: 2500,
    status: 'Partial',
    paymentDate: '2026-10-08',
    paymentMethod: 'Online Wallet (JazzCash/EasyPaisa/UPI)',
    referenceNo: 'JC-12998',
    collectedBy: 'Admin Office',
  },
  {
    id: 'RCP-2026-0003',
    studentId: 'AKIT-2026-0003',
    studentName: 'Zain Ul Abideen',
    month: 'October',
    year: 2026,
    feeType: 'Monthly Tuition',
    amountDue: 9000,
    amountPaid: 9000,
    remainingBalance: 0,
    status: 'Paid',
    paymentDate: '2026-10-02',
    paymentMethod: 'Bank Transfer',
    referenceNo: 'HBL-99120',
    collectedBy: 'Admin Office',
  },
  {
    id: 'RCP-2026-0004',
    studentId: 'AKIT-2026-0004',
    studentName: 'Fatima Zahra',
    month: 'October',
    year: 2026,
    feeType: 'Monthly Tuition',
    amountDue: 7500,
    amountPaid: 7500,
    remainingBalance: 0,
    status: 'Paid',
    paymentDate: '2026-10-05',
    paymentMethod: 'Cash',
    referenceNo: 'CSH-882',
    collectedBy: 'Admin Office',
  },
];

export const INITIAL_DIPLOMAS: DiplomaRecord[] = [
  {
    id: 'akit-rec-001',
    name: 'Muhammad Bilal Khan',
    fatherName: 'Tariq Mehmood Khan',
    rollNumber: 'AKIT-2024-DIT-101',
    courseName: 'DIT (Diploma in Information Technology)',
    status: 'Exams Pending',
    contactNumber: '+92 301 5821044',
    date: '2024-11-15',
    remarks: 'Upcoming Final Semester Theory & Practical Exam (Session Autumn 2024)',
    createdAt: 1730000000000,
    updatedAt: 1730000000000,
  },
  {
    id: 'akit-rec-002',
    name: 'Ayesha Siddiqua',
    fatherName: 'Abdul Rehman Abbasi',
    rollNumber: 'AKIT-2024-CIT-102',
    courseName: 'CIT (Certificate in Information Technology)',
    status: 'Diploma Received',
    contactNumber: '+92 312 9043211',
    date: '2024-09-20',
    remarks: 'Diploma Issued with Grade A+ (Certificate Dispatch No: AK-DIP-894)',
    createdAt: 1729000000000,
    updatedAt: 1729000000000,
  },
  {
    id: 'akit-rec-003',
    name: 'Hamza Farooq',
    fatherName: 'Muhammad Farooq Dar',
    rollNumber: 'AKIT-2024-WEB-103',
    courseName: 'Full-Stack Web Development',
    status: 'Exams Pending',
    contactNumber: '+92 344 7654320',
    date: '2024-12-05',
    remarks: 'Final Capstone Project Defense & Viva Voce scheduled for Dec 2024',
    createdAt: 1728000000000,
    updatedAt: 1728000000000,
  },
  {
    id: 'akit-rec-004',
    name: 'Zainab Fatima',
    fatherName: 'Syed Zaheer Shah',
    rollNumber: 'AKIT-2024-GD-104',
    courseName: 'Graphic Design & UI/UX',
    status: 'Diploma Received',
    contactNumber: '+92 333 8129900',
    date: '2024-08-10',
    remarks: 'Diploma Issued (Honors: Best Student Portfolio 2024)',
    createdAt: 1727000000000,
    updatedAt: 1727000000000,
  },
  {
    id: 'akit-rec-005',
    name: 'Usman Ali Mughal',
    fatherName: 'Bashir Ahmed Mughal',
    rollNumber: 'AKIT-2024-DIT-105',
    courseName: 'DIT (Diploma in Information Technology)',
    status: 'Exams Pending',
    contactNumber: '+92 321 4455667',
    date: '2024-11-20',
    remarks: 'Clearance completed; admit card issued for Board Examination',
    createdAt: 1726000000000,
    updatedAt: 1726000000000,
  },
  {
    id: 'akit-rec-006',
    name: 'Sana Qayyum',
    fatherName: 'Abdul Qayyum Rathore',
    rollNumber: 'AKIT-2024-CIT-106',
    courseName: 'CIT (Certificate in Information Technology)',
    status: 'Diploma Received',
    contactNumber: '+92 300 9876543',
    date: '2024-07-28',
    remarks: 'Verified & Registered with Technical Board (Roll Ref: TB-AK-4412)',
    createdAt: 1725000000000,
    updatedAt: 1725000000000,
  },
  {
    id: 'akit-rec-007',
    name: 'Daniyal Ahmed Chughtai',
    fatherName: 'Naseer Ahmed Chughtai',
    rollNumber: 'AKIT-2024-MOB-107',
    courseName: 'Mobile App Development (Flutter)',
    status: 'Exams Pending',
    contactNumber: '+92 345 1122334',
    date: '2024-11-28',
    remarks: 'Flutter App deployment pending evaluation in Lab 2',
    createdAt: 1724000000000,
    updatedAt: 1724000000000,
  },
  {
    id: 'akit-rec-008',
    name: 'Iqra Mumtaz',
    fatherName: 'Mumtaz Hussain Kazmi',
    rollNumber: 'AKIT-2024-WEB-108',
    courseName: 'Full-Stack Web Development',
    status: 'Diploma Received',
    contactNumber: '+92 313 5566778',
    date: '2024-09-05',
    remarks: 'Diploma & Transcript Issued. Employed as Junior Frontend Engineer',
    createdAt: 1723000000000,
    updatedAt: 1723000000000,
  },
];

export function parseYearMonth(dateStr: string): { year: number; monthIndex: number } {
  if (!dateStr) return { year: 1970, monthIndex: 0 };
  const parts = dateStr.split('-');
  return {
    year: parseInt(parts[0], 10) || 1970,
    monthIndex: Math.max(0, Math.min(11, (parseInt(parts[1], 10) || 1) - 1)),
  };
}

export function isMonthPriorToAdmission(
  admissionDateStr: string,
  checkYear: number,
  checkMonthIndex: number
): boolean {
  if (!admissionDateStr) return false;
  const { year: admYear, monthIndex: admMonthIndex } = parseYearMonth(admissionDateStr);
  if (checkYear < admYear) return true;
  if (checkYear === admYear && checkMonthIndex < admMonthIndex) return true;
  return false;
}

export function getNextStudentId(
  students: StudentRecord[],
  prefix: string,
  year: number
): string {
  const safePrefix = (prefix || 'AKIT').toUpperCase();
  const escaped = safePrefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`^${escaped}-${year}-(\\d+)$`);
  let maxSeq = 0;
  students.forEach((s) => {
    const m = s.id.match(pattern);
    if (m) {
      const seq = parseInt(m[1], 10);
      if (seq > maxSeq) maxSeq = seq;
    }
  });
  return `${safePrefix}-${year}-${String(maxSeq + 1).padStart(4, '0')}`;
}

export function getNextReceiptNumber(payments: FeePayment[], year: number): string {
  const pattern = new RegExp(`^RCP-${year}-(\\d{4,})$`);
  let maxSeq = 0;
  payments.forEach((p) => {
    const m = p.id.match(pattern);
    if (m) {
      const seq = parseInt(m[1], 10);
      if (seq > maxSeq) maxSeq = seq;
    }
  });
  return `RCP-${year}-${String(maxSeq + 1).padStart(4, '0')}`;
}

export function safeJsonLoad<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function safeJsonSave(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function sanitizePhoneForWhatsApp(phone: string): string {
  return (phone || '').replace(/[^0-9]/g, '');
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function escapeCsvCell(val: unknown): string {
  if (val === undefined || val === null) return '""';
  return `"${String(val).replace(/"/g, '""')}"`;
}

export function parseExtractedDiplomaText(
  text: string,
  sourceHint: string
): Omit<DiplomaRecord, 'id' | 'createdAt' | 'updatedAt'> {
  const nameMatch = text.match(/(?:Student\s*Name|Name|Candidate)[:\s]+([^\n\r,]+)/i);
  const fatherMatch = text.match(/(?:Father\s*Name|Father|S\/O|D\/O)[:\s]+([^\n\r,]+)/i);
  const rollMatch = text.match(/(?:Roll\s*No|Reg\s*No|Roll)[:\s]+([^\n\r,]+)/i);
  const courseMatch = text.match(/(?:Course|Program)[:\s]+([^\n\r,]+)/i);
  const phoneMatch = text.match(/(?:\+92|03)[0-9-\s]{9,15}/);
  const dateMatch = text.match(/\b(20\d{2}[-/]\d{1,2}[-/]\d{1,2})\b/);
  const normalizedDate = dateMatch
    ? dateMatch[1].replace(/\//g, '-')
    : new Date().toISOString().split('T')[0];

  return {
    name: nameMatch ? nameMatch[1].trim() : 'Extracted Candidate',
    fatherName: fatherMatch ? fatherMatch[1].trim() : 'Guardian Name',
    rollNumber: rollMatch
      ? rollMatch[1].trim()
      : `AKIT-${new Date().getFullYear()}-DIT-${Math.floor(100 + Math.random() * 900)}`,
    courseName: courseMatch ? courseMatch[1].trim() : 'DIT (Diploma in Information Technology)',
    status:
      text.toLowerCase().includes('diploma') || text.toLowerCase().includes('issued')
        ? 'Diploma Received'
        : 'Exams Pending',
    contactNumber: phoneMatch ? phoneMatch[0].trim() : '+92 300 1234567',
    date: normalizedDate,
    remarks: `Extracted from ${sourceHint}`,
  };
}
