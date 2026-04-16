"use client";

import { useState, useEffect, startTransition } from "react";
import AuthGuard from "../components/AuthGuard";
import Navbar from "../components/Navbar";
import {
  getStudents,
  getScheduleForDate,
  isSlotBooked,
  addScheduleEntry,
  deleteScheduleEntry,
  generateId,
  getTodayStr,
} from "../lib/storage";
import type { Student, ScheduleEntry } from "../lib/types";
import {
  TIME_SLOTS,
  formatTime,
  PACKAGE_LABELS,
} from "../lib/types";

export default function SchedulePage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedDate, setSelectedDate] = useState(getTodayStr());
  const [dayEntries, setDayEntries] = useState<ScheduleEntry[]>([]);
  const [bookingSlot, setBookingSlot] = useState<string | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [confirmModal, setConfirmModal] = useState<{
    entry: ScheduleEntry;
    student: Student;
  } | null>(null);
  const [unassignConfirm, setUnassignConfirm] = useState<string | null>(null);
  const [policyOpen, setPolicyOpen] = useState(false);

  useEffect(() => {
    startTransition(() => setStudents(getStudents()));
  }, []);

  useEffect(() => {
    startTransition(() => setDayEntries(getScheduleForDate(selectedDate)));
  }, [selectedDate]);

  const reloadDay = () =>
    startTransition(() => setDayEntries(getScheduleForDate(selectedDate)));

  const getEntryForSlot = (time: string) =>
    dayEntries.find((e) => e.time === time);

  const getStudentById = (id: string) =>
    students.find((s) => s.id === id);

  const handleBook = () => {
    if (!bookingSlot || !selectedStudentId) return;
    if (isSlotBooked(selectedDate, bookingSlot)) return;
    const student = getStudentById(selectedStudentId);
    if (!student) return;

    const entry: ScheduleEntry = {
      id: generateId(),
      date: selectedDate,
      time: bookingSlot,
      studentId: selectedStudentId,
      createdAt: new Date().toISOString(),
    };
    addScheduleEntry(entry);
    reloadDay();
    setConfirmModal({ entry, student });
    setBookingSlot(null);
    setSelectedStudentId("");
  };

  const handleUnassign = (entryId: string) => {
    deleteScheduleEntry(entryId);
    reloadDay();
    setUnassignConfirm(null);
  };

  return (
    <AuthGuard>
      <div className="min-h-screen" style={{ background: "#F7F9F9" }}>
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Page header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-bold text-text-dark">Schedule</h1>
              <p className="text-text-medium text-sm mt-1">
                Assign students to time slots
              </p>
            </div>
            <button
              onClick={() => setPolicyOpen(true)}
              className="self-start sm:self-auto flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-secondary-dark transition-all"
              style={{
                background: "#EBC67A20",
                border: "1.5px solid #EBC67A",
                boxShadow: "3px 3px 6px #d0d6d8,-3px -3px 6px #ffffff",
              }}
            >
              🔔 Reminder &amp; Policy
            </button>
          </div>

          {/* Date selector */}
          <div
            className="rounded-2xl p-5 mb-6"
            style={{
              background: "rgba(255,255,255,0.80)",
              backdropFilter: "blur(16px)",
              border: "1px solid #E0E6E8",
              boxShadow: "0 4px 20px rgba(110,193,195,0.08)",
            }}
          >
            <label className="text-sm font-semibold text-text-dark block mb-2">
              Select Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-4 py-2.5 rounded-xl text-sm text-text-dark outline-none transition-all"
              style={{
                background: "#F7F9F9",
                border: "1.5px solid #E0E6E8",
                boxShadow:
                  "inset 2px 2px 5px #d0d6d8, inset -2px -2px 5px #ffffff",
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = "#6EC1C3";
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = "#E0E6E8";
              }}
            />
            <p className="text-xs text-text-muted mt-2">
              {dayEntries.length} slot{dayEntries.length !== 1 ? "s" : ""} booked on{" "}
              {new Date(selectedDate + "T00:00:00").toLocaleDateString("en-AE", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>

          {students.length === 0 ? (
            <div
              className="rounded-2xl p-10 text-center"
              style={{
                background: "rgba(255,255,255,0.7)",
                backdropFilter: "blur(16px)",
                border: "1px solid #E0E6E8",
              }}
            >
              <p className="text-4xl mb-3">⚠️</p>
              <p className="text-text-dark font-semibold">No students registered</p>
              <p className="text-text-muted text-sm mt-1">
                Please add students first before scheduling.
              </p>
              <a
                href="/students"
                className="inline-block mt-4 text-sm font-medium text-primary underline underline-offset-2"
              >
                Go to Students →
              </a>
            </div>
          ) : (
            <>
              {/* Time slot grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {TIME_SLOTS.map((time) => {
                  const entry = getEntryForSlot(time);
                  const student = entry ? getStudentById(entry.studentId) : null;
                  const isBooked = !!entry;
                  const isActive = bookingSlot === time;

                  return (
                    <div
                      key={time}
                      className="rounded-2xl overflow-hidden transition-all duration-300"
                      style={{
                        background: isBooked
                          ? "rgba(110,193,195,0.10)"
                          : isActive
                          ? "rgba(217,164,65,0.08)"
                          : "rgba(255,255,255,0.80)",
                        backdropFilter: "blur(16px)",
                        border: isBooked
                          ? "1.5px solid #6EC1C360"
                          : isActive
                          ? "1.5px solid #D9A44180"
                          : "1px solid #E0E6E8",
                        boxShadow: isBooked
                          ? "0 4px 16px rgba(110,193,195,0.14)"
                          : "0 4px 16px rgba(110,193,195,0.06)",
                      }}
                    >
                      {/* Slot header */}
                      <div
                        className="flex items-center justify-between px-4 py-3"
                        style={{
                          borderBottom: "1px solid #EEF2F3",
                          background: isBooked
                            ? "linear-gradient(90deg,#6EC1C315,transparent)"
                            : isActive
                            ? "linear-gradient(90deg,#D9A44115,transparent)"
                            : "transparent",
                        }}
                      >
                        <span className="font-semibold text-sm text-text-dark">
                          {formatTime(time)}
                        </span>
                        <span
                          className="text-xs px-2 py-0.5 rounded-full font-medium"
                          style={
                            isBooked
                              ? { background: "#6EC1C320", color: "#5AB0B2" }
                              : { background: "#F4EFE6", color: "#9AA5A9" }
                          }
                        >
                          {isBooked ? "Booked" : "Available"}
                        </span>
                      </div>

                      {/* Slot body */}
                      <div className="px-4 py-3">
                        {isBooked && student ? (
                          <>
                            <div className="flex items-center gap-3 mb-2">
                              {student.image ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={student.image}
                                  alt={student.childName}
                                  className="w-9 h-9 rounded-xl object-cover border border-primary-light"
                                />
                              ) : (
                                <div
                                  className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold"
                                  style={{
                                    background:
                                      "linear-gradient(135deg,#6EC1C3,#5AB0B2)",
                                  }}
                                >
                                  {student.childName.charAt(0).toUpperCase()}
                                </div>
                              )}
                              <div>
                                <p className="font-semibold text-text-dark text-sm">
                                  {student.childName}
                                </p>
                                <p className="text-xs text-text-muted">
                                  {student.schoolName}
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-1 mb-2">
                              {student.subjects.map((sub) => (
                                <span
                                  key={sub}
                                  className="text-xs px-1.5 py-0.5 rounded-full font-medium"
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

                            <p className="text-xs text-text-muted mb-3">
                              {PACKAGE_LABELS[student.package]}
                            </p>

                            <button
                              onClick={() => setUnassignConfirm(entry.id)}
                              className="w-full py-1.5 rounded-xl text-xs font-medium text-text-muted transition-all hover:text-red-500 hover:border-red-300"
                              style={{
                                background: "#F7F9F9",
                                border: "1px solid #E0E6E8",
                                boxShadow:
                                  "2px 2px 4px #d0d6d8,-2px -2px 4px #ffffff",
                              }}
                            >
                              Unassign
                            </button>
                          </>
                        ) : isBooked ? (
                          <p className="text-sm text-text-muted">
                            Occupied – student not found
                          </p>
                        ) : isActive ? (
                          /* Booking form inline */
                          <div className="flex flex-col gap-2">
                            <select
                              value={selectedStudentId}
                              onChange={(e) =>
                                setSelectedStudentId(e.target.value)
                              }
                              className="w-full px-3 py-2 rounded-xl text-sm text-text-dark outline-none"
                              style={{
                                background: "#FFFFFF",
                                border: "1.5px solid #6EC1C3",
                                boxShadow:
                                  "inset 2px 2px 4px #d0d6d8, inset -2px -2px 4px #ffffff",
                              }}
                            >
                              <option value="">Select student…</option>
                              {students.map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.childName}
                                </option>
                              ))}
                            </select>
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  setBookingSlot(null);
                                  setSelectedStudentId("");
                                }}
                                className="flex-1 py-1.5 rounded-xl text-xs font-medium text-text-medium"
                                style={{
                                  background: "#F7F9F9",
                                  border: "1px solid #E0E6E8",
                                  boxShadow:
                                    "2px 2px 4px #d0d6d8,-2px -2px 4px #ffffff",
                                }}
                              >
                                Cancel
                              </button>
                              <button
                                onClick={handleBook}
                                disabled={!selectedStudentId}
                                className="flex-1 py-1.5 rounded-xl text-xs font-semibold text-white disabled:opacity-50"
                                style={{
                                  background:
                                    "linear-gradient(135deg,#D9A441,#C89232)",
                                  boxShadow:
                                    "0 3px 10px rgba(217,164,65,0.35)",
                                }}
                              >
                                Assign
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setBookingSlot(time);
                              setSelectedStudentId("");
                            }}
                            className="w-full py-2 rounded-xl text-sm font-medium text-text-medium hover:text-primary transition-all"
                            style={{
                              background: "#F7F9F9",
                              border: "1.5px dashed #E0E6E8",
                              boxShadow:
                                "2px 2px 5px #d0d6d8,-2px -2px 5px #ffffff",
                            }}
                          >
                            + Assign Student
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </main>

        {/* Booking confirmation modal */}
        {confirmModal && (
          <BookingConfirmModal
            entry={confirmModal.entry}
            student={confirmModal.student}
            onClose={() => setConfirmModal(null)}
          />
        )}

        {/* Unassign confirm */}
        {unassignConfirm && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{
              background: "rgba(31,42,46,0.50)",
              backdropFilter: "blur(4px)",
            }}
          >
            <div
              className="w-full max-w-sm rounded-3xl p-6"
              style={{
                background: "rgba(255,255,255,0.95)",
                backdropFilter: "blur(24px)",
                border: "1px solid rgba(255,255,255,0.6)",
                boxShadow: "0 16px 60px rgba(31,42,46,0.20)",
              }}
            >
              <p className="text-base font-bold text-text-dark mb-2">
                Unassign Slot?
              </p>
              <p className="text-sm text-text-medium mb-5">
                This will remove the student from this time slot.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setUnassignConfirm(null)}
                  className="flex-1 py-2.5 rounded-xl text-sm font-medium text-text-medium"
                  style={{
                    background: "#F7F9F9",
                    border: "1.5px solid #E0E6E8",
                    boxShadow: "3px 3px 6px #d0d6d8,-3px -3px 6px #ffffff",
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleUnassign(unassignConfirm)}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white"
                  style={{
                    background: "linear-gradient(135deg,#e74c3c,#c0392b)",
                    boxShadow: "0 4px 14px rgba(231,76,60,0.35)",
                  }}
                >
                  Unassign
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Policy modal */}
        {policyOpen && (
          <PolicyModal onClose={() => setPolicyOpen(false)} />
        )}
      </div>
    </AuthGuard>
  );
}

// ── Booking confirmation modal ────────────────────────────────────────────────

function BookingConfirmModal({
  entry,
  student,
  onClose,
}: {
  entry: ScheduleEntry;
  student: Student;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        background: "rgba(31,42,46,0.50)",
        backdropFilter: "blur(4px)",
      }}
    >
      <div
        className="w-full max-w-sm rounded-3xl overflow-hidden"
        style={{
          background: "rgba(255,255,255,0.95)",
          backdropFilter: "blur(24px)",
          border: "1px solid rgba(255,255,255,0.6)",
          boxShadow: "0 16px 60px rgba(31,42,46,0.22)",
        }}
      >
        {/* Top banner */}
        <div
          className="h-2 w-full"
          style={{
            background: "linear-gradient(90deg,#6EC1C3,#D9A441)",
          }}
        />

        <div className="p-6">
          <div className="flex items-center gap-3 mb-5">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
              style={{ background: "#6EC1C320" }}
            >
              ✅
            </div>
            <div>
              <p className="font-bold text-text-dark">Booking Confirmed!</p>
              <p className="text-xs text-text-muted">
                Session scheduled successfully
              </p>
            </div>
          </div>

          <div
            className="rounded-2xl p-4 mb-5"
            style={{
              background: "#F7F9F9",
              border: "1px solid #EEF2F3",
              boxShadow:
                "inset 2px 2px 5px #d0d6d8, inset -2px -2px 5px #ffffff",
            }}
          >
            <Row label="Student" value={student.childName} />
            <Row
              label="Date"
              value={new Date(entry.date + "T00:00:00").toLocaleDateString(
                "en-AE",
                { weekday: "short", year: "numeric", month: "short", day: "numeric" }
              )}
            />
            <Row label="Time" value={formatTime(entry.time)} />
            <Row
              label="Subjects"
              value={student.subjects.join(", ")}
            />
            <Row label="Package" value={PACKAGE_LABELS[student.package]} />
          </div>

          <div
            className="rounded-xl p-3 mb-5 text-xs text-text-medium"
            style={{ background: "#EBC67A18", border: "1px solid #EBC67A40" }}
          >
            <p className="font-semibold text-secondary-dark mb-1">
              🔔 Reminder sent 48 hrs before class
            </p>
            <p>
              Cancellation with less than 24 hrs notice incurs a charge.
              Contact: <span className="font-medium">+971000000000</span>
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl text-sm font-semibold text-white"
            style={{
              background: "linear-gradient(135deg,#6EC1C3,#5AB0B2)",
              boxShadow: "0 4px 14px rgba(110,193,195,0.40)",
            }}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between py-1.5 text-sm">
      <span className="text-text-muted">{label}</span>
      <span className="font-medium text-text-dark text-right ml-4 max-w-[60%]">
        {value}
      </span>
    </div>
  );
}

// ── Policy modal ──────────────────────────────────────────────────────────────

function PolicyModal({ onClose }: { onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        background: "rgba(31,42,46,0.50)",
        backdropFilter: "blur(4px)",
      }}
    >
      <div
        className="w-full max-w-sm rounded-3xl overflow-hidden"
        style={{
          background: "rgba(255,255,255,0.95)",
          backdropFilter: "blur(24px)",
          border: "1px solid rgba(255,255,255,0.6)",
          boxShadow: "0 16px 60px rgba(31,42,46,0.22)",
        }}
      >
        <div
          className="px-6 py-4 flex items-center justify-between"
          style={{ borderBottom: "1px solid #EEF2F3" }}
        >
          <h2 className="font-bold text-text-dark flex items-center gap-2">
            🔔 Reminder &amp; Policy
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-text-muted hover:text-text-dark"
            style={{
              background: "#F7F9F9",
              border: "1px solid #E0E6E8",
              boxShadow: "2px 2px 4px #d0d6d8,-2px -2px 4px #ffffff",
            }}
          >
            ✕
          </button>
        </div>

        <div className="p-6 flex flex-col gap-4">
          <PolicyCard
            icon="⏰"
            title="Class Reminder"
            content="Reminders are automatically sent 48 hours before each scheduled class."
            accent="#6EC1C3"
          />
          <PolicyCard
            icon="❌"
            title="Cancellation Policy"
            content="If a session is cancelled less than 24 hours before the class, a cancellation charge applies."
            accent="#e74c3c"
          />
          <PolicyCard
            icon="📞"
            title="Contact"
            content="Cancellations must be made via phone or email. Contact us at +971000000000."
            accent="#D9A441"
          />
        </div>

        <div className="px-6 pb-6">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl text-sm font-semibold text-white"
            style={{
              background: "linear-gradient(135deg,#6EC1C3,#5AB0B2)",
              boxShadow: "0 4px 14px rgba(110,193,195,0.40)",
            }}
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}

function PolicyCard({
  icon,
  title,
  content,
  accent,
}: {
  icon: string;
  title: string;
  content: string;
  accent: string;
}) {
  return (
    <div
      className="rounded-2xl p-4"
      style={{
        background: `${accent}0d`,
        border: `1px solid ${accent}30`,
      }}
    >
      <p className="font-semibold text-text-dark text-sm mb-1 flex items-center gap-2">
        <span>{icon}</span>
        {title}
      </p>
      <p className="text-xs text-text-medium leading-relaxed">{content}</p>
    </div>
  );
}
