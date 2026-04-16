'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import AuthGuard from '../components/AuthGuard';
import Navbar from '../components/Navbar';
import Link from 'next/link';

interface Student {
  id: string;
  childName: string;
  age: number;
  subjects: string[];
  package: string;
}

interface Booking {
  date: string;
  time: string;
  studentId: string;
}

function getTodayString() {
  return new Date().toISOString().split('T')[0];
}

function loadFromStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  const raw = localStorage.getItem(key);
  return raw ? (JSON.parse(raw) as T) : fallback;
}

function DashboardContent() {
  const router = useRouter();
  const [students] = useState<Student[]>(() => loadFromStorage<Student[]>('students', []));
  const [bookings] = useState<Booking[]>(() => loadFromStorage<Booking[]>('bookings', []));

  const today = getTodayString();
  const todaysBookings = bookings.filter((b) => b.date === today);

  const statCards = [
    {
      title: 'Total Students',
      value: students.length,
      icon: '👤',
      color: 'bg-[#6EC1C3]',
      light: 'bg-[#9FD6D7]/20',
    },
    {
      title: "Today's Classes",
      value: todaysBookings.length,
      icon: '📅',
      color: 'bg-[#D9A441]',
      light: 'bg-[#EBC67A]/20',
    },
    {
      title: 'Total Bookings',
      value: bookings.length,
      icon: '📋',
      color: 'bg-[#5AB0B2]',
      light: 'bg-[#9FD6D7]/20',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F9F9]">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[#1F2A2E]">Dashboard</h1>
          <p className="text-[#5F6B6F] text-sm mt-1">
            Welcome back, Admin! Here&apos;s your overview.
          </p>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          {statCards.map((card) => (
            <div
              key={card.title}
              className="bg-white rounded-2xl border border-[#E0E6E8] shadow-sm p-6 flex items-center gap-4"
            >
              <div
                className={`w-14 h-14 rounded-xl ${card.light} flex items-center justify-center text-2xl`}
              >
                {card.icon}
              </div>
              <div>
                <p className="text-[#9AA5A9] text-xs font-medium uppercase tracking-wide">
                  {card.title}
                </p>
                <p className="text-3xl font-bold text-[#1F2A2E] mt-0.5">{card.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-[#1F2A2E] mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              onClick={() => router.push('/students')}
              className="flex items-center gap-4 bg-white border border-[#E0E6E8] rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-[#6EC1C3] transition-all group text-left"
            >
              <div className="w-12 h-12 bg-[#9FD6D7]/30 rounded-xl flex items-center justify-center text-2xl group-hover:bg-[#6EC1C3]/20 transition-colors">
                ➕
              </div>
              <div>
                <p className="font-semibold text-[#1F2A2E]">Add Student</p>
                <p className="text-xs text-[#9AA5A9] mt-0.5">Create a new student profile</p>
              </div>
            </button>

            <button
              onClick={() => router.push('/schedule')}
              className="flex items-center gap-4 bg-white border border-[#E0E6E8] rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-[#D9A441] transition-all group text-left"
            >
              <div className="w-12 h-12 bg-[#EBC67A]/30 rounded-xl flex items-center justify-center text-2xl group-hover:bg-[#D9A441]/20 transition-colors">
                📅
              </div>
              <div>
                <p className="font-semibold text-[#1F2A2E]">Open Scheduler</p>
                <p className="text-xs text-[#9AA5A9] mt-0.5">Manage time slots and bookings</p>
              </div>
            </button>
          </div>
        </div>

        {/* Today's schedule */}
        <div>
          <h2 className="text-lg font-semibold text-[#1F2A2E] mb-4">
            Today&apos;s Schedule
          </h2>
          {todaysBookings.length === 0 ? (
            <div className="bg-white border border-[#E0E6E8] rounded-2xl shadow-sm p-8 text-center">
              <span className="text-4xl block mb-3">📭</span>
              <p className="text-[#9AA5A9] text-sm">No classes scheduled for today.</p>
              <Link
                href="/schedule"
                className="inline-block mt-4 text-sm text-[#6EC1C3] hover:underline font-medium"
              >
                Book a slot →
              </Link>
            </div>
          ) : (
            <div className="bg-white border border-[#E0E6E8] rounded-2xl shadow-sm divide-y divide-[#EEF2F3] overflow-hidden">
              {todaysBookings.map((booking, i) => {
                const student = students.find((s) => s.id === booking.studentId);
                return (
                  <div key={i} className="flex items-center gap-4 px-6 py-4">
                    <div className="w-10 h-10 rounded-xl bg-[#9FD6D7]/30 flex items-center justify-center text-[#5AB0B2] font-bold text-sm">
                      {booking.time}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-[#1F2A2E] truncate">
                        {student?.childName ?? 'Unknown Student'}
                      </p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {student?.subjects.map((subj) => (
                          <span
                            key={subj}
                            className="text-xs px-2 py-0.5 rounded-full bg-[#F4EFE6] text-[#C89232] font-medium"
                          >
                            {subj}
                          </span>
                        ))}
                      </div>
                    </div>
                    <span className="text-xs text-[#9AA5A9] whitespace-nowrap">
                      {student?.package}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <AuthGuard>
      <DashboardContent />
    </AuthGuard>
  );
}
