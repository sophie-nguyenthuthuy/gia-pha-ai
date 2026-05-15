-- Extensions cần cho gia phả:
--   pg_trgm  → tìm tên gần đúng (Nguyễn Văn An ↔ Nguyen Van An)
--   ltree    → biểu diễn cây phả hệ, truy vấn tổ tiên / hậu duệ O(log)
--   unaccent → bỏ dấu khi index search
--   uuid-ossp → khoá chính UUID
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS ltree;
CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Text search config cho tiếng Việt không dấu
CREATE TEXT SEARCH CONFIGURATION IF NOT EXISTS vi_unaccent ( COPY = simple );
ALTER TEXT SEARCH CONFIGURATION vi_unaccent
  ALTER MAPPING FOR hword, hword_part, word
  WITH unaccent, simple;
