import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Comment } from '../types';
import { timeAgo } from '../utils/time';

interface CommentSectionProps {
  postId: string;
  onCommentAdded: () => void;
}

export default function CommentSection({ postId, onCommentAdded }: CommentSectionProps) {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadComments();
  }, [postId]);

  const loadComments = async () => {
    const { data } = await supabase
      .from('comments')
      .select(`
        *,
        profiles:user_id (username)
      `)
      .eq('post_id', postId)
      .order('created_at', { ascending: false });

    if (data) {
      setComments(data.map(c => ({
        ...c,
        username: c.profiles?.username
      })));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newComment.trim() || loading) return;

    setLoading(true);
    try {
      await supabase
        .from('comments')
        .insert({
          user_id: user.id,
          post_id: postId,
          content: newComment.trim()
        });

      setNewComment('');
      await loadComments();
      onCommentAdded();
    } catch (error) {
      console.error('Error adding comment:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-4 pt-4 border-t border-zinc-800/80">
      <form onSubmit={handleSubmit} className="mb-4">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Add a comment…"
          className="w-full bg-zinc-900/80 border border-zinc-800/90 rounded-xl px-3 py-2.5 text-white placeholder-zinc-600 focus:outline-none focus:border-red-500/70 focus:ring-1 focus:ring-red-500/20 resize-none text-sm leading-relaxed"
          rows={3}
        />
        <button
          type="submit"
          disabled={loading || !newComment.trim()}
          className="mt-2 bg-red-600 hover:bg-red-500 disabled:bg-zinc-800 disabled:text-zinc-600 disabled:cursor-not-allowed text-white font-medium px-4 py-2 rounded-lg text-sm transition-colors"
        >
          {loading ? 'Posting…' : 'Comment'}
        </button>
      </form>

      <div className="space-y-3">
        {comments.map((comment) => (
          <div key={comment.id} className="bg-zinc-900/50 border border-zinc-800/60 rounded-xl p-3">
            <div className="flex items-center gap-2 text-xs text-zinc-500 mb-1.5">
              <span className="font-medium text-zinc-300">{comment.username}</span>
              <span className="text-zinc-700">·</span>
              <span>{timeAgo(comment.created_at)}</span>
            </div>
            <p className="text-zinc-100 text-sm leading-relaxed">{comment.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
