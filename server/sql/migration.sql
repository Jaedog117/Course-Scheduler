-- server/sql/migration.sql
-- Final milestone: run ONCE on your team database, AFTER schema.sql and seed.sql.
-- Then run `node util/seed.js` from auth-server/ to create the hashed test users.
ALTER TABLE users ADD COLUMN password_hash VARCHAR(60) NOT NULL AFTER username;
