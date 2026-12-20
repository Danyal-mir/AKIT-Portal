import type {
  DiplomaRecord,
  FeePayment,
  InstituteSettings,
  StudentRecord,
} from '../lib/portalData';

interface PrintDocumentsProps {
  settings: InstituteSettings;
  admissionStudent: StudentRecord | null;
  receiptPayment: FeePayment | null;
  receiptStudent: StudentRecord | null;
  diplomaRecord: DiplomaRecord | null;
}

export function PrintDocuments({
  settings,
  admissionStudent,
  receiptPayment,
  receiptStudent,
  diplomaRecord,
}: PrintDocumentsProps) {
  return (
    <>
      {/* 1. OFFICIAL STUDENT ADMISSION FORM */}
      {admissionStudent && (
        <div className="print-doc print-doc--admission bg-white text-black p-6 max-w-4xl mx-auto font-receipt">
          <div className="flex items-center justify-between border-b-2 border-black pb-4 mb-5 gap-4">
            <div className="flex items-center gap-3.5">
              <img
                src="./assets/aistudio/AKIT_LOGO_04519577.png"
                alt="AKIT Logo"
                className="w-16 h-16 object-contain shrink-0"
              />
              <div>
                <h1 className="text-2xl font-black uppercase tracking-tight text-black">
                  {settings.name}
                </h1>
                <p className="text-xs text-neutral-700 mt-0.5">{settings.tagline}</p>
                <p className="text-[11px] text-neutral-600 mt-1">
                  {settings.address} · Tel: {settings.phone}
                </p>
              </div>
            </div>
            <div className="w-24 h-28 border-2 border-dashed border-neutral-500 flex flex-col items-center justify-center text-center p-2 text-[10px] text-neutral-600 shrink-0">
              <span>Affix Passport Size Photo</span>
            </div>
          </div>

          <div className="text-center mb-5">
            <span className="inline-block bg-black text-white text-xs font-bold uppercase tracking-wider px-4 py-1">
              Official Student Admission Form &amp; Record
            </span>
            <div className="flex justify-between items-center text-xs mt-3 px-1">
              <span>
                <strong>Student ID:</strong>{' '}
                <span className="font-serial font-bold">{admissionStudent.id}</span>
              </span>
              <span>
                <strong>Admission Date:</strong>{' '}
                <span className="font-bold">{admissionStudent.admissionDate}</span>
              </span>
            </div>
          </div>

          <table className="w-full text-xs border border-black mb-5 border-collapse">
            <tbody>
              <tr className="border-b border-neutral-400">
                <td className="p-2.5 bg-neutral-100 font-bold w-1/4">Full Name:</td>
                <td className="p-2.5 w-1/4">{admissionStudent.fullName}</td>
                <td className="p-2.5 bg-neutral-100 font-bold w-1/4">Father’s Name:</td>
                <td className="p-2.5 w-1/4">{admissionStudent.fatherName}</td>
              </tr>
              <tr className="border-b border-neutral-400">
                <td className="p-2.5 bg-neutral-100 font-bold">Date of Birth:</td>
                <td className="p-2.5">{admissionStudent.dob || 'N/A'}</td>
                <td className="p-2.5 bg-neutral-100 font-bold">Gender:</td>
                <td className="p-2.5">{admissionStudent.gender}</td>
              </tr>
              <tr className="border-b border-neutral-400">
                <td className="p-2.5 bg-neutral-100 font-bold">CNIC / B-Form No:</td>
                <td className="p-2.5 font-serial font-semibold" colSpan={3}>
                  {admissionStudent.cnic || 'N/A'}
                </td>
              </tr>
              <tr className="border-b border-neutral-400">
                <td className="p-2.5 bg-neutral-100 font-bold">Contact Number:</td>
                <td className="p-2.5 font-serial">{admissionStudent.contact}</td>
                <td className="p-2.5 bg-neutral-100 font-bold">WhatsApp Number:</td>
                <td className="p-2.5 font-serial">{admissionStudent.whatsapp}</td>
              </tr>
              <tr className="border-b border-neutral-400">
                <td className="p-2.5 bg-neutral-100 font-bold">Course Enrolled:</td>
                <td className="p-2.5 font-semibold" colSpan={3}>
                  {admissionStudent.course}
                </td>
              </tr>
              <tr className="border-b border-neutral-400">
                <td className="p-2.5 bg-neutral-100 font-bold">Batch Timing:</td>
                <td className="p-2.5" colSpan={3}>
                  {admissionStudent.batch}
                </td>
              </tr>
              <tr className="border-b border-neutral-400">
                <td className="p-2.5 bg-neutral-100 font-bold">Home Address:</td>
                <td className="p-2.5" colSpan={3}>
                  {admissionStudent.address}
                </td>
              </tr>
              <tr>
                <td className="p-2.5 bg-neutral-100 font-bold">Admission Fee:</td>
                <td className="p-2.5 font-bold tabular-nums">
                  {settings.currency} {(admissionStudent.admissionFee || 0).toLocaleString()}
                </td>
                <td className="p-2.5 bg-neutral-100 font-bold">Monthly Tuition Fee:</td>
                <td className="p-2.5 font-bold tabular-nums">
                  {settings.currency} {(admissionStudent.monthlyFee || 0).toLocaleString()}
                </td>
              </tr>
            </tbody>
          </table>

          <div className="border border-neutral-400 p-3 text-[10px] text-neutral-700 mb-10 leading-relaxed bg-neutral-50">
            <h4 className="font-bold text-black mb-1 uppercase">
              Institutional Terms &amp; Conditions
            </h4>
            <ol className="list-decimal list-inside space-y-0.5">
              <li>Monthly tuition fees must be cleared on or before the 5th of each calendar month.</li>
              <li>Fees strictly begin from the student’s official registered admission month.</li>
              <li>Fees once deposited are strictly non-refundable and non-transferable under any circumstances.</li>
              <li>Minimum 80% attendance is mandatory to be eligible for certification and project evaluation.</li>
              <li>Damage to institute computer hardware or network facilities will incur full replacement penalty.</li>
            </ol>
          </div>

          <div className="grid grid-cols-3 gap-8 text-center text-xs pt-6 border-t border-neutral-400">
            <div>
              <div className="border-b border-black pb-12" />
              <p className="font-bold mt-1">Student’s Signature</p>
            </div>
            <div>
              <div className="border-b border-black pb-12" />
              <p className="font-bold mt-1">Parent / Guardian Signature</p>
            </div>
            <div>
              <div className="border-b border-black pb-12" />
              <p className="font-bold mt-1">Authorized Official &amp; Stamp</p>
            </div>
          </div>
        </div>
      )}

      {/* 2. DUAL-COPY FEE PAYMENT RECEIPT */}
      {receiptPayment && (
        <div className="print-doc print-doc--fee-receipt bg-white text-black p-4 max-w-4xl mx-auto font-receipt space-y-7">
          {(['Student Copy', 'Institute Copy'] as const).map((copyLabel, idx) => (
            <div key={copyLabel}>
              {idx === 1 && (
                <div className="border-t-2 border-dashed border-neutral-500 text-center relative my-6">
                  <span className="bg-white px-3 text-[10px] text-neutral-600 font-serial absolute -top-2 left-1/2 -translate-x-1/2">
                    CUT ALONG THE DOTTED LINE
                  </span>
                </div>
              )}
              <div className="border-2 border-black p-5 rounded">
                <div className="flex items-center justify-between border-b-2 border-black pb-3 mb-4 gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src="./assets/aistudio/AKIT_LOGO_04519577.png"
                      alt="AKIT Logo"
                      className="w-12 h-12 object-contain shrink-0"
                    />
                    <div>
                      <h2 className="text-xl font-black uppercase text-black">{settings.name}</h2>
                      {idx === 0 ? (
                        <>
                          <p className="text-[11px] text-neutral-700">{settings.tagline}</p>
                          <p className="text-[10px] text-neutral-600">
                            {settings.address} · Tel: {settings.phone}
                          </p>
                        </>
                      ) : (
                        <p className="text-[10px] text-neutral-600">Accounts &amp; Financial Audit Copy</p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="inline-block bg-black text-white text-[10px] font-bold uppercase tracking-wider px-3 py-0.5 mb-1">
                      {copyLabel}
                    </span>
                    <div className="text-xs font-serial font-bold">
                      Receipt #: {receiptPayment.id}
                    </div>
                    <div className="text-[11px] text-neutral-700">
                      Date: {receiptPayment.paymentDate}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs mb-4">
                  <div>
                    <strong>Student ID:</strong>{' '}
                    <span className="font-serial">{receiptPayment.studentId}</span>
                  </div>
                  <div>
                    <strong>Student Name:</strong>{' '}
                    <span className="font-bold">{receiptPayment.studentName}</span>
                  </div>
                  <div>
                    <strong>Course:</strong> {receiptStudent ? receiptStudent.course : 'N/A'}
                  </div>
                  <div>
                    <strong>Payment Month:</strong>{' '}
                    <span className="font-bold">
                      {receiptPayment.month} {receiptPayment.year}
                    </span>
                  </div>
                </div>

                <table className="w-full text-xs border border-black mb-4 border-collapse">
                  <thead className="bg-neutral-100 font-bold">
                    <tr>
                      <th className="p-2 text-left border-b border-black">Description</th>
                      <th className="p-2 text-center border-b border-black">Payment Mode</th>
                      <th className="p-2 text-right border-b border-black">Amount Due</th>
                      <th className="p-2 text-right border-b border-black">Amount Paid</th>
                      <th className="p-2 text-right border-b border-black">Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="p-2 font-medium">
                        {receiptPayment.feeType} ({receiptPayment.month} {receiptPayment.year})
                      </td>
                      <td className="p-2 text-center">{receiptPayment.paymentMethod}</td>
                      <td className="p-2 text-right tabular-nums">
                        {settings.currency} {(receiptPayment.amountDue || 0).toLocaleString()}
                      </td>
                      <td className="p-2 text-right font-bold tabular-nums">
                        {settings.currency} {(receiptPayment.amountPaid || 0).toLocaleString()}
                      </td>
                      <td className="p-2 text-right tabular-nums">
                        {settings.currency} {(receiptPayment.remainingBalance || 0).toLocaleString()}
                      </td>
                    </tr>
                  </tbody>
                </table>

                <div className="flex items-end justify-between pt-3 text-xs">
                  <div className="text-[10px] text-neutral-600 max-w-sm">
                    <strong>Note:</strong>{' '}
                    {settings.receiptNote ||
                      'Fees once deposited are strictly non-refundable and non-transferable.'}
                    {idx === 1 && (
                      <div className="mt-0.5 text-neutral-500">
                        Accounts Audit Copy · Recorded by: <strong>{receiptPayment.collectedBy}</strong>
                      </div>
                    )}
                  </div>
                  <div className="text-center w-48">
                    <div className="border-b border-black pb-8" />
                    <p className="font-bold text-[11px] mt-1">
                      {idx === 0 ? 'Authorized Cashier / Officer' : 'Authorized Cashier / Stamp'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. OFFICIAL DIPLOMA / EXAM VERIFICATION SLIP */}
      {diplomaRecord && (
        <div className="print-doc print-doc--diploma bg-white text-black p-6 max-w-3xl mx-auto font-receipt">
          <div className="border-2 border-black p-8 rounded">
            <div className="text-center border-b-2 border-black pb-4 mb-6">
              <img
                src="./assets/aistudio/AKIT_LOGO_04519577.png"
                alt="AKIT Logo"
                className="w-20 h-20 object-contain mx-auto mb-2"
              />
              <h2 className="text-xl font-black uppercase text-black mb-1">
                AZAD KASHMIR SCHOOL OF INFORMATION TECHNOLOGY
              </h2>
              <p className="text-xs font-semibold text-neutral-700">
                AKIT Department of Examinations &amp; Student Affairs
              </p>
              <p className="text-[11px] font-bold uppercase tracking-wider mt-2 inline-block bg-black text-white px-3 py-0.5">
                {diplomaRecord.status === 'Exams Pending'
                  ? 'Official Examination Admit & Verification Slip'
                  : 'Official Diploma Completion & Verification Record'}
              </p>
            </div>

            <div className="grid grid-cols-[160px_1fr] gap-y-3 text-sm mb-8">
              <div className="font-bold text-neutral-700">Roll / Reg No:</div>
              <div className="font-serial font-bold">{diplomaRecord.rollNumber}</div>

              <div className="font-bold text-neutral-700">Student Name:</div>
              <div className="font-bold">{diplomaRecord.name}</div>

              <div className="font-bold text-neutral-700">Father’s Name:</div>
              <div>{diplomaRecord.fatherName}</div>

              <div className="font-bold text-neutral-700">Course Program:</div>
              <div>{diplomaRecord.courseName}</div>

              <div className="font-bold text-neutral-700">Academic Status:</div>
              <div className="font-semibold">{diplomaRecord.status}</div>

              <div className="font-bold text-neutral-700">Contact:</div>
              <div className="font-serial">{diplomaRecord.contactNumber || 'N/A'}</div>

              <div className="font-bold text-neutral-700">Date:</div>
              <div>{diplomaRecord.date || 'N/A'}</div>

              <div className="font-bold text-neutral-700">Remarks:</div>
              <div>{diplomaRecord.remarks || 'None'}</div>
            </div>

            <div className="mt-10 pt-6 border-t border-dashed border-neutral-500 flex justify-between text-xs text-neutral-700">
              <div>
                <p>Prepared By: Administration Office</p>
                <p>Portal Status: Verified Offline Record</p>
              </div>
              <div className="text-right">
                <p className="pb-6 border-b border-black min-w-[200px]" />
                <p className="font-bold mt-1 text-black">
                  Authorized Controller of Examinations
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
