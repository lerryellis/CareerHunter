-- Migration 002: User data key-value store for CV and profile

CREATE TABLE user_data (
  key TEXT PRIMARY KEY,
  value TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-update updated_at
CREATE TRIGGER trigger_user_data_updated_at
  BEFORE UPDATE ON user_data
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- RLS
ALTER TABLE user_data ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all access to user_data" ON user_data
  FOR ALL USING (true) WITH CHECK (true);

-- Seed with empty defaults
INSERT INTO user_data (key, value) VALUES ('cv', '');
INSERT INTO user_data (key, value) VALUES ('profile', '{}');
