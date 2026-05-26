'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { getLogs, type LogBarang } from '@/lib/api';
import { formatTime, formatTimeShort } from '@/lib/utils';

export default function LogPage() {
  const [logs, setLogs] = useState<LogBarang[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState('');

  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getLogs({
        date: selectedDate || undefined,
        limit: 100,
      });
      setLogs(response.items);
    } catch (error) {
      console.error('Failed to fetch logs:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    fetchLogs();
  }, [selectedDate, fetchLogs]);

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

  // Group logs by date for better visualization
  const groupedLogs = logs.reduce((acc, log) => {
    const date = new Date(log.waktu).toLocaleDateString('id-ID');
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(log);
    return acc;
  }, {} as Record<string, LogBarang[]>);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Aktivitas Log</h1>
        <p className="page-subtitle">Lihat riwayat semua aktivitas scan RFID</p>
      </div>

      {/* Filter */}
      <section className="card">
        <label className="text-sm font-semibold text-slate-700 block mb-2">
          Filter Tanggal (Opsional)
        </label>
        <div className="flex gap-3">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="input-field flex-1"
          />
          {selectedDate && (
            <button
              onClick={() => setSelectedDate('')}
              className="btn-secondary"
            >
              Clear
            </button>
          )}
        </div>
      </section>

      {/* Logs Table */}
      <section className="rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="text-lg font-semibold text-slate-900">
            Daftar Aktivitas
            {selectedDate && (
              <span className="text-sm font-normal text-slate-500 ml-2">
                ({new Date(selectedDate).toLocaleDateString('id-ID')})
              </span>
            )}
          </h3>
          <p className="text-sm text-slate-500">
            Total: {logs.length} aktivitas
          </p>
        </div>

        {loading ? (
          <div className="px-5 py-12 text-center">
            <p className="text-sm text-slate-500">Loading...</p>
          </div>
        ) : logs.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="text-sm text-slate-500">
              {selectedDate ? 'Tidak ada aktivitas pada tanggal ini' : 'Belum ada aktivitas'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-4 py-3">Waktu</th>
                  <th className="px-4 py-3">UID</th>
                  <th className="px-4 py-3">Nama Barang</th>
                  <th className="px-4 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {formatTime(log.waktu)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">
                      {log.uid}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {log.nama_barang || '-'}
                    </td>
                    <td className="px-4 py-3">{actionBadge(log.aksi)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Stats */}
      {logs.length > 0 && (
        <section className="grid gap-4 grid-cols-2">
          <div className="card">
            <p className="text-xs font-semibold uppercase text-slate-400">Total Masuk</p>
            <p className="mt-3 text-3xl font-bold text-emerald-600">
              {logs.filter((l) => l.aksi === 'MASUK').length}
            </p>
          </div>
          <div className="card">
            <p className="text-xs font-semibold uppercase text-slate-400">Total Keluar</p>
            <p className="mt-3 text-3xl font-bold text-rose-600">
              {logs.filter((l) => l.aksi === 'KELUAR').length}
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
