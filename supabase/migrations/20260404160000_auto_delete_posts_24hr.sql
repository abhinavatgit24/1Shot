-- Enable pg_cron extension
create extension if not exists pg_cron;

-- Enable pg_net extension (needed for storage cleanup via HTTP)
create extension if not exists pg_net;

-- Schedule a job to delete posts older than 24 hours every hour
select cron.schedule(
  'delete-old-posts',       -- job name
  '0 * * * *',              -- every hour at :00
  $$
    -- Delete votes for old posts first (foreign key)
    delete from votes
    where post_id in (
      select id from posts
      where created_at < now() - interval '24 hours'
    );

    -- Delete comments for old posts (foreign key)
    delete from comments
    where post_id in (
      select id from posts
      where created_at < now() - interval '24 hours'
    );

    -- Delete badges for old posts (foreign key)
    delete from badges
    where post_id in (
      select id from posts
      where created_at < now() - interval '24 hours'
    );

    -- Finally delete the posts themselves
    -- (image_url stored separately in Storage — see note below)
    delete from posts
    where created_at < now() - interval '24 hours';
  $$
);
