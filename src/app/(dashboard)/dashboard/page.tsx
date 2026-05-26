'use client';

import React, { useState, useEffect } from 'react';
import { getBarang, type BarangResponse, type Barang } from '@/lib/api';
import { formatTimeShort } from '@/lib/utils';

export default function DashboardPage() {
  const [stats, setStats] = useState({ total: 0, ada: 0, keluar: 0 });
  const [items, setItems] = useState<Barang[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<string | null>(null);

  const fetchData = React.useCallback(async () => {
    try {
      setLoading(true);
      const response = await getBarang({ limit: 3 });
      setStats(response.meta.stats);
      setItems(response.items);
      setLastUpdate(response.meta.last_update);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3000); // Auto-refresh every 3 seconds
    return () => clearInterval(interval);
  }, [fetchData]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Pantau status inventori secara real-time</p>
      </div>

      {/* Stats Cards */}
      <section className="grid gap-4 grid-cols-3">
        <div className="stat-card">
          <p className="text-xs font-semibold uppercase text-slate-400">Total Items</p>
          <p className="mt-3 text-3xl font-bold text-slate-900">{stats.total}</p>
          <p className="text-xs text-slate-500 mt-1">Registered in system</p>
        </div>
        <div className="stat-card">
          <p className="text-xs font-semibold uppercase text-slate-400">Available</p>
          <p className="mt-3 text-3xl font-bold text-emerald-600">{stats.ada}</p>
          <p className="text-xs text-slate-500 mt-1">Ready to use</p>
        </div>
        <div className="stat-card">
          <p className="text-xs font-semibold uppercase text-slate-400">Checked Out</p>
          <p className="mt-3 text-3xl font-bold text-rose-600">{stats.keluar}</p>
          <p className="text-xs text-slate-500 mt-1">Currently in use</p>
        </div>
      </section>

      {/* Recent Items */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Recent Items</h3>
            <p className="text-sm text-slate-500">Real-time updates every 3 seconds</p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500"></span>
            Auto refresh
          </div>
        </div>

        {loading ? (
          <div className="grid gap-4 grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card animate-pulse">
                <div className="h-10 w-10 rounded-lg bg-slate-200"></div>
                <div className="mt-3 h-4 w-full bg-slate-200 rounded"></div>
                <div className="mt-2 h-3 w-2/3 bg-slate-200 rounded"></div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-sm text-slate-500">Belum ada data barang</p>
          </div>
        ) : (
          <div className="grid gap-4 grid-cols-3">
            {items.map((item) => {
              const statusColor =
                item.status === 'ADA'
                  ? { bg: 'bg-blue-100', text: 'text-blue-600', dot: 'bg-blue-500' }
                  : { bg: 'bg-purple-100', text: 'text-purple-600', dot: 'bg-purple-500' };

              return (
                <div
                  key={item.id}
                  className="card hover:shadow-md transition cursor-pointer"
                >
                  <div className="flex items-start justify-between">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-lg ${statusColor.bg}`}
                    >
                      <svg
                        className={`h-5 w-5 ${statusColor.text}`}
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
                    <span
                      className={`h-2 w-2 rounded-full ${statusColor.dot}`}
                    ></span>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-slate-400 uppercase">
                    {item.status}
                  </p>
                  <h4 className="mt-1 text-sm font-semibold text-slate-900 truncate">
                    {item.nama_barang}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    Last seen {formatTimeShort(item.last_seen)}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Last Update Info */}
      {lastUpdate && (
        <div className="text-center text-xs text-slate-500">
          Last updated: {formatTimeShort(lastUpdate)}
        </div>
      )}
    </div>
  );
}
