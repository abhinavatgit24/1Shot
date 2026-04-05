import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://tedqijqleaokxqxamgmw.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRlZHFpanFsZWFva3hxeGFtZ213Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUzMTYxOTgsImV4cCI6MjA5MDg5MjE5OH0.PgcfKIud8cA_0xUJyeb3GsAKJQXhEj5zR262XQHggMo';

export const supabase = createClient(supabaseUrl, supabaseKey);

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          created_at: string;
        };
        Insert: {
          id: string;
          username: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          username?: string;
          created_at?: string;
        };
      };
      posts: {
        Row: {
          id: string;
          user_id: string;
          image_url: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          image_url: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          image_url?: string;
          created_at?: string;
        };
      };
      votes: {
        Row: {
          id: string;
          user_id: string;
          post_id: string;
          vote_type: 'upvote' | 'downvote';
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          post_id: string;
          vote_type: 'upvote' | 'downvote';
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          post_id?: string;
          vote_type?: 'upvote' | 'downvote';
          created_at?: string;
        };
      };
      comments: {
        Row: {
          id: string;
          user_id: string;
          post_id: string;
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          post_id: string;
          content: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          post_id?: string;
          content?: string;
          created_at?: string;
        };
      };
      badges: {
        Row: {
          id: string;
          user_id: string;
          post_id: string;
          badge_type: 'fire' | 'funny' | 'sad' | 'savage';
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          post_id: string;
          badge_type: 'fire' | 'funny' | 'sad' | 'savage';
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          post_id?: string;
          badge_type?: 'fire' | 'funny' | 'sad' | 'savage';
          created_at?: string;
        };
      };
    };
  };
};
