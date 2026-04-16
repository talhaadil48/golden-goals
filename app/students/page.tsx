"use client";

import { useState, useEffect, useRef, startTransition } from "react";
import AuthGuard from "../components/AuthGuard";
import Navbar from "../components/Navbar";
import {
  getStudents,
  addStudent,
  deleteStudent,
  generateId,
} from "../lib/storage";
import type { Student } from "../lib/types";
import {
  ALL_SUBJECTS,
  PACKAGE_LABELS,
  type SubjectType,
  type PackageType,
} from "../lib/types";

const EMPTY_FORM = {
  parentName: "",
  parentPhone: "",
  parentAddress: "",
  childName: "",
  childAge: "",
  childDob: "",
  schoolName: "",
  subjects: [] as SubjectType[],
  package: "" as PackageType | "",
  image: "",
};

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    startTransition(() => setStudents(getStudents()));
  }, []);

  const reload = () =>
    startTransition(() => setStudents(getStudents()));

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      setImagePreview(result);
      setForm((f) => ({ ...f, image: result }));
    };
    reader.readAsDataURL(file);
  };

  const toggleSubject = (sub: SubjectType) => {
    setForm((f) => ({
      ...f,
      subjects: f.subjects.includes(sub)
        ? f.subjects.filter((s) => s !== sub)
        : [...f.subjects, sub],
    }));
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.parentName.trim()) errs.parentName = "Required";
    if (!form.parentPhone.trim()) errs.parentPhone = "Required";
    if (!form.parentAddress.trim()) errs.parentAddress = "Required";
    if (!form.childName.trim()) errs.childName = "Required";
    if (!form.childAge) {
      errs.childAge = "Valid age required";
    } else {
      const age = Number(form.childAge);
      if (isNaN(age) || age < 1) errs.childAge = "Valid age required";
    }
    if (!form.childDob) errs.childDob = "Required";
    if (!form.schoolName.trim()) errs.schoolName = "Required";
    if (form.subjects.length !== 3)
      errs.subjects = "Exactly 3 subjects must be selected";
    if (!form.package) errs.package = "Required";
    return errs;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    const student: Student = {
      id: generateId(),
      parentName: form.parentName.trim(),
      parentPhone: form.parentPhone.trim(),
      parentAddress: form.parentAddress.trim(),
      childName: form.childName.trim(),
      childAge: Number(form.childAge),
      childDob: form.childDob,
      schoolName: form.schoolName.trim(),
      subjects: form.subjects as SubjectType[],
      package: form.package as PackageType,
      image: form.image,
      createdAt: new Date().toISOString(),
    };
    addStudent(student);
    reload();
    setForm(EMPTY_FORM);
    setImagePreview("");
    setErrors({});
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    deleteStudent(id);
    reload();
    setDeleteConfirm(null);
  };

  return (
    <AuthGuard>
      <div className="min-h-screen" style={{ background: "#F7F9F9" }}>
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-text-dark">Students</h1>
              <p className="text-text-medium text-sm mt-1">
                {students.length} registered student{students.length !== 1 ? "s" : ""}
              </p>
            </div>
            <button
              onClick={() => {
                setShowForm(true);
                setForm(EMPTY_FORM);
                setImagePreview("");
                setErrors({});
              }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200"
              style={{
                background: "linear-gradient(135deg,#6EC1C3 0%,#5AB0B2 100%)",
                boxShadow:
                  "0 4px 14px rgba(110,193,195,0.40), 3px 3px 6px #d0d6d8,-2px -2px 6px #ffffff",
              }}
            >
              <span className="text-lg leading-none">+</span> Add Student
            </button>
          </div>

          {/* Student grid */}
          {students.length === 0 ? (
            <div
              className="rounded-2xl p-12 text-center"
              style={{
                background: "rgba(255,255,255,0.7)",
                backdropFilter: "blur(16px)",
                border: "1px solid #E0E6E8",
              }}
            >
              <p className="text-5xl mb-4">👤</p>
              <p className="text-text-medium font-medium text-lg">
                No students yet
              </p>
              <p className="text-text-muted text-sm mt-1">
                Click &ldquo;Add Student&rdquo; to create the first profile.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {students.map((student) => (
                <StudentCard
                  key={student.id}
                  student={student}
                  onDelete={() => setDeleteConfirm(student.id)}
                />
              ))}
            </div>
          )}
        </main>

        {/* Add student form modal */}
        {showForm && (
          <Modal onClose={() => setShowForm(false)} title="Create Student Profile">
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              {/* Parent details */}
              <Section title="Parent Details" icon="👨‍👩‍👧">
                <Field label="Full Name" error={errors.parentName}>
                  <Input
                    value={form.parentName}
                    onChange={(v) => setForm((f) => ({ ...f, parentName: v }))}
                    placeholder="Parent full name"
                  />
                </Field>
                <Field label="Phone Number" error={errors.parentPhone}>
                  <Input
                    value={form.parentPhone}
                    onChange={(v) => setForm((f) => ({ ...f, parentPhone: v }))}
                    placeholder="+971 ..."
                    type="tel"
                  />
                </Field>
                <Field label="Address" error={errors.parentAddress}>
                  <Input
                    value={form.parentAddress}
                    onChange={(v) => setForm((f) => ({ ...f, parentAddress: v }))}
                    placeholder="Home address"
                  />
                </Field>
              </Section>

              {/* Child details */}
              <Section title="Child Details" icon="🧒">
                <Field label="Full Name" error={errors.childName}>
                  <Input
                    value={form.childName}
                    onChange={(v) => setForm((f) => ({ ...f, childName: v }))}
                    placeholder="Child full name"
                  />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Age" error={errors.childAge}>
                    <Input
                      value={form.childAge}
                      onChange={(v) => setForm((f) => ({ ...f, childAge: v }))}
                      placeholder="Age"
                      type="number"
                    />
                  </Field>
                  <Field label="Date of Birth" error={errors.childDob}>
                    <Input
                      value={form.childDob}
                      onChange={(v) => setForm((f) => ({ ...f, childDob: v }))}
                      type="date"
                    />
                  </Field>
                </div>
                <Field label="School Name" error={errors.schoolName}>
                  <Input
                    value={form.schoolName}
                    onChange={(v) => setForm((f) => ({ ...f, schoolName: v }))}
                    placeholder="School name"
                  />
                </Field>
              </Section>

              {/* Subjects */}
              <Section title="Subjects (select exactly 3)" icon="📚">
                <div className="flex flex-wrap gap-2">
                  {ALL_SUBJECTS.map((sub) => {
                    const selected = form.subjects.includes(sub);
                    return (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => toggleSubject(sub)}
                        className="px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200"
                        style={
                          selected
                            ? {
                                background:
                                  "linear-gradient(135deg,#6EC1C3,#5AB0B2)",
                                color: "#fff",
                                boxShadow:
                                  "inset 2px 2px 5px rgba(0,0,0,0.12)",
                              }
                            : {
                                background: "#F7F9F9",
                                color: "#5F6B6F",
                                border: "1.5px solid #E0E6E8",
                                boxShadow:
                                  "3px 3px 6px #d0d6d8,-3px -3px 6px #ffffff",
                              }
                        }
                      >
                        {sub}
                      </button>
                    );
                  })}
                </div>
                {errors.subjects && (
                  <p className="text-xs mt-1" style={{ color: "#C0392B" }}>
                    {errors.subjects}
                  </p>
                )}
              </Section>

              {/* Package */}
              <Section title="Package" icon="📦">
                <div className="flex flex-col gap-2">
                  {(Object.entries(PACKAGE_LABELS) as [PackageType, string][]).map(
                    ([key, label]) => (
                      <label
                        key={key}
                        className="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200"
                        style={
                          form.package === key
                            ? {
                                background: "#6EC1C320",
                                border: "1.5px solid #6EC1C3",
                              }
                            : {
                                background: "#F7F9F9",
                                border: "1.5px solid #E0E6E8",
                                boxShadow:
                                  "2px 2px 5px #d0d6d8,-2px -2px 5px #ffffff",
                              }
                        }
                      >
                        <input
                          type="radio"
                          name="package"
                          value={key}
                          checked={form.package === key}
                          onChange={() =>
                            setForm((f) => ({ ...f, package: key }))
                          }
                          className="accent-primary"
                        />
                        <span className="text-sm font-medium text-text-dark">
                          {label}
                        </span>
                      </label>
                    )
                  )}
                </div>
                {errors.package && (
                  <p className="text-xs mt-1" style={{ color: "#C0392B" }}>
                    {errors.package}
                  </p>
                )}
              </Section>

              {/* Image upload */}
              <Section title="Child Photo" icon="📷">
                <div className="flex items-center gap-4">
                  {imagePreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-20 h-20 rounded-2xl object-cover border-2 border-primary-light"
                    />
                  ) : (
                    <div
                      className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl"
                      style={{
                        background: "#F4EFE6",
                        border: "2px dashed #E0E6E8",
                      }}
                    >
                      👤
                    </div>
                  )}
                  <div>
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="px-4 py-2 rounded-xl text-sm font-medium text-text-medium transition-all"
                      style={{
                        background: "#F7F9F9",
                        border: "1.5px solid #E0E6E8",
                        boxShadow:
                          "3px 3px 6px #d0d6d8,-3px -3px 6px #ffffff",
                      }}
                    >
                      {imagePreview ? "Change Photo" : "Upload Photo"}
                    </button>
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageChange}
                    />
                    <p className="text-xs text-text-muted mt-1">
                      JPG, PNG up to 5 MB
                    </p>
                  </div>
                </div>
              </Section>

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 py-3 rounded-xl text-sm font-medium text-text-medium transition-all"
                  style={{
                    background: "#F7F9F9",
                    border: "1.5px solid #E0E6E8",
                    boxShadow: "3px 3px 6px #d0d6d8,-3px -3px 6px #ffffff",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl text-sm font-semibold text-white transition-all"
                  style={{
                    background:
                      "linear-gradient(135deg,#6EC1C3 0%,#5AB0B2 100%)",
                    boxShadow:
                      "0 4px 14px rgba(110,193,195,0.40)",
                  }}
                >
                  Save Student
                </button>
              </div>
            </form>
          </Modal>
        )}

        {/* Delete confirm modal */}
        {deleteConfirm && (
          <Modal
            onClose={() => setDeleteConfirm(null)}
            title="Delete Student"
          >
            <p className="text-text-medium text-sm mb-6">
              Are you sure you want to delete this student profile? This will
              also remove all associated schedule entries. This action cannot
              be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-3 rounded-xl text-sm font-medium text-text-medium transition-all"
                style={{
                  background: "#F7F9F9",
                  border: "1.5px solid #E0E6E8",
                  boxShadow: "3px 3px 6px #d0d6d8,-3px -3px 6px #ffffff",
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 py-3 rounded-xl text-sm font-semibold text-white transition-all"
                style={{
                  background: "linear-gradient(135deg,#e74c3c,#c0392b)",
                  boxShadow: "0 4px 14px rgba(231,76,60,0.35)",
                }}
              >
                Delete
              </button>
            </div>
          </Modal>
        )}
      </div>
    </AuthGuard>
  );
}

// ── Student card ──────────────────────────────────────────────────────────────

function StudentCard({
  student,
  onDelete,
}: {
  student: Student;
  onDelete: () => void;
}) {
  return (
    <div
      className="rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1"
      style={{
        background: "rgba(255,255,255,0.82)",
        backdropFilter: "blur(16px)",
        border: "1px solid #E0E6E8",
        boxShadow: "0 4px 24px rgba(110,193,195,0.10)",
      }}
    >
      {/* Card top */}
      <div
        className="h-20 relative"
        style={{
          background: "linear-gradient(135deg,#6EC1C3 0%,#9FD6D7 50%,#D9A441 100%)",
        }}
      />
      {/* Avatar */}
      <div className="px-5 -mt-10 flex items-end justify-between mb-3">
        {student.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={student.image}
            alt={student.childName}
            className="w-16 h-16 rounded-2xl object-cover border-2 border-white shadow-md"
          />
        ) : (
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-bold text-2xl border-2 border-white shadow-md"
            style={{ background: "linear-gradient(135deg,#6EC1C3,#5AB0B2)" }}
          >
            {student.childName.charAt(0).toUpperCase()}
          </div>
        )}
        <button
          onClick={onDelete}
          title="Delete student"
          className="mb-1 w-8 h-8 rounded-xl flex items-center justify-center text-sm transition-all"
          style={{
            background: "#F7F9F9",
            border: "1px solid #E0E6E8",
            color: "#e74c3c",
            boxShadow: "2px 2px 4px #d0d6d8,-2px -2px 4px #ffffff",
          }}
        >
          ✕
        </button>
      </div>

      <div className="px-5 pb-5">
        <h3 className="font-bold text-text-dark text-base">
          {student.childName}
        </h3>
        <p className="text-text-muted text-xs mt-0.5">
          Age {student.childAge} · {student.schoolName}
        </p>

        {/* Subjects */}
        <div className="flex flex-wrap gap-1 mt-3">
          {student.subjects.map((sub) => (
            <span
              key={sub}
              className="text-xs px-2 py-0.5 rounded-full font-medium"
              style={{
                background: "#EBC67A30",
                color: "#C89232",
                border: "1px solid #EBC67A",
              }}
            >
              {sub}
            </span>
          ))}
        </div>

        {/* Package */}
        <div className="mt-3 flex items-center gap-2">
          <span
            className="text-xs px-2.5 py-1 rounded-lg font-medium"
            style={{ background: "#6EC1C320", color: "#5AB0B2" }}
          >
            {PACKAGE_LABELS[student.package]}
          </span>
        </div>

        {/* Parent */}
        <div
          className="mt-3 pt-3 text-xs text-text-muted"
          style={{ borderTop: "1px solid #EEF2F3" }}
        >
          <p>👨‍👩‍👧 {student.parentName}</p>
          <p className="mt-0.5">📞 {student.parentPhone}</p>
        </div>
      </div>
    </div>
  );
}

// ── Reusable form components ──────────────────────────────────────────────────

function Modal({
  children,
  onClose,
  title,
}: {
  children: React.ReactNode;
  onClose: () => void;
  title: string;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(31,42,46,0.50)", backdropFilter: "blur(4px)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-lg rounded-3xl overflow-hidden"
        style={{
          background: "rgba(255,255,255,0.95)",
          backdropFilter: "blur(24px)",
          border: "1px solid rgba(255,255,255,0.6)",
          boxShadow: "0 16px 60px rgba(31,42,46,0.25)",
        }}
      >
        {/* Modal header */}
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{
            borderBottom: "1px solid #EEF2F3",
            background: "linear-gradient(135deg,#6EC1C308,#D9A44108)",
          }}
        >
          <h2 className="text-base font-bold text-text-dark">{title}</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-text-muted hover:text-text-dark transition-colors"
            style={{
              background: "#F7F9F9",
              border: "1px solid #E0E6E8",
              boxShadow: "2px 2px 4px #d0d6d8,-2px -2px 4px #ffffff",
            }}
          >
            ✕
          </button>
        </div>
        {/* Scrollable body */}
        <div className="px-6 py-5 max-h-[75vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="rounded-2xl p-4"
      style={{
        background: "#F7F9F9",
        border: "1px solid #EEF2F3",
        boxShadow: "inset 2px 2px 5px #d0d6d8, inset -2px -2px 5px #ffffff",
      }}
    >
      <p className="text-xs font-semibold text-text-medium mb-3 uppercase tracking-wider flex items-center gap-1.5">
        <span>{icon}</span> {title}
      </p>
      <div className="flex flex-col gap-3">{children}</div>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-text-medium">{label}</label>
      {children}
      {error && (
        <p className="text-xs" style={{ color: "#C0392B" }}>
          {error}
        </p>
      )}
    </div>
  );
}

function Input({
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full px-3 py-2.5 rounded-xl text-sm text-text-dark placeholder:text-text-muted outline-none transition-all"
      style={{
        background: "#FFFFFF",
        border: "1.5px solid #E0E6E8",
        boxShadow: "inset 2px 2px 4px #d0d6d8, inset -2px -2px 4px #ffffff",
      }}
      onFocus={(e) => {
        e.currentTarget.style.borderColor = "#6EC1C3";
      }}
      onBlur={(e) => {
        e.currentTarget.style.borderColor = "#E0E6E8";
      }}
    />
  );
}
