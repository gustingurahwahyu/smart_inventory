'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  getBarang,
  updateBarang,
  type Barang,
  type BarangResponse,
} from '@/lib/api';
import { showToast, formatTimeShort } from '@/lib/utils';

export default function BarangPage() {
  const [items, setItems] = useState<Barang[]>([]);
  const [filteredItems, setFilteredItems] = useState<Barang[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'' | 'ADA' | 'KELUAR'>('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editData, setEditData] = useState<{
    nama_barang: string;
    kategori: string | null;
  } | null>(null);

  const fetchBarang = useCallback(async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (searchTerm) params.q = searchTerm;
      if (statusFilter) params.status = statusFilter;

      const response: BarangResponse = await getBarang(params);
      setItems(response.items);
      setFilteredItems(response.items);
    } catch (error) {
      console.error('Failed to fetch barang:', error);
      showToast('Gagal memuat daftar barang', 'error');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, statusFilter]);

  useEffect(() => {
    const debounceTimer = setTimeout(fetchBarang, 300);
    return () => clearTimeout(debounceTimer);
  }, [searchTerm, statusFilter, fetchBarang]);

  const handleEdit = (barang: Barang) => {
    setEditingId(barang.id);
    setEditData({
      nama_barang: barang.nama_barang,
      kategori: barang.kategori,
    });
  };

  const handleSave = async (id: number) => {
    if (!editData) return;

    if (!editData.nama_barang.trim()) {
      showToast('Nama barang wajib diisi', 'warning');
      return;
    }

    try {
      setLoading(true);
      await updateBarang(id, editData);
      setEditingId(null);
      showToast('Barang berhasil diperbarui', 'success');
      fetchBarang();
    } catch (error) {
      console.error('Failed to update barang:', error);
      showToast('Gagal memperbarui barang', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditData(null);
  };

  const statusBadge = (status: string) => {
    const isAda = status === 'ADA';
    return (
      <span
        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${
          isAda
            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
            : 'border-rose-200 bg-rose-50 text-rose-800'
        }`}
      >
        <span
          className={`h-2 w-2 rounded-full ${isAda ? 'bg-emerald-500' : 'bg-rose-500'}`}
        ></span>
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Manajemen Barang</h1>
        <p className="page-subtitle">Kelola data barang RFID dan ubah nama dengan cepat.</p>
      </div>

      {/* Search & Filter */}
      <section className="card">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            placeholder="Cari nama, UID, atau kategori..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field flex-1"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="input-field w-40"
          >
            <option value="">Semua Status</option>
            <option value="ADA">ADA</option>
            <option value="KELUAR">KELUAR</option>
          </select>
          <button
            onClick={fetchBarang}
            disabled={loading}
            className="btn-primary disabled:opacity-50"
          >
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>
      </section>

      {/* Table */}
      <section className="rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="text-lg font-semibold text-slate-900">Daftar Barang</h3>
          <p className="text-sm text-slate-500">Klik simpan untuk memperbarui nama atau kategori.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-4 py-3">UID</th>
                <th className="px-4 py-3">Nama Barang</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Last Seen</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-sm text-slate-400">
                    Loading...
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-sm text-slate-400">
                    Belum ada data barang
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">{item.uid}</td>
                    <td className="px-4 py-3">
                      {editingId === item.id ? (
                        <input
                          type="text"
                          value={editData?.nama_barang || ''}
                          onChange={(e) =>
                            setEditData({
                              ...editData!,
                              nama_barang: e.target.value,
                            })
                          }
                          className="input-field w-full"
                        />
                      ) : (
                        <span>{item.nama_barang}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {editingId === item.id ? (
                        <input
                          type="text"
                          value={editData?.kategori || ''}
                          onChange={(e) =>
                            setEditData({
                              ...editData!,
                              kategori: e.target.value || null,
                            })
                          }
                          className="input-field w-full"
                        />
                      ) : (
                        <span className="text-slate-600">
                          {item.kategori || '-'}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">{statusBadge(item.status)}</td>
                    <td className="px-4 py-3 text-sm text-slate-500">
                      {formatTimeShort(item.last_seen)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {editingId === item.id ? (
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => handleSave(item.id)}
                            disabled={loading}
                            className="btn-primary disabled:opacity-50"
                          >
                            Simpan
                          </button>
                          <button
                            onClick={handleCancel}
                            className="btn-secondary"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleEdit(item)}
                          className="btn-secondary"
                        >
                          Edit
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
