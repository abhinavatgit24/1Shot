import { useState } from 'react';
import { CaretUp, CaretDown, ChatCircle, Medal } from '@phosphor-icons/react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Post } from '../types';
import { timeAgo } from '../utils/time';
import CommentSection from './CommentSection';
import BadgeSelector from './BadgeSelector';

interface PostCardProps {
  post: Post;
  onVoteChange: () => void;
  rank?: number;
}

export default function PostCard({ post, onVoteChange, rank }: PostCardProps) {
  const { user } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [showBadges, setShowBadges] = useState(false);
  const [voting, setVoting] = useState(false);

  const handleVote = async (voteType: 'upvote' | 'downvote') => {
    if (!user || voting) return;
    setVoting(true);

    try {
      if (post.user_vote === voteType) {
        await supabase
          .from('votes')
          .delete()
          .eq('user_id', user.id)
          .eq('post_id', post.id);
      } else if (post.user_vote) {
        await supabase
          .from('votes')
          .update({ vote_type: voteType })
          .eq('user_id', user.id)
          .eq('post_id', post.id);
      } else {
        await supabase
          .from('votes')
          .insert({ user_id: user.id, post_id: post.id, vote_type: voteType });
      }
      onVoteChange();
    } catch (error) {
      console.error('Error voting:', error);
    } finally {
      setVoting(false);
    }
  };

  const getBadgeEmoji = (type: string) => {
    switch (type) {
      case 'fire': return '🔥';
      case 'funny': return '😂';
      case 'sad': return '😢';
      case 'savage': return '💀';
      default: return '';
    }
  };

  return (
    <div className="bg-[#121214] border border-zinc-800/90 rounded-xl overflow-hidden shadow-sm shadow-black/20 hover:border-zinc-700/90 transition-colors duration-200">
      <div className="p-4 sm:p-4">
        {rank && (
          <div className="inline-flex items-center justify-center min-w-[2rem] h-8 px-2 rounded-full bg-gradient-to-br from-red-600 to-red-700 text-white font-display font-semibold text-sm mb-3 shadow-md shadow-red-950/40">
            #{rank}
          </div>
        )}

        <div className="flex items-center gap-2 text-xs text-zinc-500 mb-2">
          <span className="font-medium text-zinc-300">{post.username}</span>
          <span className="text-zinc-600">·</span>
          <span>{timeAgo(post.created_at)}</span>
        </div>

        {post.title && (
          <h2 className="text-white font-semibold text-lg mb-3 leading-snug tracking-tight">{post.title}</h2>
        )}

        {post.image_url && (
          <img
            src={post.image_url}
            alt="Post"
            className="w-full rounded-lg mb-3 max-h-[600px] object-cover ring-1 ring-zinc-800/80"
            loading="lazy"
          />
        )}

        <div className="flex flex-wrap items-center gap-3 pt-3 mt-1 border-t border-zinc-800/80">
          <div className="flex items-center gap-0.5 rounded-lg bg-zinc-950/80 border border-zinc-800/90 px-0.5 py-0.5 shrink-0">
            <button
              type="button"
              onClick={() => handleVote('upvote')}
              disabled={voting}
              className={`p-1.5 rounded-md hover:bg-zinc-800/80 transition-colors ${
                post.user_vote === 'upvote' ? 'text-red-400' : 'text-zinc-500'
              }`}
              aria-label="Upvote"
            >
              <CaretUp size={22} weight={post.user_vote === 'upvote' ? 'fill' : 'regular'} />
            </button>
            <span
              className={`min-w-[1.75rem] text-center text-sm font-semibold tabular-nums ${
                (post.vote_count || 0) > 0
                  ? 'text-red-400'
                  : (post.vote_count || 0) < 0
                    ? 'text-sky-400'
                    : 'text-zinc-500'
              }`}
            >
              {post.vote_count || 0}
            </span>
            <button
              type="button"
              onClick={() => handleVote('downvote')}
              disabled={voting}
              className={`p-1.5 rounded-md hover:bg-zinc-800/80 transition-colors ${
                post.user_vote === 'downvote' ? 'text-sky-400' : 'text-zinc-500'
              }`}
              aria-label="Downvote"
            >
              <CaretDown size={22} weight={post.user_vote === 'downvote' ? 'fill' : 'regular'} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-100 transition-colors rounded-md px-1 py-0.5 -mx-1"
          >
            <ChatCircle size={20} weight="regular" className="shrink-0" />
            <span>{post.comment_count || 0} comments</span>
          </button>

          <button
            type="button"
            onClick={() => setShowBadges(!showBadges)}
            className="flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-100 transition-colors rounded-md px-1 py-0.5 -mx-1"
          >
            <Medal size={20} weight="regular" className="shrink-0" />
            <span>Badges</span>
          </button>

          {post.badges && (
            <div className="flex items-center gap-2 flex-wrap ml-auto">
              {Object.entries(post.badges).map(([type, count]) => {
                if (count > 0) {
                  return (
                    <span key={type} className="flex items-center gap-1 text-sm text-zinc-400">
                      {getBadgeEmoji(type)} {count}
                    </span>
                  );
                }
                return null;
              })}
            </div>
          )}
        </div>

        {showBadges && (
          <BadgeSelector
            postId={post.id}
            existingUserBadge={post.user_badge_on_post ?? null}
            onBadgeGiven={() => {
              setShowBadges(false);
              onVoteChange();
            }}
          />
        )}

        {showComments && (
          <CommentSection postId={post.id} onCommentAdded={onVoteChange} />
        )}
      </div>
    </div>
  );
}
