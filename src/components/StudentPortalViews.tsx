import { useState } from 'react';
import {
  Eye,
  FileSpreadsheet,
  Pencil,
  Plus,
  Printer,
  Search,
  Trash2,
} from 'lucide-react';
import {
  BATCHES,
  MONTHS,
  PORTAL_COURSES,
  downloadTextFile,
  escapeCsvCell,
  getNextStudentId,
  isMonthPriorToAdmission,
  sanitizePhoneForWhatsApp,
  type FeePayment,
  type InstituteSettings,
  type StudentRecord,
  type StudentStatus,
} from '../lib/portalData';

interface DashboardViewProps {
  students: StudentRecord[];
  payments: FeePayment[];
  settings: InstituteSettings;
  selectedYear: number;
  currentMonth: string;
  onGoToFees: () => void;
  onGoToAdmissions: () => void;
  onPrintReceipt: (payment: FeePayment) => void;
  onDeletePayment: (payment: FeePayment) => void;
}

export function DashboardView({
  students,
  payments,
  settings,
  selectedYear,
  currentMonth,
  onGoToFees,
  onGoToAdmissions,
  onPrintReceipt,
  onDeletePayment,
}: DashboardViewProps) {
  const activeStudents = students.filter((s) => s.status === 'Active');
  const currMonthPayments = payments.filter(
    (p) => p.month === currentMonth && p.year === selectedYear
  );
  const totalCollected = currMonthPayments.reduce((acc, p) => acc + (p.amountPaid || 0), 0);

  const currMonthIdx = MONTHS.indexOf(currentMonth as (typeof MONTHS)[number]);
  let pendingTotal = 0;
  let pendingStudentsCount = 0;
  activeStudents.forEach((s) => {
    if (isMonthPriorToAdmission(s.admissionDate, selectedYear, currMonthIdx)) return;
    const pmt = currMonthPayments.find(
      (p) => p.studentId === s.id && p.feeType === 'Monthly Tuition'
    );
    if (!pmt) {
      pendingTotal += s.monthlyFee || 0;
      pendingStudentsCount++;
    } else if (pmt.status === 'Partial') {
      pendingTotal += pmt.remainingBalance || 0;
      pendingStudentsCount++;
    }
  });

  const recentPayments = payments.slice().reverse().slice(0, 6);
  const courseCounts: Record<string, number> = {};
  students.forEach((s) => {
    courseCounts[s.course] = (courseCounts[s.course] || 0) + 1;
  });
  const sortedCourses = Object.entries(courseCounts).sort((a, b) => b[1] - a[1]);

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-[1400px] mx-auto w-full">
      <div>
        <h2 className="text-xl font-bold text-neutral-900 dark:text-white tracking-tight">Dashboard</h2>
        <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
          Overview for {currentMonth} {selectedYear} · {settings.name}
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg p-5">
          <div className="text-xs font-medium text-neutral-600 dark:text-neutral-400">Active Students</div>
          <div className="text-2xl font-bold text-neutral-900 dark:text-white mt-1.5 tabular-nums">
            {activeStudents.length}
          </div>
          <p className="text-[11px] text-neutral-500 dark:text-neutral-500 mt-1">Currently enrolled &amp; attending</p>
        </div>

        <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg p-5">
          <div className="text-xs font-medium text-neutral-600 dark:text-neutral-400">Collected (This Month)</div>
          <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1.5 tabular-nums">
            {settings.currency} {totalCollected.toLocaleString()}
          </div>
          <p className="text-[11px] text-neutral-500 dark:text-neutral-500 mt-1">
            {currentMonth} {selectedYear} tuition &amp; admission
          </p>
        </div>

        <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg p-5">
          <div className="text-xs font-medium text-neutral-600 dark:text-neutral-400">Pending Dues (This Month)</div>
          <div className="text-2xl font-bold text-amber-700 dark:text-amber-400 mt-1.5 tabular-nums">
            {settings.currency} {pendingTotal.toLocaleString()}
          </div>
          <p className="text-[11px] text-neutral-500 dark:text-neutral-500 mt-1">
            {pendingStudentsCount} active student(s) with dues
          </p>
        </div>

        <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg p-5">
          <div className="text-xs font-medium text-neutral-600 dark:text-neutral-400">Total Admissions</div>
          <div className="text-2xl font-bold text-neutral-900 dark:text-white mt-1.5 tabular-nums">
            {students.length}
          </div>
          <p className="text-[11px] text-neutral-500 dark:text-neutral-500 mt-1">All registered student records</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white">Recent Fee Collections</h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-400">Latest recorded payments</p>
            </div>
            <button
              type="button"
              onClick={onGoToFees}
              className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white underline underline-offset-4 cursor-pointer"
            >
              View Full Ledger
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-100 dark:bg-black text-neutral-600 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800 font-semibold">
                <tr>
                  <th className="py-2.5 px-4">Receipt #</th>
                  <th className="py-2.5 px-3">Student</th>
                  <th className="py-2.5 px-3">Month</th>
                  <th className="py-2.5 px-3">Amount</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {recentPayments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-neutral-500 dark:text-neutral-500">
                      No payment records yet.
                    </td>
                  </tr>
                ) : (
                  recentPayments.map((p) => (
                    <tr key={p.id} className="hover:bg-neutral-100 dark:hover:bg-neutral-900/60">
                      <td className="py-2.5 px-4 font-serial font-bold text-neutral-900 dark:text-white whitespace-nowrap">
                        {p.id}
                      </td>
                      <td className="py-2.5 px-3 text-neutral-800 dark:text-neutral-200 font-medium">
                        {p.studentName}
                      </td>
                      <td className="py-2.5 px-3 text-neutral-600 dark:text-neutral-400 whitespace-nowrap">
                        {p.month} {p.year}
                      </td>
                      <td className="py-2.5 px-3 font-bold text-neutral-900 dark:text-white tabular-nums whitespace-nowrap">
                        {settings.currency} {(p.amountPaid || 0).toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span
                          className={`font-semibold ${
                            p.status === 'Paid'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : p.status === 'Partial'
                                ? 'text-amber-700 dark:text-amber-400'
                                : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-right whitespace-nowrap space-x-1">
                        <button
                          type="button"
                          onClick={() => onPrintReceipt(p)}
                          className="px-2 py-1 rounded border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-200 dark:hover:bg-neutral-800 cursor-pointer"
                        >
                          Receipt
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeletePayment(p)}
                          title="Delete payment"
                          className="p-1.5 rounded text-neutral-600 dark:text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-neutral-200 dark:hover:bg-neutral-800 align-middle cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-neutral-900 dark:text-white">Enrollment by Course</h3>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-4">Active course distribution</p>
            <div className="space-y-3.5">
              {sortedCourses.length === 0 ? (
                <p className="text-xs text-neutral-500 dark:text-neutral-500">No students enrolled yet.</p>
              ) : (
                sortedCourses.map(([courseName, count]) => {
                  const pct = Math.round((count / students.length) * 100);
                  return (
                    <div key={courseName}>
                      <div className="flex justify-between text-xs mb-1.5 gap-2">
                        <span className="text-neutral-800 dark:text-neutral-200 font-medium truncate">{courseName}</span>
                        <span className="text-neutral-600 dark:text-neutral-400 tabular-nums shrink-0">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-neutral-900 dark:bg-white rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onGoToAdmissions}
            className="mt-6 h-9 w-full rounded-md bg-neutral-900 text-white dark:bg-white dark:text-black text-xs font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors cursor-pointer"
          >
            + New Student Admission
          </button>
        </div>
      </div>
    </div>
  );
}

interface AdmissionsViewProps {
  students: StudentRecord[];
  settings: InstituteSettings;
  selectedYear: number;
  onAddStudent: (student: StudentRecord, autoPayAdmissionFee: boolean) => void;
}

export function AdmissionsView({
  students,
  settings,
  selectedYear,
  onAddStudent,
}: AdmissionsViewProps) {
  const today = new Date().toISOString().split('T')[0];
  const nextId = getNextStudentId(students, settings.studentIdPrefix, selectedYear);

  const [fullName, setFullName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [cnic, setCnic] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState<StudentRecord['gender']>('Male');
  const [contact, setContact] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [address, setAddress] = useState('');
  const [course, setCourse] = useState<string>(PORTAL_COURSES[0]);
  const [batch, setBatch] = useState<string>(BATCHES[0]);
  const [admissionDate, setAdmissionDate] = useState(today);
  const [status, setStatus] = useState<StudentStatus>('Active');
  const [admissionFee, setAdmissionFee] = useState('5000');
  const [monthlyFee, setMonthlyFee] = useState('8000');
  const [notes, setNotes] = useState('');
  const [autoPay, setAutoPay] = useState(true);

  const resetForm = () => {
    setFullName('');
    setFatherName('');
    setCnic('');
    setDob('');
    setGender('Male');
    setContact('');
    setWhatsapp('');
    setAddress('');
    setCourse(PORTAL_COURSES[0]);
    setBatch(BATCHES[0]);
    setAdmissionDate(today);
    setStatus('Active');
    setAdmissionFee('5000');
    setMonthlyFee('8000');
    setNotes('');
    setAutoPay(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newStudent: StudentRecord = {
      id: nextId,
      fullName: fullName.trim(),
      fatherName: fatherName.trim(),
      cnic: cnic.trim(),
      dob,
      gender,
      contact: contact.trim(),
      whatsapp: whatsapp.trim(),
      address: address.trim(),
      course,
      batch,
      admissionDate,
      admissionFee: parseFloat(admissionFee) || 0,
      monthlyFee: parseFloat(monthlyFee) || 0,
      status,
      notes: notes.trim(),
    };
    onAddStudent(newStudent, autoPay);
    resetForm();
  };

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto w-full">
      <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg p-6">
        <div className="border-b border-neutral-200 dark:border-neutral-800 pb-4 mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-neutral-900 dark:text-white">Student Admission Registration</h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
              Fill in student credentials, batch assignment, and fee structure
            </p>
          </div>
          <div className="text-xs text-neutral-600 dark:text-neutral-400">
            Next ID: <span className="font-serial font-bold text-neutral-900 dark:text-white">{nextId}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 text-xs">
          <div>
            <h3 className="text-xs font-bold text-neutral-800 dark:text-neutral-200 mb-3">
              1. Personal &amp; Contact Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1">Student Full Name *</label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Hamza Tariq"
                  className="h-10 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-600 focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1">Father / Guardian Name *</label>
                <input
                  required
                  value={fatherName}
                  onChange={(e) => setFatherName(e.target.value)}
                  placeholder="e.g. Tariq Mehmood"
                  className="h-10 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-600 focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1">CNIC / B-Form Number *</label>
                <input
                  required
                  value={cnic}
                  onChange={(e) => setCnic(e.target.value)}
                  placeholder="82101-1234567-1"
                  className="h-10 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-sm text-neutral-900 dark:text-white font-serial placeholder:text-neutral-400 dark:placeholder:text-neutral-600 focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="h-10 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-sm text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1">Gender *</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as StudentRecord['gender'])}
                  className="h-10 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-sm text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1">Contact / Mobile Number *</label>
                <input
                  required
                  type="tel"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="+92 300 1234567"
                  className="h-10 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-600 focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1">WhatsApp Number *</label>
                <input
                  required
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="+923001234567"
                  className="h-10 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-600 focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1">Residential Address *</label>
                <input
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street address, muhalla, city"
                  className="h-10 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-600 focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          <hr className="border-neutral-200 dark:border-neutral-800" />

          <div>
            <h3 className="text-xs font-bold text-neutral-800 dark:text-neutral-200 mb-3">
              2. Course &amp; Batch Assignment
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1">Course Enrolled *</label>
                <select
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  className="h-10 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-sm text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                >
                  {PORTAL_COURSES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1">Batch Timing *</label>
                <select
                  value={batch}
                  onChange={(e) => setBatch(e.target.value)}
                  className="h-10 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-sm text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                >
                  {BATCHES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1">
                  Admission Date * (Monthly dues start strictly from this month)
                </label>
                <input
                  type="date"
                  required
                  value={admissionDate}
                  onChange={(e) => setAdmissionDate(e.target.value)}
                  className="h-10 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-sm text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as StudentStatus)}
                  className="h-10 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-sm text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                >
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                  <option value="Suspended">Suspended</option>
                  <option value="Dropped">Dropped</option>
                </select>
              </div>
            </div>
          </div>

          <hr className="border-neutral-200 dark:border-neutral-800" />

          <div>
            <h3 className="text-xs font-bold text-neutral-800 dark:text-neutral-200 mb-3">3. Fee Structure Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1">
                  One-Time Admission Fee ({settings.currency}) *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  step={100}
                  value={admissionFee}
                  onChange={(e) => setAdmissionFee(e.target.value)}
                  className="h-10 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-sm text-neutral-900 dark:text-white tabular-nums focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1">
                  Monthly Tuition Fee ({settings.currency}) *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  step={100}
                  value={monthlyFee}
                  onChange={(e) => setMonthlyFee(e.target.value)}
                  className="h-10 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-sm text-neutral-900 dark:text-white tabular-nums focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1">Notes (Optional)</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black p-3 text-sm text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                />
              </div>
              <label className="sm:col-span-2 flex items-center gap-2.5 px-3.5 py-3 rounded-md border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-black text-neutral-700 dark:text-neutral-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoPay}
                  onChange={(e) => setAutoPay(e.target.checked)}
                  className="w-4 h-4 accent-neutral-900 dark:accent-white"
                />
                Automatically mark admission fee as paid and generate a payment receipt
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-neutral-200 dark:border-neutral-800">
            <button
              type="button"
              onClick={resetForm}
              className="h-10 px-4 rounded-md border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
            >
              Reset Form
            </button>
            <button
              type="submit"
              className="h-10 px-5 rounded-md bg-neutral-900 text-white dark:bg-white dark:text-black font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200 cursor-pointer"
            >
              Save Student Admission
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface DirectoryViewProps {
  students: StudentRecord[];
  currency: string;
  onViewStudent: (student: StudentRecord) => void;
  onEditStudent: (student: StudentRecord) => void;
  onPrintAdmission: (student: StudentRecord) => void;
  onDeleteStudent: (student: StudentRecord) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'danger') => void;
}

export function DirectoryView({
  students,
  currency,
  onViewStudent,
  onEditStudent,
  onPrintAdmission,
  onDeleteStudent,
  onNotify,
}: DirectoryViewProps) {
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filtered = students.filter((s) => {
    const q = search.trim().toLowerCase();
    const matchQuery =
      !q ||
      s.fullName.toLowerCase().includes(q) ||
      s.id.toLowerCase().includes(q) ||
      s.fatherName.toLowerCase().includes(q) ||
      (s.cnic && s.cnic.toLowerCase().includes(q)) ||
      (s.dob && s.dob.toLowerCase().includes(q)) ||
      s.contact.toLowerCase().includes(q);
    return (
      matchQuery &&
      (!courseFilter || s.course === courseFilter) &&
      (!statusFilter || s.status === statusFilter)
    );
  });

  const handleExportCsv = () => {
    const headers = [
      'Student ID',
      'Full Name',
      'Father Name',
      'CNIC / B-Form',
      'Date of Birth',
      'Gender',
      'Course',
      'Batch',
      'Contact Phone',
      'WhatsApp',
      'Monthly Fee',
      'Status',
      'Admission Date',
      'Address',
    ];
    let csv = `\uFEFF${headers.join(',')}\n`;
    students.forEach((s) => {
      csv +=
        [
          escapeCsvCell(s.id),
          escapeCsvCell(s.fullName),
          escapeCsvCell(s.fatherName),
          escapeCsvCell(s.cnic),
          escapeCsvCell(s.dob),
          escapeCsvCell(s.gender),
          escapeCsvCell(s.course),
          escapeCsvCell(s.batch),
          escapeCsvCell(s.contact),
          escapeCsvCell(s.whatsapp),
          escapeCsvCell(s.monthlyFee),
          escapeCsvCell(s.status),
          escapeCsvCell(s.admissionDate),
          escapeCsvCell(s.address),
        ].join(',') + '\n';
    });
    downloadTextFile(
      `Students_Directory_${new Date().toISOString().split('T')[0]}.csv`,
      csv,
      'text/csv;charset=utf-8'
    );
    onNotify('Exported student directory CSV.', 'success');
  };

  return (
    <div className="p-4 sm:p-6 space-y-4 max-w-[1400px] mx-auto w-full">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-neutral-900 dark:text-white tracking-tight">Student Directory</h2>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1 tabular-nums">
            {filtered.length} of {students.length} registered students
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="h-9 px-3.5 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black hover:bg-neutral-100 dark:hover:bg-neutral-900 text-xs font-semibold text-neutral-900 dark:text-white inline-flex items-center gap-1.5 cursor-pointer"
        >
          <FileSpreadsheet className="w-3.5 h-3.5" />
          Export CSV
        </button>
      </div>

      <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-neutral-500 dark:text-neutral-500 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, ID, father name, phone, CNIC..."
            className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black pl-9 pr-3 text-xs text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:border-neutral-900 dark:focus:border-white focus:outline-none"
          />
        </div>
        <select
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          className="h-9 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-xs text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
        >
          <option value="">All Courses</option>
          {PORTAL_COURSES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-xs text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Completed">Completed</option>
          <option value="Suspended">Suspended</option>
          <option value="Dropped">Dropped</option>
        </select>
      </div>

      <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-100 dark:bg-black text-neutral-600 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800 font-semibold">
              <tr>
                <th className="py-3 px-4">Student ID</th>
                <th className="py-3 px-4">Student &amp; Father</th>
                <th className="py-3 px-4">Course &amp; Batch</th>
                <th className="py-3 px-4">Admission Date</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Monthly Fee</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-neutral-500 dark:text-neutral-500">
                    No matching students found.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-neutral-100 dark:hover:bg-neutral-900/60">
                    <td className="py-3 px-4 font-serial font-bold text-neutral-900 dark:text-white whitespace-nowrap">
                      {s.id}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-neutral-900 dark:text-white">{s.fullName}</div>
                      <div className="text-[11px] text-neutral-600 dark:text-neutral-400">S/D/O {s.fatherName}</div>
                      <div className="text-[10px] text-neutral-500 dark:text-neutral-500 font-serial">
                        {s.cnic || 'N/A'}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-neutral-800 dark:text-neutral-200">{s.course}</div>
                      <div className="text-[11px] text-neutral-500 dark:text-neutral-500">{s.batch}</div>
                    </td>
                    <td className="py-3 px-4 text-neutral-700 dark:text-neutral-300 tabular-nums whitespace-nowrap">
                      {s.admissionDate}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-serial text-neutral-700 dark:text-neutral-300 whitespace-nowrap">
                        {s.contact}
                      </div>
                      <a
                        href={`https://wa.me/${sanitizePhoneForWhatsApp(s.whatsapp)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] text-emerald-700 dark:text-emerald-400 hover:underline"
                      >
                        WhatsApp Chat
                      </a>
                    </td>
                    <td className="py-3 px-4 font-bold text-neutral-900 dark:text-white tabular-nums whitespace-nowrap">
                      {currency} {(s.monthlyFee || 0).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`font-semibold ${
                          s.status === 'Active'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : s.status === 'Completed'
                              ? 'text-sky-700 dark:text-sky-400'
                              : s.status === 'Suspended'
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-neutral-600 dark:text-neutral-400'
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onViewStudent(s)}
                          title="View Profile & Fee Ledger"
                          className="p-1.5 rounded text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-200 dark:hover:bg-neutral-800 cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditStudent(s)}
                          title="Edit Student"
                          className="p-1.5 rounded text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-200 dark:hover:bg-neutral-800 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onPrintAdmission(s)}
                          title="Print Admission Form"
                          className="p-1.5 rounded text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-200 dark:hover:bg-neutral-800 cursor-pointer"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteStudent(s)}
                          title="Delete Student"
                          className="p-1.5 rounded text-neutral-600 dark:text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-neutral-200 dark:hover:bg-neutral-800 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

interface FeeLedgerViewProps {
  students: StudentRecord[];
  payments: FeePayment[];
  settings: InstituteSettings;
  selectedYear: number;
  currentMonth: string;
  onChangeYear: (year: number) => void;
  onChangeMonth: (month: string) => void;
  onOpenRecordFee: (studentId?: string, month?: string) => void;
  onOpenPaymentAction: (payment: FeePayment) => void;
  onPrintReceipt: (payment: FeePayment) => void;
  onDeletePayment: (payment: FeePayment) => void;
}

export function FeeLedgerView({
  students,
  payments,
  settings,
  selectedYear,
  currentMonth,
  onChangeYear,
  onChangeMonth,
  onOpenRecordFee,
  onOpenPaymentAction,
  onPrintReceipt,
  onDeletePayment,
}: FeeLedgerViewProps) {
  const [showDefaultersOnly, setShowDefaultersOnly] = useState(false);
  const [ledgerSearch, setLedgerSearch] = useState('');
  const [ledgerTypeFilter, setLedgerTypeFilter] = useState('');

  const focusMonthIdx = MONTHS.indexOf(currentMonth as (typeof MONTHS)[number]);
  const activeStudents = students.filter((s) => s.status === 'Active');

  const matrixStudents = showDefaultersOnly
    ? activeStudents.filter((s) => {
        if (isMonthPriorToAdmission(s.admissionDate, selectedYear, focusMonthIdx)) return false;
        const p = payments.find(
          (pay) =>
            pay.studentId === s.id &&
            pay.month === currentMonth &&
            pay.year === selectedYear &&
            pay.feeType === 'Monthly Tuition'
        );
        return !p || p.status !== 'Paid';
      })
    : activeStudents;

  const defaulters = activeStudents.filter((s) => {
    if (isMonthPriorToAdmission(s.admissionDate, selectedYear, focusMonthIdx)) return false;
    const p = payments.find(
      (pay) =>
        pay.studentId === s.id &&
        pay.month === currentMonth &&
        pay.year === selectedYear &&
        pay.feeType === 'Monthly Tuition'
    );
    return !p || p.status !== 'Paid';
  });

  const filteredPayments = payments
    .filter((p) => {
      const q = ledgerSearch.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.studentName.toLowerCase().includes(q) ||
        p.studentId.toLowerCase().includes(q) ||
        (p.referenceNo && p.referenceNo.toLowerCase().includes(q)) ||
        (p.month && p.month.toLowerCase().includes(q));
      return matchSearch && (!ledgerTypeFilter || p.feeType === ledgerTypeFilter);
    })
    .slice()
    .reverse();

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-[1400px] mx-auto w-full">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-neutral-900 dark:text-white tracking-tight">
            Fee Management &amp; Ledger
          </h2>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
            Months prior to admission date are strictly marked N/A with zero dues
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenRecordFee(undefined, currentMonth)}
          className="h-9 px-3.5 rounded-md bg-neutral-900 text-white dark:bg-white dark:text-black text-xs font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Record Payment
        </button>
      </div>

      {/* Controls */}
      <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg p-4 flex flex-wrap items-end gap-3">
        <div>
          <label className="block text-[11px] text-neutral-600 dark:text-neutral-400 mb-1">Academic Year</label>
          <select
            value={selectedYear}
            onChange={(e) => onChangeYear(parseInt(e.target.value, 10))}
            className="h-9 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-xs font-semibold text-neutral-900 dark:text-white"
          >
            <option value={2025}>2025</option>
            <option value={2026}>2026</option>
            <option value={2027}>2027</option>
          </select>
        </div>
        <div>
          <label className="block text-[11px] text-neutral-600 dark:text-neutral-400 mb-1">Focus Month</label>
          <select
            value={currentMonth}
            onChange={(e) => onChangeMonth(e.target.value)}
            className="h-9 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-xs text-neutral-900 dark:text-white"
          >
            {MONTHS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={() => setShowDefaultersOnly((prev) => !prev)}
          className={`h-9 px-3.5 rounded-md border text-xs font-semibold cursor-pointer transition-colors ${
            showDefaultersOnly
              ? 'bg-neutral-900 text-white dark:bg-white dark:text-black border-neutral-900 dark:border-white'
              : 'bg-neutral-100 dark:bg-black text-neutral-800 dark:text-neutral-200 border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-900'
          }`}
        >
          {showDefaultersOnly ? 'Showing Defaulters Only' : 'Show Defaulters Only'}
        </button>
        <div className="ml-auto text-[11px] text-neutral-600 dark:text-neutral-400 flex flex-wrap items-center gap-3">
          <span className="text-emerald-700 dark:text-emerald-400">Paid</span>
          <span className="text-amber-700 dark:text-amber-400">Part = Partial</span>
          <span className="text-rose-600 dark:text-rose-400">Due</span>
          <span className="text-neutral-500 dark:text-neutral-500">N/A = Pre-Admission</span>
        </div>
      </div>

      {/* 12-Month Matrix */}
      <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-neutral-200 dark:border-neutral-800 text-xs font-bold text-neutral-900 dark:text-white">
          12-Month Fee Ledger ({selectedYear})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-center text-xs">
            <thead className="bg-neutral-100 dark:bg-black text-neutral-600 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800 font-semibold">
              <tr>
                <th className="py-2.5 px-3 text-left">Student</th>
                <th className="py-2.5 px-2">Monthly</th>
                {MONTHS.map((m) => (
                  <th key={m} className="py-2.5 px-1">
                    {m.slice(0, 3)}
                  </th>
                ))}
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {matrixStudents.length === 0 ? (
                <tr>
                  <td colSpan={15} className="py-8 text-center text-neutral-500 dark:text-neutral-500">
                    No students match the current filter.
                  </td>
                </tr>
              ) : (
                matrixStudents.map((s) => (
                  <tr key={s.id} className="hover:bg-neutral-100 dark:hover:bg-neutral-900/50">
                    <td className="py-2.5 px-3 text-left whitespace-nowrap">
                      <div className="font-semibold text-neutral-900 dark:text-white">{s.fullName}</div>
                      <div className="text-[10px] text-neutral-500 dark:text-neutral-500 font-serial">
                        {s.id} · Adm {s.admissionDate}
                      </div>
                    </td>
                    <td className="py-2.5 px-2 font-bold text-neutral-900 dark:text-white tabular-nums whitespace-nowrap">
                      {settings.currency} {(s.monthlyFee || 0).toLocaleString()}
                    </td>
                    {MONTHS.map((m, idx) => {
                      const isPre = isMonthPriorToAdmission(s.admissionDate, selectedYear, idx);
                      const p = payments.find(
                        (pay) =>
                          pay.studentId === s.id &&
                          pay.month === m &&
                          pay.year === selectedYear &&
                          pay.feeType === 'Monthly Tuition'
                      );
                      if (isPre && !p) {
                        return (
                          <td key={m} className="py-2 px-1">
                            <span className="text-[10px] text-neutral-400 dark:text-neutral-600 select-none">N/A</span>
                          </td>
                        );
                      }
                      const label = p ? (p.status === 'Paid' ? 'Paid' : 'Part') : 'Due';
                      const cls = p
                        ? p.status === 'Paid'
                          ? 'text-emerald-700 dark:text-emerald-400 border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/50'
                          : 'text-amber-700 dark:text-amber-400 border-amber-500/40 bg-amber-50 dark:bg-amber-950/50'
                        : 'text-rose-600 dark:text-rose-400 border-rose-500/40 bg-rose-50 dark:bg-rose-950/50';
                      return (
                        <td key={m} className="py-2 px-1">
                          <button
                            type="button"
                            onClick={() =>
                              p ? onOpenPaymentAction(p) : onOpenRecordFee(s.id, m)
                            }
                            className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold cursor-pointer ${cls}`}
                          >
                            {label}
                          </button>
                        </td>
                      );
                    })}
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenRecordFee(s.id, currentMonth)}
                        className="px-2 py-1 rounded border border-neutral-300 dark:border-neutral-700 text-[10px] font-semibold text-neutral-800 dark:text-neutral-200 hover:bg-neutral-200 dark:hover:bg-neutral-800 cursor-pointer"
                      >
                        Record
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Defaulters */}
      <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-neutral-200 dark:border-neutral-800">
          <h3 className="text-xs font-bold text-neutral-900 dark:text-white">
            Pending Fee Defaulters ({currentMonth} {selectedYear})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-100 dark:bg-black text-neutral-600 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800 font-semibold">
              <tr>
                <th className="py-2.5 px-4">Student ID</th>
                <th className="py-2.5 px-3">Name</th>
                <th className="py-2.5 px-3">Course</th>
                <th className="py-2.5 px-3">Pending Amount</th>
                <th className="py-2.5 px-4 text-right">Remind &amp; Pay</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {defaulters.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-emerald-700 dark:text-emerald-400">
                    No pending fee defaulters for {currentMonth} {selectedYear}.
                  </td>
                </tr>
              ) : (
                defaulters.map((s) => {
                  const p = payments.find(
                    (pay) =>
                      pay.studentId === s.id &&
                      pay.month === currentMonth &&
                      pay.year === selectedYear &&
                      pay.feeType === 'Monthly Tuition'
                  );
                  const remaining = p ? p.remainingBalance : s.monthlyFee;
                  const msg = encodeURIComponent(
                    `Dear ${s.fullName},\nThis is a friendly reminder from ${settings.name} that your tuition fee of ${settings.currency} ${remaining} for ${currentMonth} ${selectedYear} is currently pending.\nThank you!`
                  );
                  return (
                    <tr key={s.id} className="hover:bg-neutral-100 dark:hover:bg-neutral-900/50">
                      <td className="py-2.5 px-4 font-serial font-bold text-neutral-900 dark:text-white">{s.id}</td>
                      <td className="py-2.5 px-3 text-neutral-800 dark:text-neutral-200 font-medium">{s.fullName}</td>
                      <td className="py-2.5 px-3 text-neutral-600 dark:text-neutral-400">{s.course}</td>
                      <td className="py-2.5 px-3 font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                        {settings.currency} {(remaining || 0).toLocaleString()}
                      </td>
                      <td className="py-2.5 px-4 text-right whitespace-nowrap space-x-2">
                        <a
                          href={`https://wa.me/${sanitizePhoneForWhatsApp(s.whatsapp)}?text=${msg}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-block px-2.5 py-1 rounded border border-emerald-500/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-950/50 text-[11px] font-semibold"
                        >
                          WhatsApp
                        </a>
                        <button
                          type="button"
                          onClick={() => onOpenRecordFee(s.id, currentMonth)}
                          className="px-2.5 py-1 rounded bg-neutral-900 text-white dark:bg-white dark:text-black text-[11px] font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200 cursor-pointer"
                        >
                          Pay Now
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Full Transactions Ledger */}
      <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg overflow-hidden">
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-xs font-bold text-neutral-900 dark:text-white">Payment Transactions Ledger</h3>
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={ledgerSearch}
              onChange={(e) => setLedgerSearch(e.target.value)}
              placeholder="Filter receipt #, student..."
              className="h-8 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-xs text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:border-neutral-900 dark:focus:border-white focus:outline-none"
            />
            <select
              value={ledgerTypeFilter}
              onChange={(e) => setLedgerTypeFilter(e.target.value)}
              className="h-8 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-2.5 text-xs text-neutral-900 dark:text-white"
            >
              <option value="">All Fee Types</option>
              <option value="Monthly Tuition">Monthly Tuition</option>
              <option value="Admission Fee">Admission Fee</option>
              <option value="Examination Fee">Examination Fee</option>
              <option value="Course Material">Course Material</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-100 dark:bg-black text-neutral-600 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800 font-semibold">
              <tr>
                <th className="py-2.5 px-4">Receipt #</th>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Student</th>
                <th className="py-2.5 px-3">Type / Month</th>
                <th className="py-2.5 px-3">Paid</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-neutral-500 dark:text-neutral-500">
                    No payment records found.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-neutral-100 dark:hover:bg-neutral-900/50">
                    <td className="py-2.5 px-4 font-serial font-bold text-neutral-900 dark:text-white whitespace-nowrap">
                      {p.id}
                    </td>
                    <td className="py-2.5 px-3 text-neutral-600 dark:text-neutral-400 tabular-nums whitespace-nowrap">
                      {p.paymentDate}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-neutral-900 dark:text-white">{p.studentName}</div>
                      <div className="text-[10px] text-neutral-500 dark:text-neutral-500 font-serial">{p.studentId}</div>
                    </td>
                    <td className="py-2.5 px-3 text-neutral-700 dark:text-neutral-300">
                      {p.feeType} · {p.month} {p.year}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-neutral-900 dark:text-white tabular-nums whitespace-nowrap">
                      {settings.currency} {(p.amountPaid || 0).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`font-semibold ${
                          p.status === 'Paid'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : p.status === 'Partial'
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right whitespace-nowrap space-x-1.5">
                      <button
                        type="button"
                        onClick={() => onPrintReceipt(p)}
                        className="px-2 py-1 rounded border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-200 dark:hover:bg-neutral-800 cursor-pointer"
                      >
                        Print
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeletePayment(p)}
                        className="px-2 py-1 rounded border border-neutral-200 dark:border-neutral-800 text-rose-600 dark:text-rose-400 hover:bg-neutral-200 dark:hover:bg-neutral-800 cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

interface ReportsViewProps {
  payments: FeePayment[];
  selectedYear: number;
  currency: string;
}

export function ReportsView({ payments, selectedYear, currency }: ReportsViewProps) {
  const yearPayments = payments.filter((p) => p.year === selectedYear);
  const total = yearPayments.reduce((acc, p) => acc + (p.amountPaid || 0), 0);
  const admShare = yearPayments
    .filter((p) => p.feeType === 'Admission Fee')
    .reduce((acc, p) => acc + (p.amountPaid || 0), 0);
  const tuitionShare = yearPayments
    .filter((p) => p.feeType === 'Monthly Tuition')
    .reduce((acc, p) => acc + (p.amountPaid || 0), 0);

  let maxMonth = 1;
  MONTHS.forEach((m) => {
    const sum = yearPayments
      .filter((p) => p.month === m)
      .reduce((acc, p) => acc + (p.amountPaid || 0), 0);
    if (sum > maxMonth) maxMonth = sum;
  });

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-[1400px] mx-auto w-full">
      <div>
        <h2 className="text-xl font-bold text-neutral-900 dark:text-white tracking-tight">Reports &amp; Analytics</h2>
        <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">Revenue summary for {selectedYear}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg p-5">
          <div className="text-xs text-neutral-600 dark:text-neutral-400">Annual Revenue ({selectedYear})</div>
          <div className="text-2xl font-bold text-neutral-900 dark:text-white mt-1.5 tabular-nums">
            {currency} {total.toLocaleString()}
          </div>
        </div>
        <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg p-5">
          <div className="text-xs text-neutral-600 dark:text-neutral-400">Admission Fees Share</div>
          <div className="text-2xl font-bold text-neutral-900 dark:text-white mt-1.5 tabular-nums">
            {currency} {admShare.toLocaleString()}
          </div>
        </div>
        <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg p-5">
          <div className="text-xs text-neutral-600 dark:text-neutral-400">Monthly Tuition Share</div>
          <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1.5 tabular-nums">
            {currency} {tuitionShare.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 text-sm font-bold text-neutral-900 dark:text-white">
          Month-by-Month Collection Summary ({selectedYear})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-100 dark:bg-black text-neutral-600 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800 font-semibold">
              <tr>
                <th className="py-2.5 px-4">Month</th>
                <th className="py-2.5 px-3">Transactions</th>
                <th className="py-2.5 px-3">Collected</th>
                <th className="py-2.5 px-4 w-1/3">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {MONTHS.map((m) => {
                const list = yearPayments.filter((p) => p.month === m);
                const sum = list.reduce((acc, p) => acc + (p.amountPaid || 0), 0);
                const pct = Math.round((sum / maxMonth) * 100);
                return (
                  <tr key={m} className="hover:bg-neutral-100 dark:hover:bg-neutral-900/50">
                    <td className="py-2.5 px-4 font-semibold text-neutral-900 dark:text-white">{m}</td>
                    <td className="py-2.5 px-3 text-neutral-600 dark:text-neutral-400 tabular-nums">
                      {list.length} transactions
                    </td>
                    <td className="py-2.5 px-3 font-bold text-neutral-900 dark:text-white tabular-nums">
                      {currency} {sum.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="w-full h-2 bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden">
                        <div className="h-full bg-neutral-900 dark:bg-white rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
