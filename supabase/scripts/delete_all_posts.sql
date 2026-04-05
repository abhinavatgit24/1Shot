-- Run in Supabase → SQL Editor (as a user with rights on public tables).
-- Removes every post. Rows in votes, comments, and badges that reference
-- those posts are removed automatically (ON DELETE CASCADE).

DELETE FROM posts;

-- Optional: faster full wipe of posts + dependent tables in one go:
-- TRUNCATE TABLE posts CASCADE;

-- Storage: deleting rows does NOT remove files from the `images` bucket.
-- In Dashboard → Storage → images, select all objects and delete if you want
-- orphaned images gone too.
