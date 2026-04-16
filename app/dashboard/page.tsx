"use client";

import { useEffect, useState, startTransition } from "react";
import Link from "next/link";
import AuthGuard from "../components/AuthGuard";
import Navbar from "../components/Navbar";
import {
  getStudents,
  getSchedule,
  getTodayStr,
} from "../lib/storage";
import type { Student, ScheduleEntry } from "../lib/types";
import { formatTime, PACKAGE_LABELS } from "../lib/types";

export default function DashboardPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [schedule, setSchedule] = useState<ScheduleEntry[]>([]);
  const todayStr = getTodayStr();

  useEffect(() => {
    startTransition(() => {
      setStudents(getStudents());
      setSchedule(getSchedule());
    });
  }, []);

  const todaySlots = schedule.filter((e) => e.date === todayStr);

  const studentMap = Object.fromEntries(students.map((s) => [s.id, s]));

  return (
    <AuthGuard>
      <div className="min-h-screen" style={{ background: "#F7F9F9" }}>
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Page heading */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-text-dark">Dashboard</h1>
            <p className="text-text-medium text-sm mt-1">
              {new Date().toLocaleDateString("en-AE", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>

          {/* Stat cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
            <StatCard
              icon="👤"
              label="Total Students"
              value={students.length}
              accent="#6EC1C3"
              sub="Registered profiles"
            />
            <StatCard
              icon="📅"
              label="Today's Classes"
              value={todaySlots.length}
              accent="#D9A441"
              sub={
                todaySlots.length === 0
                  ? "No classes today"
                  : `${todaySlots.length} slot${todaySlots.length > 1 ? "s" : ""} booked`
              }
            />
            <StatCard
              icon="📋"
              label="Total Bookings"
              value={schedule.length}
              accent="#9FD6D7"
              sub="All scheduled sessions"
            />
          </div>

          {/* Quick actions */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-text-dark mb-4">
              Quick Actions
            </h2>
            <div className="flex flex-wrap gap-3">
              <QuickAction href="/students" label="Add Student" icon="➕" primary />
              <QuickAction href="/schedule" label="Open Scheduler" icon="📅" />
              <QuickAction href="/students" label="View All Students" icon="👥" />
            </div>
          </div>

          {/* Today's schedule */}
          <div>
            <h2 className="text-lg font-semibold text-text-dark mb-4">
              Today&apos;s Schedule
            </h2>
            {todaySlots.length === 0 ? (
              <div
                className="rounded-2xl p-8 text-center"
                style={{
                  background: "rgba(255,255,255,0.7)",
                  backdropFilter: "blur(16px)",
                  border: "1px solid #E0E6E8",
                  boxShadow: "0 4px 20px rgba(110,193,195,0.08)",
                }}
              >
                <p className="text-4xl mb-3">📭</p>
                <p className="text-text-medium font-medium">
                  No classes scheduled for today
                </p>
                <Link
                  href="/schedule"
                  className="inline-block mt-4 text-sm font-medium text-primary underline underline-offset-2"
                >
                  Go to Scheduler →
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {todaySlots
                  .sort((a, b) => a.time.localeCompare(b.time))
                  .map((slot) => {
                    const student = studentMap[slot.studentId];
                    return (
                      <div
                        key={slot.id}
                        className="rounded-2xl p-4"
                        style={{
                          background: "rgba(255,255,255,0.80)",
                          backdropFilter: "blur(16px)",
                          border: "1px solid #E0E6E8",
                          boxShadow: "0 4px 16px rgba(110,193,195,0.10)",
                        }}
                      >
                        <div className="flex items-center gap-2 mb-3">
                          <span
                            className="px-2.5 py-1 rounded-lg text-xs font-semibold text-white"
                            style={{ background: "#6EC1C3" }}
                          >
                            {formatTime(slot.time)}
                          </span>
                        </div>
                        {student ? (
                          <>
                            <div className="flex items-center gap-3">
                              {student.image ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={student.image}
                                  alt={student.childName}
                                  className="w-10 h-10 rounded-full object-cover border-2 border-primary-light"
                                />
                              ) : (
                                <div
                                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                                  style={{ background: "#6EC1C3" }}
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
                            <p className="text-xs text-text-muted mt-2">
                              {PACKAGE_LABELS[student.package]}
                            </p>
                          </>
                        ) : (
                          <p className="text-sm text-text-muted">
                            Student not found
                          </p>
                        )}
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}

function StatCard({
  icon,
  label,
  value,
  accent,
  sub,
}: {
  icon: string;
  label: string;
  value: number;
  accent: string;
  sub: string;
}) {
  return (
    <div
      className="rounded-2xl p-6 flex items-start gap-4"
      style={{
        background: "rgba(255,255,255,0.80)",
        backdropFilter: "blur(16px)",
        border: "1px solid #E0E6E8",
        boxShadow: "0 4px 24px rgba(110,193,195,0.10)",
      }}
    >
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0"
        style={{ background: `${accent}22`, border: `1.5px solid ${accent}40` }}
      >
        {icon}
      </div>
      <div>
        <p className="text-text-medium text-sm">{label}</p>
        <p
          className="text-3xl font-bold mt-0.5"
          style={{ color: accent === "#9FD6D7" ? "#5AB0B2" : accent }}
        >
          {value}
        </p>
        <p className="text-text-muted text-xs mt-1">{sub}</p>
      </div>
    </div>
  );
}

function QuickAction({
  href,
  label,
  icon,
  primary,
}: {
  href: string;
  label: string;
  icon: string;
  primary?: boolean;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200"
      style={
        primary
          ? {
              background: "linear-gradient(135deg,#6EC1C3 0%,#5AB0B2 100%)",
              color: "#fff",
              boxShadow:
                "0 4px 14px rgba(110,193,195,0.40), 3px 3px 6px #d0d6d8,-2px -2px 6px #ffffff",
            }
          : {
              background: "#F7F9F9",
              color: "#5F6B6F",
              border: "1.5px solid #E0E6E8",
              boxShadow: "3px 3px 6px #d0d6d8,-3px -3px 6px #ffffff",
            }
      }
    >
      <span>{icon}</span>
      {label}
    </Link>
  );
}
