import { useState, useEffect } from 'react';
import { Clock } from '@phosphor-icons/react';
import { supabase } from '../lib/supabase';
import { Post } from '../types';
import { useAuth } from '../contexts/AuthContext';
import PostCard from './PostCard';
import CreatePost from './CreatePost';

export default function Feed() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPosts();
  }, [user]);

  const loadPosts = async () => {
    if (!user) return;

    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

    const { data: postsData } = await supabase
      .from('posts')
      .select(`
        *,
        profiles:user_id (username)
      `)
      .gte('created_at', twentyFourHoursAgo)
      .order('created_at', { ascending: false });

    if (!postsData) {
      setLoading(false);
      return;
    }

    const postIds = postsData.map(p => p.id);

    const [
      { data: votesData },
      { data: commentsData },
      { data: badgesData },
      { data: userVotesData },
      { data: userBadgesOnPosts },
    ] = await Promise.all([
      supabase.from('votes').select('post_id, vote_type').in('post_id', postIds),
      supabase.from('comments').select('post_id').in('post_id', postIds),
      supabase.from('badges').select('post_id, badge_type').in('post_id', postIds),
      supabase.from('votes').select('post_id, vote_type').eq('user_id', user.id).in('post_id', postIds),
      supabase
        .from('badges')
        .select('post_id, badge_type')
        .eq('user_id', user.id)
        .in('post_id', postIds),
    ]);

    const enrichedPosts: Post[] = postsData.map(post => {
      const postVotes = votesData?.filter(v => v.post_id === post.id) || [];
      const upvotes = postVotes.filter(v => v.vote_type === 'upvote').length;
      const downvotes = postVotes.filter(v => v.vote_type === 'downvote').length;
      const voteCount = upvotes - downvotes;

      const userVote = userVotesData?.find(v => v.post_id === post.id);
      const userBadgeRow = userBadgesOnPosts?.find(b => b.post_id === post.id);

      const commentCount = commentsData?.filter(c => c.post_id === post.id).length || 0;

      const postBadges = badgesData?.filter(b => b.post_id === post.id) || [];
      const badges = {
        fire: postBadges.filter(b => b.badge_type === 'fire').length,
        funny: postBadges.filter(b => b.badge_type === 'funny').length,
        sad: postBadges.filter(b => b.badge_type === 'sad').length,
        savage: postBadges.filter(b => b.badge_type === 'savage').length,
      };

      return {
        ...post,
        username: post.profiles?.username,
        vote_count: voteCount,
        user_vote: userVote?.vote_type || null,
        comment_count: commentCount,
        badges,
        user_badge_on_post: userBadgeRow?.badge_type ?? null,
      };
    });

    setPosts(enrichedPosts);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="text-zinc-500 text-sm font-medium">Loading feed…</div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3.5">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-600/15 text-red-400 ring-1 ring-red-500/20">
          <Clock size={26} weight="duotone" />
        </div>
        <div>
          <h2 className="font-display text-2xl font-semibold text-white tracking-tight">Latest posts</h2>
          <p className="text-sm text-zinc-500 mt-0.5">Newest first · last 24 hours</p>
        </div>
      </div>

      <CreatePost onPostCreated={loadPosts} />

      {posts.length === 0 ? (
        <div className="bg-[#121214] border border-zinc-800/90 rounded-xl p-12 text-center shadow-sm shadow-black/15">
          <p className="text-zinc-500">No posts yet. Be the first to post today.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {posts.map(post => (
            <PostCard
              key={post.id}
              post={post}
              onVoteChange={loadPosts}
            />
          ))}
        </div>
      )}
    </div>
  );
}
