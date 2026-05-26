import { supabase } from './supabase';

export interface Barang {
  id: number;
  uid: string;
  nama_barang: string;
  kategori: string | null;
  status: 'ADA' | 'KELUAR';
  last_seen: string | null;
  created_at: string;
  updated_at: string;
}

export interface LogBarang {
  id: number;
  barang_id: number | null;
  uid: string;
  aksi: 'MASUK' | 'KELUAR';
  waktu: string;
  nama_barang?: string;
  created_at: string;
  updated_at: string;
}

export interface BarangStats {
  total: number;
  ada: number;
  keluar: number;
}

export interface BarangResponse {
  items: Barang[];
  meta: {
    stats: BarangStats;
    last_update: string | null;
    last_scan: any;
  };
}

export interface LogResponse {
  items: LogBarang[];
  meta: {
    last_update: string | null;
    last_scan: any;
  };
}

// Get all barang with filters
export async function getBarang(params?: {
  q?: string;
  status?: 'ADA' | 'KELUAR';
  limit?: number;
}): Promise<BarangResponse> {
  let query = supabase
    .from('barang')
    .select('*')
    .order('updated_at', { ascending: false });

  if (params?.q) {
    const searchTerm = params.q.toLowerCase();
    query = query.or(
      `nama_barang.ilike.%${searchTerm}%,uid.ilike.%${searchTerm}%,kategori.ilike.%${searchTerm}%`
    );
  }

  if (params?.status) {
    query = query.eq('status', params.status);
  }

  if (params?.limit) {
    query = query.limit(Math.min(params.limit, 200));
  }

  const { data: items, error } = await query;
  if (error) throw error;

  // Get stats
  const { count: total } = await supabase
    .from('barang')
    .select('*', { count: 'exact', head: true });

  const { count: ada } = await supabase
    .from('barang')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'ADA');

  const { count: keluar } = await supabase
    .from('barang')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'KELUAR');

  const { data: lastItem } = await supabase
    .from('barang')
    .select('updated_at')
    .order('updated_at', { ascending: false })
    .limit(1)
    .single();

  return {
    items: items || [],
    meta: {
      stats: {
        total: total || 0,
        ada: ada || 0,
        keluar: keluar || 0,
      },
      last_update: lastItem?.updated_at || null,
      last_scan: null,
    },
  };
}

// Create new barang
export async function createBarang(barang: {
  uid: string;
  nama_barang: string;
  kategori?: string | null;
}): Promise<Barang> {
  const { data, error } = await supabase
    .from('barang')
    .insert([
      {
        uid: barang.uid.toUpperCase().trim(),
        nama_barang: barang.nama_barang,
        kategori: barang.kategori || null,
        status: 'ADA',
        last_seen: new Date().toISOString(),
      },
    ])
    .select()
    .single();

  if (error) throw error;

  // Create initial log
  await supabase.from('log_barang').insert([
    {
      barang_id: data.id,
      uid: data.uid,
      aksi: 'MASUK',
      waktu: new Date().toISOString(),
    },
  ]);

  return data;
}

// Update barang
export async function updateBarang(
  id: number,
  updates: { nama_barang: string; kategori?: string | null }
): Promise<Barang> {
  const { data, error } = await supabase
    .from('barang')
    .update({
      nama_barang: updates.nama_barang,
      kategori: updates.kategori || null,
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Get logs with optional filters
export async function getLogs(params?: {
  date?: string;
  limit?: number;
}): Promise<LogResponse> {
  let query = supabase
    .from('log_barang')
    .select('*, barang:barang(nama_barang, uid, status)')
    .order('waktu', { ascending: false });

  if (params?.date) {
    const date = new Date(params.date);
    const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const endOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
    query = query.gte('waktu', startOfDay.toISOString()).lt('waktu', endOfDay.toISOString());
  }

  const limit = params?.limit ? Math.min(params.limit, 200) : 50;
  query = query.limit(limit);

  const { data: items, error } = await query;
  if (error) throw error;

  const { data: lastLog } = await supabase
    .from('log_barang')
    .select('waktu')
    .order('waktu', { ascending: false })
    .limit(1)
    .single();

  return {
    items: items || [],
    meta: {
      last_update: lastLog?.waktu || null,
      last_scan: null,
    },
  };
}

// RFID Scan
export async function scanRFID(uid: string): Promise<{
  status: 'new' | 'updated';
  aksi?: 'MASUK' | 'KELUAR';
  uid: string;
  barang?: Barang;
}> {
  uid = uid.toUpperCase().trim();

  // Check if barang exists
  const { data: barang, error: findError } = await supabase
    .from('barang')
    .select('*')
    .eq('uid', uid)
    .single();

  if (findError && findError.code !== 'PGRST116') {
    throw findError;
  }

  if (!barang) {
    // New UID
    return { status: 'new', uid };
  }

  // Toggle status
  const newStatus = barang.status === 'ADA' ? 'KELUAR' : 'ADA';
  const aksi = barang.status === 'ADA' ? 'KELUAR' : 'MASUK';

  // Update barang
  const { data: updated, error: updateError } = await supabase
    .from('barang')
    .update({
      status: newStatus,
      last_seen: new Date().toISOString(),
    })
    .eq('id', barang.id)
    .select()
    .single();

  if (updateError) throw updateError;

  // Create log
  await supabase.from('log_barang').insert([
    {
      barang_id: barang.id,
      uid: uid,
      aksi: aksi,
      waktu: new Date().toISOString(),
    },
  ]);

  return {
    status: 'updated',
    aksi,
    uid,
    barang: updated,
  };
}
