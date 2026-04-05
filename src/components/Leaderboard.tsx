import { useState, useEffect } from 'react';
import { Trophy } from '@phosphor-icons/react';
import { supabase } from '../lib/supabase';
import { Post } from '../types';
import { useAuth } from '../contexts/AuthContext';
import PostCard from './PostCard';

export default function Leaderboard() {
  const { user } = useAuth();
  const [topPosts, setTopPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTopPosts();
  }, [user]);

  const loadTopPosts = async () => {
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

    enrichedPosts.sort((a, b) => {
      const byScore = (b.vote_count || 0) - (a.vote_count || 0);
      if (byScore !== 0) return byScore;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    setTopPosts(enrichedPosts.slice(0, 10));
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="text-zinc-500 text-sm font-medium">Loading leaderboard…</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3.5 mb-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/20">
          <Trophy size={26} weight="duotone" />
        </div>
        <div>
          <h2 className="font-display text-2xl font-semibold text-white tracking-tight">Top posts</h2>
          <p className="text-sm text-zinc-500 mt-0.5">By score · last 24 hours</p>
        </div>
      </div>

      {topPosts.length === 0 ? (
        <div className="bg-[#121214] border border-zinc-800/90 rounded-xl p-12 text-center shadow-sm shadow-black/15">
          <p className="text-zinc-500">No posts yet.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {topPosts.map((post, index) => (
            <PostCard
              key={post.id}
              post={post}
              onVoteChange={loadTopPosts}
              rank={index + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
