'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [timeout, setTimeout] = useState(false);

  useEffect(() => {
    // Jika loading lebih dari 3 detik, paksa ke login
    const timer = setInterval(() => {
      setTimeout(true);
    }, 3000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Redirect jika tidak loading lagi, atau jika timeout
    if (!loading || timeout) {
      if (user) {
        router.push('/dashboard');
      } else {
        router.push('/login');
      }
    }
  }, [user, loading, timeout, router]);

  return (
    <div className="flex h-screen items-center justify-center">
      <div className="text-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-600 mx-auto"></div>
        <p className="mt-4 text-slate-600">Loading...</p>
      </div>
    </div>
  );
}
