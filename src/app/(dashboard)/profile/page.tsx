'use client';

import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { showToast } from '@/lib/utils';

export default function ProfilePage() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleLogout = async () => {
    try {
      setLoading(true);
      await signOut();
      router.push('/login');
    } catch (error) {
      console.error('Logout failed:', error);
      showToast('Gagal logout', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      setLoading(true);
      // TODO: Implement delete account
      showToast('Fitur delete account sedang dalam pengembangan', 'warning');
    } finally {
      setLoading(false);
      setShowDeleteConfirm(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="page-title">Profil</h1>
        <p className="page-subtitle">Kelola informasi akun Anda</p>
      </div>

      {/* User Info */}
      <section className="card">
        <h3 className="text-lg font-semibold text-slate-900">Informasi Akun</h3>
        <div className="mt-6 space-y-4">
          <div>
            <label className="text-sm font-semibold text-slate-700 block mb-2">
              Email
            </label>
            <div className="px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-slate-600">
              {user.email}
            </div>
          </div>
          <div>
            <label className="text-sm font-semibold text-slate-700 block mb-2">
              ID
            </label>
            <div className="px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-slate-600 font-mono text-xs">
              {user.id}
            </div>
          </div>
          {user.created_at && (
            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-2">
                Bergabung Sejak
              </label>
              <div className="px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 text-slate-600">
                {new Date(user.created_at).toLocaleDateString('id-ID', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Security */}
      <section className="card">
        <h3 className="text-lg font-semibold text-slate-900">Keamanan</h3>
        <p className="text-sm text-slate-500 mt-1">
          Kelola pengaturan keamanan akun Anda
        </p>
        <div className="mt-6 space-y-3">
          <button
            disabled={loading}
            className="w-full btn-secondary disabled:opacity-50"
          >
            Ubah Password
          </button>
          <button
            disabled={loading}
            className="w-full btn-secondary disabled:opacity-50"
          >
            Aktifkan Two-Factor Authentication
          </button>
        </div>
      </section>

      {/* Actions */}
      <section className="card border-rose-200 bg-rose-50">
        <h3 className="text-lg font-semibold text-rose-900">Aksi Berbahaya</h3>
        <p className="text-sm text-rose-700 mt-1">
          Tindakan ini tidak dapat dibatalkan
        </p>
        <div className="mt-6 space-y-3">
          <button
            onClick={handleLogout}
            disabled={loading}
            className="w-full btn-secondary disabled:opacity-50"
          >
            {loading ? 'Processing...' : 'Logout'}
          </button>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            disabled={loading}
            className="w-full px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 rounded-2xl border border-rose-200 transition-colors"
          >
            Hapus Akun
          </button>
        </div>
      </section>

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-6 max-w-sm mx-4">
            <h3 className="text-lg font-semibold text-slate-900">Hapus Akun?</h3>
            <p className="text-sm text-slate-600 mt-2">
              Tindakan ini akan menghapus akun Anda secara permanen beserta semua data. Ini tidak dapat dibatalkan.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={loading}
                className="flex-1 btn-secondary disabled:opacity-50"
              >
                Batal
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={loading}
                className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-500 disabled:opacity-50 rounded-2xl transition-colors"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
