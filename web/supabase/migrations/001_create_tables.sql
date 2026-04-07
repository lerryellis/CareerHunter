-- CareerHunter database schema
-- Migration 001: Create applications and reports tables

-- Custom enum types
CREATE TYPE application_status AS ENUM (
  'evaluated',
  'applied',
  'responded',
  'interview',
  'offer',
  'rejected',
  'discarded',
  'skip'
);

CREATE TYPE archetype AS ENUM (
  'LLMOps',
  'Agentic',
  'Technical PM',
  'Solutions Architect',
  'Forward Deployed',
  'Transformation'
);

-- Applications table
CREATE TABLE applications (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  number        INTEGER NOT NULL UNIQUE,
  date          DATE NOT NULL DEFAULT CURRENT_DATE,
  company       TEXT NOT NULL,
  role          TEXT NOT NULL,
  score         NUMERIC(3,1),
  status        application_status NOT NULL DEFAULT 'evaluated',
  has_pdf       BOOLEAN NOT NULL DEFAULT FALSE,
  notes         TEXT,
  url           TEXT,
  archetype     archetype,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT unique_company_role UNIQUE (company, role)
);

-- Reports table
CREATE TABLE reports (
  id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  application_id      BIGINT NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  archetype           TEXT,
  domain              TEXT,
  "function"          TEXT,
  seniority           TEXT,
  remote              TEXT,
  team_size           TEXT,
  tldr                TEXT,
  cv_matches          JSONB,
  cv_gaps             JSONB,
  gap_score           NUMERIC(3,1),
  level_strategy      TEXT,
  downlevel_risk      TEXT,
  market_range        TEXT,
  company_range       TEXT,
  target_range        TEXT,
  comp_score          NUMERIC(3,1),
  cv_changes          JSONB,
  linkedin_changes    JSONB,
  star_stories        JSONB,
  red_flag_questions  JSONB,
  case_study          TEXT,
  score_cv_match      NUMERIC(3,1),
  score_north_star    NUMERIC(3,1),
  score_compensation  NUMERIC(3,1),
  score_growth        NUMERIC(3,1),
  score_culture       NUMERIC(3,1),
  score_technical     NUMERIC(3,1),
  score_remote        NUMERIC(3,1),
  score_company_stage NUMERIC(3,1),
  score_team_quality  NUMERIC(3,1),
  score_red_flags     NUMERIC(3,1),
  final_score         NUMERIC(3,1),
  raw_markdown        TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_applications_score ON applications(score DESC NULLS LAST);
CREATE INDEX idx_applications_archetype ON applications(archetype);
CREATE INDEX idx_applications_date ON applications(date DESC);
CREATE INDEX idx_applications_company ON applications(company);
CREATE INDEX idx_reports_application_id ON reports(application_id);
CREATE INDEX idx_reports_final_score ON reports(final_score DESC NULLS LAST);

-- Unique constraint: one report per application
CREATE UNIQUE INDEX idx_reports_application_unique ON reports(application_id);

-- Auto-update updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_applications_updated_at
  BEFORE UPDATE ON applications
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (enable but allow all for now; tighten per-user later)
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all access to applications" ON applications
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all access to reports" ON reports
  FOR ALL USING (true) WITH CHECK (true);
