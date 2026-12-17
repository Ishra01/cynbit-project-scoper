CREATE TABLE IF NOT EXISTS leads (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  service     text        NOT NULL,
  stage       text        NOT NULL,
  description text        NOT NULL CHECK (char_length(description) <= 2000),
  budget      text        NOT NULL,
  timeline    text        NOT NULL,
  name        text        NOT NULL,
  email       text        NOT NULL,
  company     text        NOT NULL DEFAULT '',
  created_at  timestamptz NOT NULL DEFAULT now()
);
