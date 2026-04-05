-- One badge per user per post; allow changing type via UPDATE
DELETE FROM badges a
WHERE EXISTS (
  SELECT 1 FROM badges b
  WHERE b.user_id = a.user_id
    AND b.post_id = a.post_id
    AND b.id < a.id
);

ALTER TABLE badges
  ADD CONSTRAINT badges_user_id_post_id_key UNIQUE (user_id, post_id);

CREATE POLICY "Users can update their own badges"
  ON badges FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
