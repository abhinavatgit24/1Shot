export interface Post {
  id: string;
  user_id: string;
  image_url: string | null;
  title?: string;
  created_at: string;
  username?: string;
  vote_count?: number;
  user_vote?: 'upvote' | 'downvote' | null;
  comment_count?: number;
  badges?: {
    fire: number;
    funny: number;
    sad: number;
    savage: number;
  };
  /** Current user's badge on this post, if any */
  user_badge_on_post?: 'fire' | 'funny' | 'sad' | 'savage' | null;
}

export interface Comment {
  id: string;
  user_id: string;
  post_id: string;
  content: string;
  created_at: string;
  username?: string;
}

export interface Badge {
  id: string;
  user_id: string;
  post_id: string;
  badge_type: 'fire' | 'funny' | 'sad' | 'savage';
  created_at: string;
}

export interface Vote {
  id: string;
  user_id: string;
  post_id: string;
  vote_type: 'upvote' | 'downvote';
  created_at: string;
}
