-- Create users table (if not exists from auth)
-- Supabase handles this automatically via Auth

-- Create barang table
CREATE TABLE barang (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  uid VARCHAR(64) NOT NULL UNIQUE,
  nama_barang VARCHAR(120) NOT NULL,
  kategori VARCHAR(120),
  status CHAR(6) NOT NULL DEFAULT 'ADA' CHECK(status IN ('ADA', 'KELUAR')),
  last_seen TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create indexes for barang
CREATE INDEX idx_barang_status ON barang(status);
CREATE INDEX idx_barang_last_seen ON barang(last_seen DESC);
CREATE INDEX idx_barang_updated_at ON barang(updated_at DESC);

-- Create log_barang table
CREATE TABLE log_barang (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  barang_id BIGINT REFERENCES barang(id) ON DELETE SET NULL,
  uid VARCHAR(64) NOT NULL,
  aksi CHAR(6) NOT NULL CHECK(aksi IN ('MASUK', 'KELUAR')),
  waktu TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create indexes for log_barang
CREATE INDEX idx_log_barang_barang_id ON log_barang(barang_id);
CREATE INDEX idx_log_barang_uid_waktu ON log_barang(uid, waktu DESC);
CREATE INDEX idx_log_barang_waktu ON log_barang(waktu DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE barang ENABLE ROW LEVEL SECURITY;
ALTER TABLE log_barang ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for barang
CREATE POLICY "Enable read access for authenticated users" ON barang
  FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Enable insert for authenticated users" ON barang
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Enable update for authenticated users" ON barang
  FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Enable delete for authenticated users" ON barang
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- Create RLS policies for log_barang
CREATE POLICY "Enable read access for authenticated users" ON log_barang
  FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Enable insert for authenticated users" ON log_barang
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_barang_updated_at
  BEFORE UPDATE ON barang
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_log_barang_updated_at
  BEFORE UPDATE ON log_barang
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
