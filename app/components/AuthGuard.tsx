'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

function isAuthenticated(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem('auth_logged_in') === 'true';
}

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [checked, setChecked] = useState(isAuthenticated);

  useEffect(() => {
    if (!checked) {
      router.replace('/login');
    }
  }, [checked, router]);

  // Re-check on mount in case SSR initialised to false
  useEffect(() => {
    if (isAuthenticated()) {
      setChecked(true);
    } else {
      router.replace('/login');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!checked) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#F7F9F9]">
        <div className="w-8 h-8 border-4 border-[#6EC1C3] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return <>{children}</>;
}
