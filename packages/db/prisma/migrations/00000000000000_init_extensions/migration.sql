-- Extensions cần thiết. Phải chạy TRƯỚC migration đầu tiên do Prisma sinh.
-- (Khi `prisma migrate dev` chạy lần đầu, nó sẽ tự gọi file này theo thứ tự alphabet.)
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS ltree;
CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ltree GIST index sẽ thêm sau khi Prisma đã tạo bảng Person:
--   CREATE INDEX person_lineagepath_gist ON "Person" USING GIST ("lineagePath");
-- (đặt trong migration tiếp theo do prisma sinh, mục `--create-only`)
