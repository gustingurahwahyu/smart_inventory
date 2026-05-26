'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  scanRFID,
  createBarang,
  getLogs,
  type LogBarang,
} from '@/lib/api';
import { showToast, formatTimeShort } from '@/lib/utils';

export default function ScanPage() {
  const [lastScan, setLastScan] = useState<any>(null);
  const [scanUid, setScanUid] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    uid: '',
    nama_barang: '',
    kategori: '',
  });
  const [logs, setLogs] = useState<LogBarang[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchLogs = useCallback(async () => {
    try {
      const response = await getLogs({ limit: 5 });
      setLogs(response.items);
    } catch (error) {
      console.error('Failed to fetch logs:', error);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 3000);
    return () => clearInterval(interval);
  }, [fetchLogs]);

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanUid.trim()) {
      showToast('Silakan scan UID RFID', 'warning');
      return;
    }

    try {
      setLoading(true);
      const result = await scanRFID(scanUid.toUpperCase().trim());
      setLastScan(result);

      if (result.status === 'new') {
        setShowForm(true);
        setFormData({
          uid: result.uid,
          nama_barang: '',
          kategori: '',
        });
        showToast(`UID ${result.uid} belum terdaftar`, 'warning');
      } else if (result.status === 'updated') {
        setShowForm(false);
        showToast(
          `Status ${result.uid} berubah ke ${result.aksi}`,
          'success'
        );
      }

      setScanUid('');
      fetchLogs();
    } catch (error) {
      console.error('Scan failed:', error);
      showToast('Gagal memproses scan', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterBarang = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.nama_barang.trim()) {
      showToast('Nama barang wajib diisi', 'warning');
      return;
    }

    try {
      setLoading(true);
      await createBarang({
        uid: formData.uid,
        nama_barang: formData.nama_barang,
        kategori: formData.kategori || null,
      });

      showToast('Barang berhasil didaftarkan', 'success');
      setShowForm(false);
      setFormData({ uid: '', nama_barang: '', kategori: '' });
      fetchLogs();
    } catch (error) {
      console.error('Registration failed:', error);
      showToast('Gagal mendaftarkan barang', 'error');
    } finally {
      setLoading(false);
    }
  };

  const actionBadge = (action: string) => {
    const isMasuk = action === 'MASUK';
    return (
      <span
        className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
          isMasuk
            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
            : 'border-rose-200 bg-rose-50 text-rose-800'
        }`}
      >
        {action}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Scan RFID</h1>
        <p className="page-subtitle">Pantau UID terakhir dan registrasi barang baru.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Last Scan */}
          <section className="card">
            <h3 className="text-lg font-semibold text-slate-900">Hasil Scan Terakhir</h3>
            <p className="text-sm text-slate-500">UID terbaru akan muncul di sini.</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">UID</p>
                <p className="mt-2 text-xl font-semibold text-slate-900">
                  {lastScan?.uid || '-'}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Status</p>
                <p className="mt-2 text-sm font-semibold text-slate-700">
                  {lastScan
                    ? lastScan.status === 'new'
                      ? 'NEW'
                      : lastScan.status === 'updated'
                        ? lastScan.aksi
                        : lastScan.status
                    : '-'}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Aksi</p>
                <p className="mt-2 text-sm font-semibold text-slate-700">
                  {lastScan?.aksi || '-'}
                </p>
              </div>
            </div>
          </section>

          {/* Scan Input Form */}
          <form onSubmit={handleScan} className="card">
            <h3 className="text-lg font-semibold text-slate-900">Input Scan</h3>
            <p className="text-sm text-slate-500">
              Scan tag RFID atau masukkan UID secara manual
            </p>
            <input
              type="text"
              value={scanUid}
              onChange={(e) => setScanUid(e.target.value)}
              placeholder="Scan atau ketik UID di sini..."
              autoFocus
              disabled={loading}
              className="input-field mt-4"
            />
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full mt-4 disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Scan'}
            </button>
          </form>

          {/* Register Form */}
          {showForm && (
            <form onSubmit={handleRegisterBarang} className="card border-emerald-200 bg-emerald-50">
              <h3 className="text-lg font-semibold text-slate-900">
                Registrasi Barang Baru
              </h3>
              <p className="text-sm text-slate-500">
                Lengkapi data untuk mendaftarkan barang baru
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    UID
                  </label>
                  <input
                    type="text"
                    value={formData.uid}
                    readOnly
                    className="input-field mt-2 bg-slate-100"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Nama Barang
                  </label>
                  <input
                    type="text"
                    value={formData.nama_barang}
                    onChange={(e) =>
                      setFormData({ ...formData, nama_barang: e.target.value })
                    }
                    placeholder="Contoh: Sensor Gudang"
                    className="input-field mt-2"
                    disabled={loading}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Kategori (Opsional)
                  </label>
                  <input
                    type="text"
                    value={formData.kategori}
                    onChange={(e) =>
                      setFormData({ ...formData, kategori: e.target.value })
                    }
                    placeholder="Contoh: Elektronik"
                    className="input-field mt-2"
                    disabled={loading}
                  />
                </div>
                <div className="sm:col-span-2 flex gap-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary flex-1 disabled:opacity-50"
                  >
                    {loading ? 'Saving...' : 'Simpan Barang'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="btn-secondary flex-1"
                    disabled={loading}
                  >
                    Batal
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Recent Activity */}
        <section className="rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="text-lg font-semibold text-slate-900">Aktivitas Terbaru</h3>
            <p className="text-sm text-slate-500">5 log terakhir</p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-4 py-3">Waktu</th>
                  <th className="px-4 py-3">UID</th>
                  <th className="px-4 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={3}
                      className="px-4 py-6 text-center text-sm text-slate-400"
                    >
                      Belum ada log
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id}>
                      <td className="px-4 py-3 text-sm text-slate-500">
                        {formatTimeShort(log.waktu)}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">
                        {log.uid}
                      </td>
                      <td className="px-4 py-3">{actionBadge(log.aksi)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
