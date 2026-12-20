import { useEffect, useState } from 'react';
import { Download, Printer, Trash2, Upload, X } from 'lucide-react';
import {
  BATCHES,
  MONTHS,
  PORTAL_COURSES,
  isMonthPriorToAdmission,
  type FeePayment,
  type FeeType,
  type InstituteSettings,
  type StudentRecord,
  type StudentStatus,
} from '../lib/portalData';

interface RecordFeeModalProps {
  open: boolean;
  students: StudentRecord[];
  selectedYear: number;
  currentMonth: string;
  currency: string;
  presetStudentId: string | null;
  presetMonth: string | null;
  onClose: () => void;
  onSubmit: (payment: Omit<FeePayment, 'id' | 'collectedBy'>) => void;
}

export function RecordFeeModal({
  open,
  students,
  selectedYear,
  currentMonth,
  currency,
  presetStudentId,
  presetMonth,
  onClose,
  onSubmit,
}: RecordFeeModalProps) {
  const activeStudents = students.filter((s) => s.status === 'Active');
  const [studentId, setStudentId] = useState('');
  const [feeType, setFeeType] = useState<FeeType>('Monthly Tuition');
  const [month, setMonth] = useState(currentMonth);
  const [amountDue, setAmountDue] = useState('0');
  const [amountPaid, setAmountPaid] = useState('0');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [referenceNo, setReferenceNo] = useState('');
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    if (!open) return;
    const initialStudent =
      activeStudents.find((s) => s.id === presetStudentId) || activeStudents[0];
    setStudentId(initialStudent ? initialStudent.id : '');
    setMonth(presetMonth || currentMonth);
    setFeeType('Monthly Tuition');
    setAmountDue(initialStudent ? String(initialStudent.monthlyFee || 0) : '0');
    setAmountPaid(initialStudent ? String(initialStudent.monthlyFee || 0) : '0');
    setPaymentDate(new Date().toISOString().split('T')[0]);
    setPaymentMethod('Cash');
    setReferenceNo('');
    setRemarks('');
  }, [open, presetStudentId, presetMonth, currentMonth]);

  if (!open) return null;

  const student = activeStudents.find((s) => s.id === studentId);
  const mIdx = MONTHS.indexOf(month as (typeof MONTHS)[number]);
  const isPreAdmission =
    student && isMonthPriorToAdmission(student.admissionDate, selectedYear, mIdx);
  const dueNum = parseFloat(amountDue) || 0;
  const paidNum = parseFloat(amountPaid) || 0;
  const remNum = Math.max(0, dueNum - paidNum);

  const handleStudentChange = (nextId: string) => {
    setStudentId(nextId);
    const nextStudent = activeStudents.find((s) => s.id === nextId);
    if (nextStudent) {
      setAmountDue(String(nextStudent.monthlyFee || 0));
      setAmountPaid(String(nextStudent.monthlyFee || 0));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!student) return;
    const status = paidNum === 0 ? 'Pending' : paidNum < dueNum ? 'Partial' : 'Paid';
    onSubmit({
      studentId: student.id,
      studentName: student.fullName,
      month,
      year: selectedYear,
      feeType,
      amountDue: dueNum,
      amountPaid: paidNum,
      remainingBalance: remNum,
      status,
      paymentDate,
      paymentMethod,
      referenceNo: referenceNo.trim(),
      remarks: remarks.trim(),
    });
  };

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/60 dark:bg-black/80 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-neutral-900 dark:text-white">Record Fee Payment</h3>
            <p className="text-[11px] text-neutral-600 dark:text-neutral-400">
              Generate dual-copy receipt and update student ledger
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {activeStudents.length === 0 ? (
            <p className="text-neutral-600 dark:text-neutral-400 py-4 text-center">
              No active students available. Add a student admission first.
            </p>
          ) : (
            <>
              <div>
                <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                  Select Student *
                </label>
                <select
                  required
                  value={studentId}
                  onChange={(e) => handleStudentChange(e.target.value)}
                  className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                >
                  {activeStudents.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} ({s.id}) - {s.course}
                    </option>
                  ))}
                </select>
              </div>

              {student && (
                <div className="px-3 py-2 rounded-md border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-black flex items-center justify-between text-[11px]">
                  <span className="text-neutral-600 dark:text-neutral-400">
                    Admission Date:{' '}
                    <strong className="text-neutral-900 dark:text-white">{student.admissionDate}</strong>
                  </span>
                  <span
                    className={
                      isPreAdmission
                        ? 'text-rose-600 dark:text-rose-400 font-semibold'
                        : 'text-emerald-700 dark:text-emerald-400 font-semibold'
                    }
                  >
                    {isPreAdmission ? 'Pre-Admission Month' : 'Standard Due Month'}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Fee Type *</label>
                  <select
                    value={feeType}
                    onChange={(e) => setFeeType(e.target.value as FeeType)}
                    className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                  >
                    <option value="Monthly Tuition">Monthly Tuition</option>
                    <option value="Admission Fee">Admission Fee</option>
                    <option value="Examination Fee">Examination Fee</option>
                    <option value="Course Material">Course Material</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Month *</label>
                  <select
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                  >
                    {MONTHS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    Total Fee Due ({currency}) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={amountDue}
                    onChange={(e) => setAmountDue(e.target.value)}
                    className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white tabular-nums focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    Amount Paying ({currency}) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(e.target.value)}
                    className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white tabular-nums focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="px-3 py-2 rounded-md border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-black flex items-center justify-between">
                <span className="text-neutral-600 dark:text-neutral-400">Remaining Balance:</span>
                <span className="font-bold text-neutral-900 dark:text-white tabular-nums">
                  {currency} {remNum.toLocaleString()}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    Payment Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={paymentDate}
                    onChange={(e) => setPaymentDate(e.target.value)}
                    className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    Payment Method *
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                  >
                    <option value="Cash">Cash</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Online Wallet (JazzCash/EasyPaisa/UPI)">
                      JazzCash / EasyPaisa / Online
                    </option>
                    <option value="Card">Card</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                  Reference / Transaction # (Optional)
                </label>
                <input
                  value={referenceNo}
                  onChange={(e) => setReferenceNo(e.target.value)}
                  placeholder="CSH-901 or TXN-881920"
                  className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                  Remarks (Optional)
                </label>
                <input
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Cleared via bank receipt..."
                  className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-200 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-9 px-4 rounded-md border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-md bg-neutral-900 text-white dark:bg-white dark:text-black font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200 cursor-pointer"
                >
                  Save &amp; Print Receipt
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}

interface StudentDetailModalProps {
  student: StudentRecord | null;
  payments: FeePayment[];
  currency: string;
  onClose: () => void;
  onRecordFee: (studentId: string) => void;
  onPrintAdmission: (student: StudentRecord) => void;
  onPrintReceipt: (payment: FeePayment) => void;
  onDeletePayment: (payment: FeePayment) => void;
}

export function StudentDetailModal({
  student,
  payments,
  currency,
  onClose,
  onRecordFee,
  onPrintAdmission,
  onPrintReceipt,
  onDeletePayment,
}: StudentDetailModalProps) {
  if (!student) return null;
  const studentPayments = payments
    .filter((p) => p.studentId === student.id)
    .slice()
    .reverse();

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/60 dark:bg-black/80 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-neutral-900 dark:text-white">{student.fullName}</h3>
            <p className="text-xs font-serial text-neutral-600 dark:text-neutral-400">ID: {student.id}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 bg-neutral-100 dark:bg-black border border-neutral-200 dark:border-neutral-800 rounded-lg p-4">
            {[
              ['Father Name', student.fatherName],
              ['Course', student.course],
              ['Batch', student.batch],
              ['CNIC / B-Form', student.cnic || 'N/A'],
              ['Date of Birth', student.dob || 'N/A'],
              ['Gender', student.gender],
              ['Contact', student.contact],
              ['WhatsApp', student.whatsapp],
              ['Monthly Tuition', `${currency} ${(student.monthlyFee || 0).toLocaleString()}`],
              ['Admission Date', student.admissionDate],
              ['Status', student.status],
            ].map(([label, val]) => (
              <div key={label}>
                <div className="text-[11px] text-neutral-500 dark:text-neutral-500">{label}</div>
                <div className="font-semibold text-neutral-900 dark:text-white mt-0.5">{val}</div>
              </div>
            ))}
            <div className="col-span-2 sm:col-span-3">
              <div className="text-[11px] text-neutral-500 dark:text-neutral-500">Address</div>
              <div className="text-neutral-800 dark:text-neutral-200 mt-0.5">{student.address}</div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-bold text-neutral-900 dark:text-white">Payment History</h4>
              <button
                type="button"
                onClick={() => onRecordFee(student.id)}
                className="h-8 px-3 rounded-md bg-neutral-900 text-white dark:bg-white dark:text-black font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200 cursor-pointer"
              >
                + Record Payment
              </button>
            </div>
            <div className="border border-neutral-200 dark:border-neutral-800 rounded-lg overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-neutral-100 dark:bg-black text-neutral-600 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800 font-semibold">
                  <tr>
                    <th className="py-2.5 px-3">Receipt #</th>
                    <th className="py-2.5 px-3">Type / Month</th>
                    <th className="py-2.5 px-3">Amount Paid</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                  {studentPayments.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-5 text-center text-neutral-500 dark:text-neutral-500">
                        No payment receipts recorded yet.
                      </td>
                    </tr>
                  ) : (
                    studentPayments.map((p) => (
                      <tr key={p.id}>
                        <td className="py-2.5 px-3 font-serial font-bold text-neutral-900 dark:text-white">{p.id}</td>
                        <td className="py-2.5 px-3 text-neutral-700 dark:text-neutral-300">
                          {p.feeType} ({p.month} {p.year})
                        </td>
                        <td className="py-2.5 px-3 font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                          {currency} {(p.amountPaid || 0).toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 text-neutral-600 dark:text-neutral-400 tabular-nums">
                          {p.paymentDate}
                        </td>
                        <td className="py-2.5 px-3 text-right space-x-1.5">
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

          <div className="flex items-center justify-between pt-3 border-t border-neutral-200 dark:border-neutral-800">
            <button
              type="button"
              onClick={() => onPrintAdmission(student)}
              className="h-9 px-4 rounded-md border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print Admission Form
            </button>
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-md bg-neutral-900 text-white dark:bg-white dark:text-black font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface EditStudentModalProps {
  student: StudentRecord | null;
  currency: string;
  onClose: () => void;
  onSave: (updated: StudentRecord) => void;
}

export function EditStudentModal({
  student,
  currency,
  onClose,
  onSave,
}: EditStudentModalProps) {
  const [form, setForm] = useState<StudentRecord | null>(student);

  useEffect(() => {
    setForm(student);
  }, [student]);

  if (!student || !form) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...form, fullName: form.fullName.trim(), fatherName: form.fatherName.trim() });
  };

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/60 dark:bg-black/80 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-neutral-900 dark:text-white">Edit Student Record</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Full Name *</label>
              <input
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Father Name *</label>
              <input
                required
                value={form.fatherName}
                onChange={(e) => setForm({ ...form, fatherName: e.target.value })}
                className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Contact *</label>
              <input
                required
                value={form.contact}
                onChange={(e) => setForm({ ...form, contact: e.target.value })}
                className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">WhatsApp *</label>
              <input
                required
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                CNIC / B-Form *
              </label>
              <input
                required
                value={form.cnic}
                onChange={(e) => setForm({ ...form, cnic: e.target.value })}
                className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white font-serial focus:border-neutral-900 dark:focus:border-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Date of Birth</label>
              <input
                type="date"
                value={form.dob}
                onChange={(e) => setForm({ ...form, dob: e.target.value })}
                className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Gender</label>
              <select
                value={form.gender}
                onChange={(e) =>
                  setForm({ ...form, gender: e.target.value as StudentRecord['gender'] })
                }
                className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                Admission Date *
              </label>
              <input
                type="date"
                required
                value={form.admissionDate}
                onChange={(e) => setForm({ ...form, admissionDate: e.target.value })}
                className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Course *</label>
              <select
                value={form.course}
                onChange={(e) => setForm({ ...form, course: e.target.value })}
                className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
              >
                {PORTAL_COURSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                Monthly Fee ({currency}) *
              </label>
              <input
                type="number"
                min={0}
                required
                value={form.monthlyFee}
                onChange={(e) => setForm({ ...form, monthlyFee: parseFloat(e.target.value) || 0 })}
                className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white tabular-nums focus:border-neutral-900 dark:focus:border-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as StudentStatus })}
                className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
              >
                <option value="Active">Active</option>
                <option value="Completed">Completed</option>
                <option value="Suspended">Suspended</option>
                <option value="Dropped">Dropped</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Batch</label>
              <select
                value={form.batch}
                onChange={(e) => setForm({ ...form, batch: e.target.value })}
                className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
              >
                {BATCHES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">Address *</label>
              <input
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-200 dark:border-neutral-800">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-md border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-md bg-neutral-900 text-white dark:bg-white dark:text-black font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200 cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface PaymentActionModalProps {
  payment: FeePayment | null;
  currency: string;
  onClose: () => void;
  onPrint: (payment: FeePayment) => void;
  onDelete: (payment: FeePayment) => void;
}

export function PaymentActionModal({
  payment,
  currency,
  onClose,
  onPrint,
  onDelete,
}: PaymentActionModalProps) {
  if (!payment) return null;

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/60 dark:bg-black/80 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl w-full max-w-md overflow-hidden shadow-2xl">
        <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-neutral-900 dark:text-white">Payment Transaction Options</h3>
            <p className="text-xs font-serial text-neutral-600 dark:text-neutral-400">
              {payment.id} · {payment.month} {payment.year}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <div className="bg-neutral-100 dark:bg-black border border-neutral-200 dark:border-neutral-800 rounded-lg p-3.5 space-y-1.5">
            <div className="flex justify-between">
              <span className="text-neutral-600 dark:text-neutral-400">Student:</span>
              <span className="font-semibold text-neutral-900 dark:text-white">
                {payment.studentName} ({payment.studentId})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600 dark:text-neutral-400">Fee Type:</span>
              <span className="text-neutral-800 dark:text-neutral-200">{payment.feeType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600 dark:text-neutral-400">Amount Paid:</span>
              <span className="font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {currency} {(payment.amountPaid || 0).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600 dark:text-neutral-400">Date &amp; Method:</span>
              <span className="text-neutral-700 dark:text-neutral-300">
                {payment.paymentDate} ({payment.paymentMethod})
              </span>
            </div>
          </div>

          <p className="text-[11px] text-neutral-600 dark:text-neutral-400 leading-relaxed">
            If this payment was entered by mistake, deleting it will remove the record and revert this month’s status back to Pending.
          </p>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-200 dark:border-neutral-800">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-3 rounded-md border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onDelete(payment)}
              className="h-9 px-3 rounded-md border border-rose-500/40 bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60 font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
            <button
              type="button"
              onClick={() => {
                onPrint(payment);
                onClose();
              }}
              className="h-9 px-4 rounded-md bg-neutral-900 text-white dark:bg-white dark:text-black font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Receipt
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface SettingsModalProps {
  open: boolean;
  settings: InstituteSettings;
  onClose: () => void;
  onSaveSettings: (next: InstituteSettings) => void;
  onExportFullBackup: () => void;
  onImportFullBackup: (file: File) => void;
  onResetSampleData: () => void;
}

export function SettingsModal({
  open,
  settings,
  onClose,
  onSaveSettings,
  onExportFullBackup,
  onImportFullBackup,
  onResetSampleData,
}: SettingsModalProps) {
  const [form, setForm] = useState<InstituteSettings>(settings);

  useEffect(() => {
    setForm(settings);
  }, [settings, open]);

  if (!open) return null;

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/60 dark:bg-black/80 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-neutral-900 dark:text-white">Institute Settings &amp; Unified Backup</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-6 text-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSaveSettings({
                ...form,
                studentIdPrefix: (form.studentIdPrefix || 'AKIT').trim().toUpperCase(),
                currency: (form.currency || 'Rs.').trim(),
              });
            }}
            className="space-y-3"
          >
            <h4 className="font-bold text-neutral-700 dark:text-neutral-300">Institute Profile</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1">Institute Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1">Tagline / Motto</label>
                <input
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1">Phone Number</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1">Currency Symbol</label>
                <input
                  value={form.currency}
                  onChange={(e) => setForm({ ...form, currency: e.target.value })}
                  className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1">Student ID Prefix</label>
                <input
                  value={form.studentIdPrefix}
                  onChange={(e) => setForm({ ...form, studentIdPrefix: e.target.value })}
                  className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white font-serial focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1">Campus Address</label>
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="h-9 px-4 rounded-md bg-neutral-900 text-white dark:bg-white dark:text-black font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200 cursor-pointer"
              >
                Save Institute Settings
              </button>
            </div>
          </form>

          <hr className="border-neutral-200 dark:border-neutral-800" />

          <div className="space-y-3">
            <h4 className="font-bold text-neutral-700 dark:text-neutral-300">Complete Portal Backup &amp; Restore</h4>
            <p className="text-neutral-600 dark:text-neutral-400">
              All records (students, fee payments, diploma records, and settings) are stored locally on this device. Export a JSON backup anytime.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onExportFullBackup}
                className="h-9 px-3.5 rounded-md bg-neutral-900 text-white dark:bg-white dark:text-black font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export JSON Backup
              </button>
              <label className="h-9 px-3.5 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black hover:bg-neutral-100 dark:hover:bg-neutral-900 text-neutral-900 dark:text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                Import JSON Backup
                <input
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onImportFullBackup(file);
                    e.target.value = '';
                  }}
                />
              </label>
              <button
                type="button"
                onClick={onResetSampleData}
                className="h-9 px-3.5 rounded-md border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/50 ml-auto cursor-pointer"
              >
                Reset Sample Data
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Confirm',
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <div className="no-print fixed inset-0 z-[60] bg-black/60 dark:bg-black/80 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl w-full max-w-sm p-5 space-y-4 shadow-2xl">
        <div>
          <h3 className="text-sm font-bold text-neutral-900 dark:text-white">{title}</h3>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1.5 leading-relaxed whitespace-pre-line">
            {message}
          </p>
        </div>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="h-9 px-3.5 rounded-md border border-neutral-300 dark:border-neutral-700 text-xs font-semibold text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onCancel();
            }}
            className="h-9 px-3.5 rounded-md bg-neutral-900 text-white dark:bg-white dark:text-black text-xs font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200 cursor-pointer"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
