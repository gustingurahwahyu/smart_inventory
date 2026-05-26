'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { showToast } from '@/lib/utils';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password || !passwordConfirm) {
      showToast('Semua field wajib diisi', 'warning');
      return;
    }

    if (password !== passwordConfirm) {
      showToast('Password tidak cocok', 'warning');
      return;
    }

    if (password.length < 6) {
      showToast('Password minimal 6 karakter', 'warning');
      return;
    }

    try {
      setLoading(true);
      await signUp(email, password);
      showToast('Pendaftaran berhasil, silakan cek email Anda', 'success');
      router.push('/login');
    } catch (error: any) {
      console.error('Registration failed:', error);
      showToast(error.message || 'Gagal mendaftar', 'error');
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
        <p className="text-sm text-slate-600 mt-2">Buat akun baru</p>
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
            placeholder="Minimal 6 karakter"
            disabled={loading}
            className="input-field w-full"
          />
        </div>

        <div>
          <label
            htmlFor="passwordConfirm"
            className="text-sm font-semibold text-slate-700 block mb-2"
          >
            Konfirmasi Password
          </label>
          <input
            id="passwordConfirm"
            type="password"
            value={passwordConfirm}
            onChange={(e) => setPasswordConfirm(e.target.value)}
            placeholder="Ulangi password"
            disabled={loading}
            className="input-field w-full"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full disabled:opacity-50"
        >
          {loading ? 'Creating account...' : 'Daftar'}
        </button>
      </form>

      {/* Footer */}
      <div className="text-center">
        <p className="text-sm text-slate-600">
          Sudah punya akun?{' '}
          <Link
            href="/login"
            className="font-semibold text-emerald-600 hover:text-emerald-500"
          >
            Login di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
