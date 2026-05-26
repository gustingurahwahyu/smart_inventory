import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseKey);

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          created_at: string;
        };
      };
      barang: {
        Row: {
          id: number;
          uid: string;
          nama_barang: string;
          kategori: string | null;
          status: 'ADA' | 'KELUAR';
          last_seen: string | null;
          created_at: string;
          updated_at: string;
        };
      };
      log_barang: {
        Row: {
          id: number;
          barang_id: number | null;
          uid: string;
          aksi: 'MASUK' | 'KELUAR';
          waktu: string;
          created_at: string;
          updated_at: string;
        };
      };
    };
  };
};
