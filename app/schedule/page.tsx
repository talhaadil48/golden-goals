'use client';

import { useState } from 'react';
import AuthGuard from '../components/AuthGuard';
import Navbar from '../components/Navbar';

const TIME_SLOTS = [
  '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM',
  '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM',
  '04:00 PM', '05:00 PM',
];

interface Student {
  id: string;
  childName: string;
  subjects: string[];
  package: string;
}

interface Booking {
  date: string;
  time: string;
  studentId: string;
}

function todayISO() {
  return new Date().toISOString().split('T')[0];
}

/** Parse an ISO date string (YYYY-MM-DD) as local midnight to avoid TZ shifts */
function parseLocalDate(iso: string): Date {
  return new Date(`${iso}T00:00:00`);
}

function formatLocalDate(iso: string, options: Intl.DateTimeFormatOptions): string {
  return parseLocalDate(iso).toLocaleDateString('en-US', options);
}

function loadFromStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  const raw = localStorage.getItem(key);
  return raw ? (JSON.parse(raw) as T) : fallback;
}

function ScheduleContent() {
  const [students] = useState<Student[]>(() => loadFromStorage<Student[]>('students', []));
  const [bookings, setBookings] = useState<Booking[]>(() => loadFromStorage<Booking[]>('bookings', []));
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [modal, setModal] = useState<{ time: string } | null>(null);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [confirmModal, setConfirmModal] = useState<Booking | null>(null);
  const [policyModal, setPolicyModal] = useState(false);
  const [removeModal, setRemoveModal] = useState<{ date: string; time: string } | null>(null);

  function saveBookings(list: Booking[]) {
    setBookings(list);
    localStorage.setItem('bookings', JSON.stringify(list));
  }

  function getBookingForSlot(time: string) {
    return bookings.find((b) => b.date === selectedDate && b.time === time);
  }

  function handleSlotClick(time: string) {
    const booking = getBookingForSlot(time);
    if (booking) return; // occupied – don't open assign modal
    if (students.length === 0) return; // no students
    setSelectedStudent('');
    setModal({ time });
  }

  function handleAssign() {
    if (!selectedStudent || !modal) return;
    const newBooking: Booking = { date: selectedDate, time: modal.time, studentId: selectedStudent };
    const updated = [...bookings, newBooking];
    saveBookings(updated);
    setModal(null);
    setConfirmModal(newBooking);
  }

  function handleRemove(date: string, time: string) {
    setRemoveModal({ date, time });
  }

  function confirmRemove() {
    if (!removeModal) return;
    saveBookings(bookings.filter((b) => !(b.date === removeModal.date && b.time === removeModal.time)));
    setRemoveModal(null);
  }

  return (
    <div className="min-h-screen bg-[#F7F9F9]">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-[#1F2A2E]">Schedule</h1>
            <p className="text-[#5F6B6F] text-sm mt-1">Assign students to time slots</p>
          </div>
          <button
            onClick={() => setPolicyModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-[#D9A441] text-[#C89232] text-sm font-medium hover:bg-[#EBC67A]/10 transition-colors"
          >
            🔔 Reminder &amp; Policy
          </button>
        </div>

        {/* Date Picker */}
        <div className="bg-white border border-[#E0E6E8] rounded-2xl shadow-sm p-5 mb-6">
          <label className="block text-sm font-medium text-[#5F6B6F] mb-2">Select Date</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            min={todayISO()}
            className="px-4 py-2.5 rounded-xl border border-[#E0E6E8] bg-[#F7F9F9] text-[#1F2A2E] text-sm focus:outline-none focus:border-[#6EC1C3] focus:ring-2 focus:ring-[#6EC1C3]/20 transition-all"
          />
        </div>

        {/* No-students warning */}
        {students.length === 0 && (
          <div className="bg-[#EBC67A]/10 border border-[#EBC67A] rounded-2xl p-4 mb-6 flex items-center gap-3">
            <span className="text-xl">⚠️</span>
            <p className="text-[#C89232] text-sm font-medium">
              No students registered. Please add students first before scheduling.
            </p>
          </div>
        )}

        {/* Scheduler grid */}
        <div className="bg-white border border-[#E0E6E8] rounded-2xl shadow-sm overflow-hidden">
          <div className="bg-[#6EC1C3] px-6 py-4 flex items-center justify-between">
            <h2 className="font-semibold text-white text-base">
              {formatLocalDate(selectedDate, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </h2>
            <span className="text-[#9FD6D7] text-xs">
              {bookings.filter((b) => b.date === selectedDate).length} / {TIME_SLOTS.length} slots booked
            </span>
          </div>

          <div className="divide-y divide-[#EEF2F3]">
            {TIME_SLOTS.map((time) => {
              const booking = getBookingForSlot(time);
              const student = booking ? students.find((s) => s.id === booking.studentId) : null;
              const occupied = !!booking;

              return (
                <div key={time} className="flex items-center gap-4 px-6 py-4">
                  {/* Time label */}
                  <div className="w-24 flex-shrink-0">
                    <span className="text-sm font-semibold text-[#5F6B6F]">{time}</span>
                  </div>

                  {/* Slot */}
                  {occupied ? (
                    <div className="flex-1 flex items-center gap-4 bg-[#6EC1C3]/10 border border-[#6EC1C3]/30 rounded-xl px-4 py-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-[#1F2A2E] text-sm truncate">
                          {student?.childName ?? 'Unknown'}
                        </p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {student?.subjects.map((subj) => (
                            <span key={subj} className="text-xs px-2 py-0.5 rounded-full bg-[#D9A441]/15 text-[#C89232] font-medium">
                              {subj}
                            </span>
                          ))}
                        </div>
                      </div>
                      <span className="text-xs text-[#9AA5A9] whitespace-nowrap hidden sm:block">
                        {student?.package}
                      </span>
                      <button
                        onClick={() => handleRemove(selectedDate, time)}
                        className="text-xs text-red-400 hover:text-red-600 transition-colors font-medium flex-shrink-0"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleSlotClick(time)}
                      disabled={students.length === 0}
                      className={`flex-1 flex items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-3 text-sm font-medium transition-all ${
                        students.length === 0
                          ? 'border-[#EEF2F3] text-[#9AA5A9] cursor-not-allowed'
                          : 'border-[#E0E6E8] text-[#9AA5A9] hover:border-[#6EC1C3] hover:text-[#6EC1C3] hover:bg-[#6EC1C3]/5 cursor-pointer'
                      }`}
                    >
                      <span>+</span>
                      <span>Assign Student</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </main>

      {/* Assign Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-[#6EC1C3] px-6 py-5">
              <h3 className="font-bold text-white text-lg">Assign Student</h3>
              <p className="text-[#9FD6D7] text-sm mt-1">
                {formatLocalDate(selectedDate, { month: 'short', day: 'numeric' })} at {modal.time}
              </p>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#5F6B6F] mb-2">Select Student</label>
                <select
                  value={selectedStudent}
                  onChange={(e) => setSelectedStudent(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E0E6E8] bg-[#F7F9F9] text-[#1F2A2E] text-sm focus:outline-none focus:border-[#6EC1C3] focus:ring-2 focus:ring-[#6EC1C3]/20 transition-all"
                >
                  <option value="">— Choose a student —</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.childName} ({s.package})
                    </option>
                  ))}
                </select>
              </div>

              {selectedStudent && (
                <div className="bg-[#F4EFE6] rounded-xl p-4">
                  {(() => {
                    const st = students.find((s) => s.id === selectedStudent);
                    return st ? (
                      <div>
                        <p className="font-semibold text-[#1F2A2E] text-sm">{st.childName}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {st.subjects.map((subj) => (
                            <span key={subj} className="text-xs px-2 py-0.5 rounded-full bg-[#D9A441]/20 text-[#C89232] font-medium">
                              {subj}
                            </span>
                          ))}
                        </div>
                        <p className="text-xs text-[#9AA5A9] mt-2">{st.package}</p>
                      </div>
                    ) : null;
                  })()}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleAssign}
                  disabled={!selectedStudent}
                  className="flex-1 py-3 rounded-xl bg-[#6EC1C3] hover:bg-[#5AB0B2] text-white font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Confirm Booking
                </button>
                <button
                  onClick={() => setModal(null)}
                  className="flex-1 py-3 rounded-xl border border-[#E0E6E8] text-[#5F6B6F] hover:bg-[#F4EFE6] font-medium text-sm transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="p-8 text-center">
              <div className="w-16 h-16 bg-[#6EC1C3]/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">✅</span>
              </div>
              <h3 className="font-bold text-[#1F2A2E] text-xl mb-2">Booking Confirmed!</h3>
              {(() => {
                const st = students.find((s) => s.id === confirmModal.studentId);
                return (
                  <div className="text-[#5F6B6F] text-sm space-y-1">
                    <p><strong className="text-[#1F2A2E]">{st?.childName}</strong></p>
                    <p>{formatLocalDate(confirmModal.date, { weekday: 'long', month: 'long', day: 'numeric' })} at {confirmModal.time}</p>
                    <div className="flex flex-wrap gap-1 justify-center mt-2">
                      {st?.subjects.map((subj) => (
                        <span key={subj} className="text-xs px-2 py-0.5 rounded-full bg-[#D9A441]/15 text-[#C89232] font-medium">
                          {subj}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Reminder notice */}
              <div className="mt-5 bg-[#EBC67A]/10 border border-[#EBC67A]/40 rounded-xl p-3 text-xs text-[#C89232] text-left">
                🔔 A reminder will be sent <strong>48 hours</strong> before the class.
              </div>

              <button
                onClick={() => setConfirmModal(null)}
                className="mt-5 w-full py-3 rounded-xl bg-[#6EC1C3] hover:bg-[#5AB0B2] text-white font-semibold text-sm transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Remove Confirmation */}
      {removeModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <h3 className="font-bold text-[#1F2A2E] text-lg mb-2">Remove Booking?</h3>
            <p className="text-[#5F6B6F] text-sm mb-5">
              This will free up the {removeModal.time} slot on{' '}
              {formatLocalDate(removeModal.date, { month: 'short', day: 'numeric' })}.
            </p>
            <div className="flex gap-3">
              <button
                onClick={confirmRemove}
                className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-semibold text-sm transition-colors"
              >
                Remove
              </button>
              <button
                onClick={() => setRemoveModal(null)}
                className="flex-1 py-2.5 rounded-xl border border-[#E0E6E8] text-[#5F6B6F] hover:bg-[#F4EFE6] font-medium text-sm transition-colors"
              >
                Keep
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Policy Modal */}
      {policyModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-[#D9A441] px-6 py-5">
              <h3 className="font-bold text-white text-lg">🔔 Reminder &amp; Policy</h3>
            </div>
            <div className="p-6 space-y-4 text-sm text-[#5F6B6F]">
              <div className="bg-[#F4EFE6] rounded-xl p-4 space-y-2">
                <p className="font-semibold text-[#1F2A2E]">📅 Class Reminder</p>
                <p>Reminders are sent <strong className="text-[#C89232]">48 hours</strong> before the scheduled class.</p>
              </div>
              <div className="bg-[#F4EFE6] rounded-xl p-4 space-y-2">
                <p className="font-semibold text-[#1F2A2E]">❌ Cancellation Policy</p>
                <p>
                  If a class is cancelled <strong className="text-red-500">less than 24 hours</strong> before the scheduled time,
                  a <strong>cancellation charge</strong> will apply.
                </p>
                <p className="text-xs text-[#9AA5A9]">
                  Cancellations must be made via <strong>phone or email</strong>.
                </p>
              </div>
              <div className="bg-[#F4EFE6] rounded-xl p-4 space-y-1">
                <p className="font-semibold text-[#1F2A2E]">📞 Contact</p>
                <p className="text-[#6EC1C3] font-medium">+971 000 000 000</p>
              </div>
              <button
                onClick={() => setPolicyModal(false)}
                className="w-full py-3 rounded-xl bg-[#D9A441] hover:bg-[#C89232] text-white font-semibold text-sm transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SchedulePage() {
  return (
    <AuthGuard>
      <ScheduleContent />
    </AuthGuard>
  );
}
