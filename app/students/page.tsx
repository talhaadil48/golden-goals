'use client';

import { useRef, useState } from 'react';
import AuthGuard from '../components/AuthGuard';
import Navbar from '../components/Navbar';
import Image from 'next/image';

const SUBJECTS = ['Math', 'Arabic', 'English'];
const PACKAGES = [
  { label: '1 Week – 100 AED', value: '1 Week – 100 AED' },
  { label: '4 Weeks – 350 AED', value: '4 Weeks – 350 AED' },
  { label: '8 Weeks – 650 AED', value: '8 Weeks – 650 AED' },
];

interface Student {
  id: string;
  parentName: string;
  parentPhone: string;
  parentAddress: string;
  childName: string;
  age: number;
  dob: string;
  school: string;
  subjects: string[];
  package: string;
  photo: string | null;
}

function generateId() {
  return crypto.randomUUID();
}

function loadStudents(): Student[] {
  if (typeof window === 'undefined') return [];
  const saved = localStorage.getItem('students');
  return saved ? (JSON.parse(saved) as Student[]) : [];
}

function StudentCard({ student, onDelete }: { student: Student; onDelete: (id: string) => void }) {
  return (
    <div className="bg-white border border-[#E0E6E8] rounded-2xl shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      {/* Top banner */}
      <div className="h-2 bg-[#6EC1C3]" />
      <div className="p-5">
        <div className="flex items-start gap-4">
          {/* Photo */}
          <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#F4EFE6] flex items-center justify-center flex-shrink-0 border border-[#E0E6E8]">
            {student.photo ? (
              <Image src={student.photo} alt={student.childName} width={64} height={64} className="object-cover w-full h-full" unoptimized />
            ) : (
              <span className="text-3xl">👦</span>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-[#1F2A2E] text-base truncate">{student.childName}</h3>
            <p className="text-[#9AA5A9] text-xs mt-0.5">Age: {student.age} • {student.school}</p>
            <div className="flex flex-wrap gap-1 mt-2">
              {student.subjects.map((s) => (
                <span key={s} className="text-xs px-2 py-0.5 rounded-full bg-[#9FD6D7]/20 text-[#5AB0B2] font-medium border border-[#9FD6D7]/40">
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Package */}
        <div className="mt-4 flex items-center justify-between">
          <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[#EBC67A]/20 text-[#C89232] border border-[#EBC67A]/40">
            {student.package}
          </span>
          <button
            onClick={() => onDelete(student.id)}
            className="text-xs text-red-400 hover:text-red-600 transition-colors font-medium"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}

function StudentsContent() {
  const [students, setStudents] = useState<Student[]>(loadStudents);
  const [showForm, setShowForm] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form state
  const [form, setForm] = useState({
    parentName: '',
    parentPhone: '',
    parentAddress: '',
    childName: '',
    age: '',
    dob: '',
    school: '',
    subjects: [] as string[],
    package: '',
    photo: null as string | null,
  });

  function saveStudents(list: Student[]) {
    setStudents(list);
    localStorage.setItem('students', JSON.stringify(list));
  }

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setForm((f) => ({ ...f, photo: ev.target?.result as string }));
    };
    reader.readAsDataURL(file);
  }

  function toggleSubject(subj: string) {
    setForm((f) => {
      const has = f.subjects.includes(subj);
      if (has) return { ...f, subjects: f.subjects.filter((s) => s !== subj) };
      if (f.subjects.length >= 3) return f; // max 3
      return { ...f, subjects: [...f.subjects, subj] };
    });
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!form.parentName.trim()) e.parentName = 'Required';
    if (!form.parentPhone.trim()) e.parentPhone = 'Required';
    if (!form.parentAddress.trim()) e.parentAddress = 'Required';
    if (!form.childName.trim()) e.childName = 'Required';
    if (!form.age || isNaN(Number(form.age)) || Number(form.age) <= 0) e.age = 'Enter valid age';
    if (!form.dob) e.dob = 'Required';
    if (!form.school.trim()) e.school = 'Required';
    if (form.subjects.length !== 3) e.subjects = 'Exactly 3 subjects must be selected';
    if (!form.package) e.package = 'Select a package';
    return e;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});

    const student: Student = {
      id: generateId(),
      parentName: form.parentName.trim(),
      parentPhone: form.parentPhone.trim(),
      parentAddress: form.parentAddress.trim(),
      childName: form.childName.trim(),
      age: Number(form.age),
      dob: form.dob,
      school: form.school.trim(),
      subjects: form.subjects,
      package: form.package,
      photo: form.photo,
    };

    saveStudents([...students, student]);
    setShowForm(false);
    resetForm();
  }

  function resetForm() {
    setForm({
      parentName: '', parentPhone: '', parentAddress: '',
      childName: '', age: '', dob: '', school: '',
      subjects: [], package: '', photo: null,
    });
    setErrors({});
  }

  function handleDelete(id: string) {
    saveStudents(students.filter((s) => s.id !== id));
  }

  return (
    <div className="min-h-screen bg-[#F7F9F9]">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-[#1F2A2E]">Students</h1>
            <p className="text-[#5F6B6F] text-sm mt-1">{students.length} student{students.length !== 1 ? 's' : ''} registered</p>
          </div>
          <button
            onClick={() => { setShowForm(!showForm); resetForm(); }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6EC1C3] hover:bg-[#5AB0B2] text-white font-medium text-sm transition-colors shadow-sm"
          >
            {showForm ? '✕ Cancel' : '+ Add Student'}
          </button>
        </div>

        {/* Create Form */}
        {showForm && (
          <div className="bg-white border border-[#E0E6E8] rounded-2xl shadow-sm mb-8 overflow-hidden">
            <div className="bg-[#6EC1C3]/10 border-b border-[#E0E6E8] px-6 py-4">
              <h2 className="font-semibold text-[#1F2A2E] text-lg">New Student Profile</h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-8">
              {/* Parent Details */}
              <section>
                <h3 className="text-sm font-semibold text-[#6EC1C3] uppercase tracking-widest mb-4">
                  Parent Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Full Name" error={errors.parentName}>
                    <input
                      type="text" value={form.parentName}
                      onChange={(e) => setForm((f) => ({ ...f, parentName: e.target.value }))}
                      placeholder="Parent full name"
                      className={inputCls(errors.parentName)}
                    />
                  </FormField>
                  <FormField label="Phone Number" error={errors.parentPhone}>
                    <input
                      type="tel" value={form.parentPhone}
                      onChange={(e) => setForm((f) => ({ ...f, parentPhone: e.target.value }))}
                      placeholder="+971 XX XXX XXXX"
                      className={inputCls(errors.parentPhone)}
                    />
                  </FormField>
                  <FormField label="Address" error={errors.parentAddress} className="sm:col-span-2">
                    <input
                      type="text" value={form.parentAddress}
                      onChange={(e) => setForm((f) => ({ ...f, parentAddress: e.target.value }))}
                      placeholder="Home address"
                      className={inputCls(errors.parentAddress)}
                    />
                  </FormField>
                </div>
              </section>

              {/* Child Details */}
              <section>
                <h3 className="text-sm font-semibold text-[#6EC1C3] uppercase tracking-widest mb-4">
                  Child Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Full Name" error={errors.childName}>
                    <input
                      type="text" value={form.childName}
                      onChange={(e) => setForm((f) => ({ ...f, childName: e.target.value }))}
                      placeholder="Child's full name"
                      className={inputCls(errors.childName)}
                    />
                  </FormField>
                  <FormField label="Age" error={errors.age}>
                    <input
                      type="number" min={1} max={18} value={form.age}
                      onChange={(e) => setForm((f) => ({ ...f, age: e.target.value }))}
                      placeholder="Age"
                      className={inputCls(errors.age)}
                    />
                  </FormField>
                  <FormField label="Date of Birth" error={errors.dob}>
                    <input
                      type="date" value={form.dob}
                      onChange={(e) => setForm((f) => ({ ...f, dob: e.target.value }))}
                      className={inputCls(errors.dob)}
                    />
                  </FormField>
                  <FormField label="School Name" error={errors.school}>
                    <input
                      type="text" value={form.school}
                      onChange={(e) => setForm((f) => ({ ...f, school: e.target.value }))}
                      placeholder="School name"
                      className={inputCls(errors.school)}
                    />
                  </FormField>
                </div>
              </section>

              {/* Subjects */}
              <section>
                <h3 className="text-sm font-semibold text-[#6EC1C3] uppercase tracking-widest mb-1">
                  Subjects <span className="text-red-400 normal-case">* select exactly 3</span>
                </h3>
                <div className="flex gap-3 mt-3">
                  {SUBJECTS.map((subj) => {
                    const selected = form.subjects.includes(subj);
                    return (
                      <button
                        key={subj} type="button"
                        onClick={() => toggleSubject(subj)}
                        className={`px-5 py-2.5 rounded-xl text-sm font-medium border-2 transition-all ${
                          selected
                            ? 'bg-[#6EC1C3] border-[#6EC1C3] text-white shadow-sm'
                            : 'bg-white border-[#E0E6E8] text-[#5F6B6F] hover:border-[#6EC1C3]'
                        }`}
                      >
                        {subj}
                      </button>
                    );
                  })}
                </div>
                {errors.subjects && (
                  <p className="text-red-500 text-xs mt-1.5">{errors.subjects}</p>
                )}
              </section>

              {/* Package */}
              <section>
                <h3 className="text-sm font-semibold text-[#6EC1C3] uppercase tracking-widest mb-4">
                  Package Selection
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {PACKAGES.map((pkg) => {
                    const selected = form.package === pkg.value;
                    return (
                      <button
                        key={pkg.value} type="button"
                        onClick={() => setForm((f) => ({ ...f, package: pkg.value }))}
                        className={`p-4 rounded-xl border-2 text-sm font-medium transition-all text-left ${
                          selected
                            ? 'bg-[#D9A441]/10 border-[#D9A441] text-[#C89232]'
                            : 'bg-white border-[#E0E6E8] text-[#5F6B6F] hover:border-[#D9A441]'
                        }`}
                      >
                        {pkg.label}
                      </button>
                    );
                  })}
                </div>
                {errors.package && (
                  <p className="text-red-500 text-xs mt-1.5">{errors.package}</p>
                )}
              </section>

              {/* Photo Upload */}
              <section>
                <h3 className="text-sm font-semibold text-[#6EC1C3] uppercase tracking-widest mb-4">
                  Child Photo (optional)
                </h3>
                <div className="flex items-center gap-4">
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="w-20 h-20 rounded-xl border-2 border-dashed border-[#E0E6E8] bg-[#F7F9F9] flex items-center justify-center cursor-pointer hover:border-[#6EC1C3] transition-colors overflow-hidden"
                  >
                    {form.photo ? (
                      <Image src={form.photo} alt="Preview" width={80} height={80} className="object-cover w-full h-full" unoptimized />
                    ) : (
                      <span className="text-3xl text-[#9AA5A9]">📷</span>
                    )}
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-sm text-[#6EC1C3] hover:text-[#5AB0B2] font-medium transition-colors"
                    >
                      {form.photo ? 'Change Photo' : 'Upload Photo'}
                    </button>
                    <p className="text-xs text-[#9AA5A9] mt-1">JPG, PNG up to 5MB</p>
                  </div>
                  <input
                    ref={fileInputRef} type="file" accept="image/*"
                    className="hidden" onChange={handlePhotoChange}
                  />
                </div>
              </section>

              {/* Submit */}
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-[#6EC1C3] hover:bg-[#5AB0B2] text-white font-semibold text-sm transition-colors shadow-sm"
                >
                  Save Student
                </button>
                <button
                  type="button"
                  onClick={() => { setShowForm(false); resetForm(); }}
                  className="px-6 py-3 rounded-xl border border-[#E0E6E8] text-[#5F6B6F] hover:bg-[#F4EFE6] font-medium text-sm transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Student Grid */}
        {students.length === 0 ? (
          <div className="bg-white border border-[#E0E6E8] rounded-2xl shadow-sm p-12 text-center">
            <span className="text-5xl block mb-4">👤</span>
            <p className="text-[#9AA5A9] text-sm">No students yet. Click &quot;Add Student&quot; to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {students.map((student) => (
              <StudentCard key={student.id} student={student} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function FormField({
  label, error, children, className = '',
}: {
  label: string; error?: string; children: React.ReactNode; className?: string;
}) {
  return (
    <div className={className}>
      <label className="block text-sm font-medium text-[#5F6B6F] mb-1.5">{label}</label>
      {children}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}

function inputCls(error?: string) {
  return `w-full px-4 py-2.5 rounded-xl border ${
    error ? 'border-red-400 bg-red-50' : 'border-[#E0E6E8] bg-[#F7F9F9]'
  } text-[#1F2A2E] placeholder-[#9AA5A9] focus:outline-none focus:border-[#6EC1C3] focus:ring-2 focus:ring-[#6EC1C3]/20 transition-all text-sm`;
}

export default function StudentsPage() {
  return (
    <AuthGuard>
      <StudentsContent />
    </AuthGuard>
  );
}
