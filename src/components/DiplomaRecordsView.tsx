import { useRef, useState } from 'react';
import {
  FileSpreadsheet,
  FileUp,
  Pencil,
  Plus,
  Printer,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  DIPLOMA_COURSES,
  downloadTextFile,
  escapeCsvCell,
  parseExtractedDiplomaText,
  type DiplomaRecord,
  type DiplomaStatus,
} from '../lib/portalData';

interface DiplomaRecordsViewProps {
  records: DiplomaRecord[];
  onSaveRecords: (next: DiplomaRecord[]) => void;
  onPrintSlip: (record: DiplomaRecord) => void;
  onRequestConfirm: (
    title: string,
    message: string,
    onConfirm: () => void
  ) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'danger') => void;
}

export function DiplomaRecordsView({
  records,
  onSaveRecords,
  onPrintSlip,
  onRequestConfirm,
  onNotify,
}: DiplomaRecordsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | DiplomaStatus>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] = useState({
    name: '',
    fatherName: '',
    rollNumber: '',
    courseName: DIPLOMA_COURSES[0] as string,
    status: 'Exams Pending' as DiplomaStatus,
    contactNumber: '',
    date: new Date().toISOString().split('T')[0],
    remarks: '',
  });

  const [extractModalOpen, setExtractModalOpen] = useState(false);
  const [rawText, setRawText] = useState('');
  const [candidate, setCandidate] = useState<Omit<
    DiplomaRecord,
    'id' | 'createdAt' | 'updatedAt'
  > | null>(null);
  const restoreInputRef = useRef<HTMLInputElement | null>(null);
  const extractFileRef = useRef<HTMLInputElement | null>(null);

  const uniqueCourses = Array.from(
    new Set(records.map((r) => r.courseName).filter(Boolean))
  );

  const totalCount = records.length;
  const pendingCount = records.filter((r) => r.status === 'Exams Pending').length;
  const issuedCount = records.filter((r) => r.status === 'Diploma Received').length;

  const filtered = records.filter((r) => {
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (courseFilter !== 'all' && r.courseName !== courseFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      return (
        (r.name || '').toLowerCase().includes(q) ||
        (r.fatherName || '').toLowerCase().includes(q) ||
        (r.rollNumber || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const openAddModal = () => {
    setEditingId(null);
    setFormState({
      name: '',
      fatherName: '',
      rollNumber: `AKIT-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      courseName: DIPLOMA_COURSES[0],
      status: 'Exams Pending',
      contactNumber: '',
      date: new Date().toISOString().split('T')[0],
      remarks: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (rec: DiplomaRecord) => {
    setEditingId(rec.id);
    setFormState({
      name: rec.name,
      fatherName: rec.fatherName,
      rollNumber: rec.rollNumber,
      courseName: rec.courseName,
      status: rec.status,
      contactNumber: rec.contactNumber || '',
      date: rec.date || '',
      remarks: rec.remarks || '',
    });
    setModalOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    const now = Date.now();
    if (editingId) {
      const next = records.map((r) =>
        r.id === editingId
          ? {
              ...r,
              ...formState,
              name: formState.name.trim(),
              fatherName: formState.fatherName.trim(),
              rollNumber: formState.rollNumber.trim(),
              contactNumber: formState.contactNumber.trim(),
              remarks: formState.remarks.trim(),
              updatedAt: now,
            }
          : r
      );
      onSaveRecords(next);
      onNotify(`Updated diploma record for ${formState.name.trim()}.`, 'success');
    } else {
      const nextItem: DiplomaRecord = {
        id: `akit-rec-${now}`,
        name: formState.name.trim(),
        fatherName: formState.fatherName.trim(),
        rollNumber: formState.rollNumber.trim(),
        courseName: formState.courseName,
        status: formState.status,
        contactNumber: formState.contactNumber.trim(),
        date: formState.date,
        remarks: formState.remarks.trim(),
        createdAt: now,
        updatedAt: now,
      };
      onSaveRecords([nextItem, ...records]);
      onNotify(`Added diploma record for ${nextItem.name}.`, 'success');
    }
    setModalOpen(false);
  };

  const handleDelete = (rec: DiplomaRecord) => {
    onRequestConfirm(
      'Delete Diploma Record',
      `Are you sure you want to delete the record for "${rec.name}" (${rec.rollNumber})? This cannot be undone.`,
      () => {
        onSaveRecords(records.filter((r) => r.id !== rec.id));
        onNotify(`Deleted record for ${rec.name}.`, 'danger');
      }
    );
  };

  const handleExportCsv = () => {
    const headers = [
      'Roll Number',
      'Student Name',
      'Father Name',
      'Course Name',
      'Status',
      'Contact',
      'Date',
      'Remarks',
    ];
    const rows = records.map((s) =>
      [
        escapeCsvCell(s.rollNumber),
        escapeCsvCell(s.name),
        escapeCsvCell(s.fatherName),
        escapeCsvCell(s.courseName),
        escapeCsvCell(s.status),
        escapeCsvCell(s.contactNumber),
        escapeCsvCell(s.date),
        escapeCsvCell(s.remarks),
      ].join(',')
    );
    const csv = `\uFEFF${headers.join(',')}\r\n${rows.join('\r\n')}`;
    downloadTextFile(
      `AKIT_Diploma_Records_${new Date().toISOString().split('T')[0]}.csv`,
      csv,
      'text/csv;charset=utf-8;'
    );
    onNotify('Exported diploma records CSV.', 'success');
  };

  const handleExportJson = () => {
    downloadTextFile(
      `AKIT_Diploma_Backup_${new Date().toISOString().split('T')[0]}.json`,
      JSON.stringify(records, null, 2),
      'application/json;charset=utf-8;'
    );
    onNotify('Saved diploma JSON backup.', 'success');
  };

  const handleRestoreFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const parsed = JSON.parse(String(evt.target?.result || ''));
        if (Array.isArray(parsed)) {
          onSaveRecords(parsed as DiplomaRecord[]);
          onNotify(`Restored ${parsed.length} diploma records.`, 'success');
        } else {
          onNotify('Invalid diploma backup JSON file.', 'danger');
        }
      } catch {
        onNotify('Could not parse backup JSON file.', 'danger');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExtractFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = typeof evt.target?.result === 'string' ? evt.target.result : file.name;
      setCandidate(parseExtractedDiplomaText(text, file.name));
    };
    if (
      file.type.includes('text') ||
      file.name.endsWith('.csv') ||
      file.name.endsWith('.txt')
    ) {
      reader.readAsText(file);
    } else {
      setCandidate(parseExtractedDiplomaText(file.name, file.name));
    }
    e.target.value = '';
  };

  const handleParseText = () => {
    if (!rawText.trim()) {
      onNotify('Please paste document text first.', 'info');
      return;
    }
    setCandidate(parseExtractedDiplomaText(rawText, 'Pasted Document Text'));
  };

  const handleSaveExtracted = () => {
    if (!candidate) return;
    const now = Date.now();
    onSaveRecords([
      { ...candidate, id: `akit-rec-${now}`, createdAt: now, updatedAt: now },
      ...records,
    ]);
    setExtractModalOpen(false);
    setCandidate(null);
    setRawText('');
    onNotify(`Saved extracted record for ${candidate.name}.`, 'success');
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-[1400px] mx-auto w-full">
      {/* Header row */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-neutral-900 dark:text-white tracking-tight">
            Diploma &amp; Exam Records
          </h2>
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
            Track upcoming board exams, issued diplomas, and print verification slips
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setCandidate(null);
              setRawText('');
              setExtractModalOpen(true);
            }}
            className="h-9 px-3 rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800 text-xs font-semibold text-neutral-900 dark:text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <FileUp className="w-3.5 h-3.5" />
            Auto Extract
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="h-9 px-3 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black hover:bg-neutral-100 dark:hover:bg-neutral-900 text-xs font-semibold text-neutral-800 dark:text-neutral-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="h-9 px-3 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black hover:bg-neutral-100 dark:hover:bg-neutral-900 text-xs font-semibold text-neutral-800 dark:text-neutral-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            Save JSON
          </button>
          <button
            type="button"
            onClick={() => restoreInputRef.current?.click()}
            className="h-9 px-3 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black hover:bg-neutral-100 dark:hover:bg-neutral-900 text-xs font-semibold text-neutral-800 dark:text-neutral-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            Restore
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="h-9 px-3.5 rounded-md bg-neutral-900 hover:bg-neutral-800 text-xs font-semibold text-white dark:bg-white dark:hover:bg-neutral-200 dark:text-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Record
          </button>
          <input
            ref={restoreInputRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={handleRestoreFile}
          />
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg p-4">
          <div className="text-xs font-medium text-neutral-600 dark:text-neutral-400">Total Registered</div>
          <div className="text-2xl font-bold text-neutral-900 dark:text-white mt-1 tabular-nums">{totalCount}</div>
        </div>
        <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg p-4">
          <div className="text-xs font-medium text-neutral-600 dark:text-neutral-400">Exams Pending</div>
          <div className="text-2xl font-bold text-amber-700 dark:text-amber-400 mt-1 tabular-nums">{pendingCount}</div>
        </div>
        <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg p-4">
          <div className="text-xs font-medium text-neutral-600 dark:text-neutral-400">Diplomas Received</div>
          <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">{issuedCount}</div>
        </div>
        <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg p-4">
          <div className="text-xs font-medium text-neutral-600 dark:text-neutral-400">Active Courses</div>
          <div className="text-2xl font-bold text-neutral-900 dark:text-white mt-1 tabular-nums">
            {uniqueCourses.length}
          </div>
        </div>
      </div>

      {/* Filters & Status Tabs */}
      <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg p-4 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-neutral-500 dark:text-neutral-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by student name, father name, or roll number..."
              className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black pl-9 pr-3 text-xs text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:border-neutral-900 dark:focus:border-white focus:outline-none"
            />
          </div>
          <select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="h-9 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-xs text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
          >
            <option value="all">All Courses</option>
            {uniqueCourses.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-neutral-100 dark:bg-black border border-neutral-200 dark:border-neutral-800 rounded-md w-fit">
          {(
            [
              ['all', `All (${totalCount})`],
              ['Exams Pending', `Exams Pending (${pendingCount})`],
              ['Diploma Received', `Diploma Received (${issuedCount})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                statusFilter === key
                  ? 'bg-neutral-900 text-white dark:bg-white dark:text-black'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Records Table */}
      <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-100 dark:bg-black text-neutral-600 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800 font-semibold">
              <tr>
                <th className="py-3 px-4">Roll / Reg No</th>
                <th className="py-3 px-4">Student &amp; Father Name</th>
                <th className="py-3 px-4">Course</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Date &amp; Remarks</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-neutral-500 dark:text-neutral-500">
                    No diploma records found matching your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-neutral-100 dark:hover:bg-neutral-900/60 transition-colors">
                    <td className="py-3 px-4 font-serial font-bold text-neutral-900 dark:text-white whitespace-nowrap">
                      {s.rollNumber}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-neutral-900 dark:text-white">{s.name}</div>
                      <div className="text-[11px] text-neutral-600 dark:text-neutral-400">S/D/O {s.fatherName}</div>
                    </td>
                    <td className="py-3 px-4 text-neutral-700 dark:text-neutral-300">{s.courseName}</td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`text-xs font-semibold ${
                          s.status === 'Exams Pending'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {s.status === 'Exams Pending' ? 'Exams Pending' : 'Diploma Received'}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-serial text-neutral-700 dark:text-neutral-300 whitespace-nowrap">
                      {s.contactNumber || '-'}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-neutral-800 dark:text-neutral-200 tabular-nums">
                        {s.date || '-'}
                      </div>
                      <div className="text-[11px] text-neutral-500 dark:text-neutral-500 max-w-xs truncate" title={s.remarks}>
                        {s.remarks || ''}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onPrintSlip(s)}
                          title="Print Verification Slip"
                          className="p-1.5 rounded text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-200 dark:hover:bg-neutral-800 cursor-pointer"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(s)}
                          title="Edit Record"
                          className="p-1.5 rounded text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-200 dark:hover:bg-neutral-800 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(s)}
                          title="Delete Record"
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

      {/* Add/Edit Diploma Record Modal */}
      {modalOpen && (
        <div className="no-print fixed inset-0 z-50 bg-black/60 dark:bg-black/80 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl w-full max-w-xl overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                {editingId ? 'Edit Diploma Record' : 'Add Diploma Record'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveForm} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-neutral-700 dark:text-neutral-300 font-semibold mb-1">
                    Student Full Name *
                  </label>
                  <input
                    required
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-neutral-700 dark:text-neutral-300 font-semibold mb-1">
                    Father’s Name *
                  </label>
                  <input
                    required
                    value={formState.fatherName}
                    onChange={(e) => setFormState({ ...formState, fatherName: e.target.value })}
                    className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-neutral-700 dark:text-neutral-300 font-semibold mb-1">
                    Roll / Reg Number *
                  </label>
                  <input
                    required
                    value={formState.rollNumber}
                    onChange={(e) => setFormState({ ...formState, rollNumber: e.target.value })}
                    className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white font-serial focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-neutral-700 dark:text-neutral-300 font-semibold mb-1">
                    Course Name *
                  </label>
                  <select
                    value={formState.courseName}
                    onChange={(e) => setFormState({ ...formState, courseName: e.target.value })}
                    className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                  >
                    {DIPLOMA_COURSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-neutral-700 dark:text-neutral-300 font-semibold mb-1">
                    Status Category *
                  </label>
                  <select
                    value={formState.status}
                    onChange={(e) =>
                      setFormState({ ...formState, status: e.target.value as DiplomaStatus })
                    }
                    className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                  >
                    <option value="Exams Pending">Exams Pending (Upcoming Papers)</option>
                    <option value="Diploma Received">Diploma Received (Issued)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-neutral-700 dark:text-neutral-300 font-semibold mb-1">
                    Contact Number
                  </label>
                  <input
                    value={formState.contactNumber}
                    onChange={(e) =>
                      setFormState({ ...formState, contactNumber: e.target.value })
                    }
                    placeholder="+92 300 1234567"
                    className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white font-serial focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-neutral-700 dark:text-neutral-300 font-semibold mb-1">
                    Date (Exam / Issue)
                  </label>
                  <input
                    type="date"
                    value={formState.date}
                    onChange={(e) => setFormState({ ...formState, date: e.target.value })}
                    className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-neutral-700 dark:text-neutral-300 font-semibold mb-1">Remarks</label>
                  <input
                    value={formState.remarks}
                    onChange={(e) => setFormState({ ...formState, remarks: e.target.value })}
                    placeholder="Grade A+, Dispatch No..."
                    className="h-9 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 text-neutral-900 dark:text-white focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-200 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-9 px-4 rounded-md border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-md bg-neutral-900 text-white dark:bg-white dark:text-black font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200 cursor-pointer"
                >
                  {editingId ? 'Update Record' : 'Save Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Auto Extract Modal */}
      {extractModalOpen && (
        <div className="no-print fixed inset-0 z-50 bg-black/60 dark:bg-black/80 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl w-full max-w-xl overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                Auto Data Extractor (File / Text)
              </h3>
              <button
                type="button"
                onClick={() => setExtractModalOpen(false)}
                className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <p className="text-neutral-600 dark:text-neutral-400">
                Choose a text/CSV/document file or paste student details below to parse fields automatically.
              </p>

              <button
                type="button"
                onClick={() => extractFileRef.current?.click()}
                className="w-full border border-dashed border-neutral-400 dark:border-neutral-600 bg-white dark:bg-black hover:bg-neutral-100 dark:hover:bg-neutral-900 rounded-lg p-6 text-center cursor-pointer transition-colors"
              >
                <Upload className="w-5 h-5 text-neutral-700 dark:text-neutral-300 mx-auto mb-2" />
                <div className="font-semibold text-neutral-900 dark:text-white">Click to Choose File</div>
                <div className="text-[11px] text-neutral-500 dark:text-neutral-500 mt-1">
                  Supports .txt, .csv, image, or PDF filenames
                </div>
              </button>
              <input
                ref={extractFileRef}
                type="file"
                accept="image/*,.pdf,.csv,.txt"
                className="hidden"
                onChange={handleExtractFile}
              />

              <div className="space-y-2 border-t border-neutral-200 dark:border-neutral-800 pt-3">
                <label className="block font-semibold text-neutral-700 dark:text-neutral-300">
                  Or Paste Document Text Directly
                </label>
                <textarea
                  rows={4}
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder={'Student Name: Kashif Mehmood\nFather Name: Mehmood Ahmed\nRoll No: AKIT-2026-GD-142\nCourse: Graphic Design & UI/UX\nStatus: Diploma Received'}
                  className="w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black p-3 text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-600 focus:border-neutral-900 dark:focus:border-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleParseText}
                  className="h-9 px-4 rounded-md bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-900 dark:text-white font-semibold cursor-pointer"
                >
                  Parse Pasted Text
                </button>
              </div>

              {candidate && (
                <div className="bg-neutral-100 dark:bg-black border border-neutral-300 dark:border-neutral-700 rounded-lg p-4 space-y-1.5 text-neutral-800 dark:text-neutral-200">
                  <div className="font-bold text-neutral-900 dark:text-white mb-1">Extracted Preview:</div>
                  <div>
                    <span className="text-neutral-500 dark:text-neutral-500">Name:</span> {candidate.name}
                  </div>
                  <div>
                    <span className="text-neutral-500 dark:text-neutral-500">Father:</span> {candidate.fatherName}
                  </div>
                  <div>
                    <span className="text-neutral-500 dark:text-neutral-500">Roll No:</span>{' '}
                    <span className="font-serial">{candidate.rollNumber}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 dark:text-neutral-500">Course:</span> {candidate.courseName}
                  </div>
                  <div>
                    <span className="text-neutral-500 dark:text-neutral-500">Status:</span> {candidate.status}
                  </div>
                  <div>
                    <span className="text-neutral-500 dark:text-neutral-500">Date:</span> {candidate.date}
                  </div>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleSaveExtracted}
                      className="h-9 px-4 rounded-md bg-neutral-900 text-white dark:bg-white dark:text-black font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200 cursor-pointer"
                    >
                      Save to Diploma Records
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
