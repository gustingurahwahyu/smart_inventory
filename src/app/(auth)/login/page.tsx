'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { showToast } from '@/lib/utils';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      showToast('Email dan password wajib diisi', 'warning');
      return;
    }

    try {
      setLoading(true);
      await signIn(email, password);
      showToast('Login berhasil', 'success');
      router.push('/dashboard');
    } catch (error: any) {
      console.error('Login failed:', error);
      showToast(error.message || 'Email atau password salah', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 mb-4">
          <svg
            className="h-6 w-6 text-emerald-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M20 7l-8-4-8 4m0 0l8 4m-8-4v10l8 4m0-10l8 4m-8-4v10M4 12.5v6.5a2 2 0 002 2h12a2 2 0 002-2v-6.5"
            />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Smart Inventory</h1>
        <p className="text-sm text-slate-600 mt-2">Sistem manajemen inventory RFID</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="card space-y-4">
        <div>
          <label htmlFor="email" className="text-sm font-semibold text-slate-700 block mb-2">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Masukkan email Anda"
            disabled={loading}
            className="input-field w-full"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="text-sm font-semibold text-slate-700 block mb-2"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Masukkan password Anda"
            disabled={loading}
            className="input-field w-full"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full disabled:opacity-50"
        >
          {loading ? 'Signing in...' : 'Login'}
        </button>
      </form>

      {/* Footer */}
      <div className="text-center">
        <p className="text-sm text-slate-600">
          Belum punya akun?{' '}
          <Link
            href="/register"
            className="font-semibold text-emerald-600 hover:text-emerald-500"
          >
            Daftar di sini
          </Link>
        </p>
      </div>

      {/* Demo Credentials */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <p className="text-xs font-semibold text-amber-900 mb-2">Demo Credentials:</p>
        <p className="text-xs text-amber-800">Email: demo@example.com</p>
        <p className="text-xs text-amber-800">Password: demo123456</p>
      </div>
    </div>
  );
}
