-- Initial setup: extensions and indexes hints
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS btree_gin;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Encoding sanity check
SELECT current_setting('server_encoding');
