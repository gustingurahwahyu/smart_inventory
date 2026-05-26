import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

interface RFIDScanRequest {
  uid: string;
  secret_key?: string;
}

interface RFIDScanResponse {
  status: 'success' | 'error';
  action: 'new' | 'updated';
  uid: string;
  nama_barang?: string;
  barang_status?: 'ADA' | 'KELUAR';
  message: string;
  timestamp: string;
}

export async function POST(request: NextRequest): Promise<NextResponse<RFIDScanResponse>> {
  try {
    const body: RFIDScanRequest = await request.json();
    const { uid, secret_key } = body;

    // Validate input
    if (!uid) {
      return NextResponse.json(
        {
          status: 'error',
          action: 'new',
          uid: '',
          message: 'UID tidak boleh kosong',
          timestamp: new Date().toISOString(),
        },
        { status: 400 }
      );
    }

    // Optional: Verify secret key (untuk security)
    const expectedKey = process.env.RFID_SECRET_KEY || 'your_rfid_secret_key_here';
    if (secret_key !== expectedKey) {
      return NextResponse.json(
        {
          status: 'error',
          action: 'new',
          uid: uid.toUpperCase(),
          message: 'Secret key tidak valid',
          timestamp: new Date().toISOString(),
        },
        { status: 401 }
      );
    }

    const upperUID = uid.toUpperCase();

    // Check if barang exists
    const { data: existingBarang, error: selectError } = await supabase
      .from('barang')
      .select('id, uid, nama_barang, kategori, status')
      .eq('uid', upperUID)
      .single();

    if (selectError && selectError.code !== 'PGRST116') {
      console.error('Database error:', selectError);
      return NextResponse.json(
        {
          status: 'error',
          action: 'new',
          uid: upperUID,
          message: 'Database error: ' + selectError.message,
          timestamp: new Date().toISOString(),
        },
        { status: 500 }
      );
    }

    // If barang doesn't exist, return "new" (user must register manually)
    if (!existingBarang) {
      return NextResponse.json(
        {
          status: 'success',
          action: 'new',
          uid: upperUID,
          message: 'Item baru terdeteksi. Silakan daftar di aplikasi',
          timestamp: new Date().toISOString(),
        },
        { status: 200 }
      );
    }

    // If barang exists, toggle status
    const newStatus = existingBarang.status === 'ADA' ? 'KELUAR' : 'ADA';
    const aksi = newStatus === 'ADA' ? 'MASUK' : 'KELUAR';

    // Update barang status
    const { error: updateError } = await supabase
      .from('barang')
      .update({
        status: newStatus,
        last_seen: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', existingBarang.id);

    if (updateError) {
      console.error('Update error:', updateError);
      return NextResponse.json(
        {
          status: 'error',
          action: 'updated',
          uid: upperUID,
          message: 'Gagal update status',
          timestamp: new Date().toISOString(),
        },
        { status: 500 }
      );
    }

    // Create log entry
    const { error: logError } = await supabase
      .from('log_barang')
      .insert({
        barang_id: existingBarang.id,
        uid: upperUID,
        aksi: aksi as 'MASUK' | 'KELUAR',
        waktu: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });

    if (logError) {
      console.error('Log error:', logError);
      // Don't fail the whole operation if logging fails
    }

    return NextResponse.json(
      {
        status: 'success',
        action: 'updated',
        uid: upperUID,
        nama_barang: existingBarang.nama_barang,
        barang_status: newStatus,
        message: `${existingBarang.nama_barang} - Status: ${newStatus}`,
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('API error:', error);
    return NextResponse.json(
      {
        status: 'error',
        action: 'new',
        uid: '',
        message: 'Internal server error: ' + error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}

export async function GET(): Promise<NextResponse> {
  return NextResponse.json(
    {
      message: 'RFID Scan API v1.0',
      endpoint: '/api/rfid-scan',
      method: 'POST',
      usage: {
        description: 'Send RFID UID untuk di-scan dan diproses',
        request_body: {
          uid: 'string (RFID card UID)',
          secret_key: 'string (optional, untuk security)',
        },
      },
      example_request: {
        url: 'POST /api/rfid-scan',
        body: {
          uid: 'A1B2C3D4',
          secret_key: 'your_rfid_secret_key_here',
        },
      },
      example_response_new_item: {
        status: 'success',
        action: 'new',
        uid: 'A1B2C3D4',
        message: 'Item baru terdeteksi. Silakan daftar di aplikasi',
        timestamp: '2026-05-27T10:00:00.000Z',
      },
      example_response_existing_item: {
        status: 'success',
        action: 'updated',
        uid: 'A1B2C3D4',
        nama_barang: 'Laptop Dell',
        barang_status: 'KELUAR',
        message: 'Laptop Dell - Status: KELUAR',
        timestamp: '2026-05-27T10:00:00.000Z',
      },
    },
    { status: 200 }
  );
}
