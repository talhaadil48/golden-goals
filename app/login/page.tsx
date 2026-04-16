'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (localStorage.getItem('auth_logged_in') === 'true') {
      router.replace('/dashboard');
    }
  }, [router]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      if (username === 'admin' && password === '123456') {
        localStorage.setItem('auth_logged_in', 'true');
        router.replace('/dashboard');
      } else {
        setError('Invalid username or password. Try admin / 123456');
        setLoading(false);
      }
    }, 400);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F4EFE6] px-4">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-[#E0E6E8] overflow-hidden">
          {/* Header banner */}
          <div className="bg-[#6EC1C3] px-8 py-10 text-center">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">🎓</span>
            </div>
            <h1 className="text-2xl font-bold text-white">Golden Goals</h1>
            <p className="text-[#9FD6D7] text-sm mt-1">School Scheduling System</p>
          </div>

          {/* Form */}
          <div className="px-8 py-8">
            <h2 className="text-xl font-semibold text-[#1F2A2E] mb-6">Admin Login</h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-[#5F6B6F] mb-1.5">
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-[#E0E6E8] bg-[#F7F9F9] text-[#1F2A2E] placeholder-[#9AA5A9] focus:outline-none focus:border-[#6EC1C3] focus:ring-2 focus:ring-[#6EC1C3]/20 transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#5F6B6F] mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-[#E0E6E8] bg-[#F7F9F9] text-[#1F2A2E] placeholder-[#9AA5A9] focus:outline-none focus:border-[#6EC1C3] focus:ring-2 focus:ring-[#6EC1C3]/20 transition-all"
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-[#6EC1C3] hover:bg-[#5AB0B2] active:bg-[#5AB0B2] text-white font-semibold text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Signing in…
                  </span>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>

            <p className="text-center text-xs text-[#9AA5A9] mt-6">
              Demo credentials: admin / 123456
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
