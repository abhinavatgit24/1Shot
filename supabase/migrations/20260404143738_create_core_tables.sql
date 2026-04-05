/*
  # Create Core Tables for College Community App

  ## Overview
  This migration creates the core database structure for a minimal college community app
  where users post one image per day, vote, comment, and give badges.

  ## New Tables
  
  ### 1. `posts`
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `image_url` (text) - URL of the uploaded image
  - `created_at` (timestamptz) - When the post was created
  
  ### 2. `votes`
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `post_id` (uuid, references posts)
  - `vote_type` (text) - Either 'upvote' or 'downvote'
  - `created_at` (timestamptz)
  - Unique constraint on (user_id, post_id) to ensure one vote per user per post
  
  ### 3. `comments`
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `post_id` (uuid, references posts)
  - `content` (text) - The comment text
  - `created_at` (timestamptz)
  
  ### 4. `badges`
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users) - Who gave the badge
  - `post_id` (uuid, references posts) - Which post received it
  - `badge_type` (text) - Type of badge (fire, funny, sad, savage)
  - `created_at` (timestamptz)
  
  ### 5. `profiles`
  - `id` (uuid, primary key, references auth.users)
  - `username` (text, unique) - User's display name
  - `created_at` (timestamptz)

  ## Security
  - RLS enabled on all tables
  - Users can only create posts if they haven't posted in the last 24 hours
  - Users can read all posts from last 24 hours
  - Users can give badges if under daily limit
  - Users can vote once per post
  - All authenticated users can comment
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create posts table
CREATE TABLE IF NOT EXISTS posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  image_url text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create votes table
CREATE TABLE IF NOT EXISTS votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  post_id uuid REFERENCES posts ON DELETE CASCADE NOT NULL,
  vote_type text NOT NULL CHECK (vote_type IN ('upvote', 'downvote')),
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, post_id)
);

-- Create comments table
CREATE TABLE IF NOT EXISTS comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  post_id uuid REFERENCES posts ON DELETE CASCADE NOT NULL,
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create badges table
CREATE TABLE IF NOT EXISTS badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  post_id uuid REFERENCES posts ON DELETE CASCADE NOT NULL,
  badge_type text NOT NULL CHECK (badge_type IN ('fire', 'funny', 'sad', 'savage')),
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS posts_user_id_idx ON posts(user_id);
CREATE INDEX IF NOT EXISTS posts_created_at_idx ON posts(created_at DESC);
CREATE INDEX IF NOT EXISTS votes_post_id_idx ON votes(post_id);
CREATE INDEX IF NOT EXISTS comments_post_id_idx ON comments(post_id);
CREATE INDEX IF NOT EXISTS badges_post_id_idx ON badges(post_id);
CREATE INDEX IF NOT EXISTS badges_user_id_created_at_idx ON badges(user_id, created_at);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create their own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Posts policies
CREATE POLICY "Anyone can view posts from last 24 hours"
  ON posts FOR SELECT
  TO authenticated
  USING (created_at > now() - interval '24 hours');

CREATE POLICY "Users can create one post per 24 hours"
  ON posts FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id AND
    NOT EXISTS (
      SELECT 1 FROM posts
      WHERE user_id = auth.uid()
      AND created_at > now() - interval '24 hours'
    )
  );

CREATE POLICY "Users can delete their own posts"
  ON posts FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Votes policies
CREATE POLICY "Users can view all votes"
  ON votes FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create votes"
  ON votes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own votes"
  ON votes FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own votes"
  ON votes FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Comments policies
CREATE POLICY "Users can view all comments"
  ON comments FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create comments"
  ON comments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own comments"
  ON comments FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Badges policies
CREATE POLICY "Users can view all badges"
  ON badges FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can give badges with daily limit"
  ON badges FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id AND
    (SELECT COUNT(*) FROM badges 
     WHERE user_id = auth.uid() 
     AND created_at > now() - interval '24 hours') < 5
  );