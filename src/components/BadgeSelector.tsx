import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

type BadgeType = 'fire' | 'funny' | 'sad' | 'savage';

interface BadgeSelectorProps {
  postId: string;
  existingUserBadge: BadgeType | null;
  onBadgeGiven: () => void;
}

const BADGE_TYPES = [
  { type: 'fire' as const, emoji: '🔥', label: 'Fire' },
  { type: 'funny' as const, emoji: '😂', label: 'Funny' },
  { type: 'sad' as const, emoji: '😢', label: 'Sad' },
  { type: 'savage' as const, emoji: '💀', label: 'Savage' },
];

export default function BadgeSelector({
  postId,
  existingUserBadge,
  onBadgeGiven,
}: BadgeSelectorProps) {
  const { user } = useAuth();
  const [badgesLeft, setBadgesLeft] = useState(5);
  const [giving, setGiving] = useState(false);

  useEffect(() => {
    checkBadgesLeft();
  }, [user, postId]);

  const checkBadgesLeft = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('badges')
      .select('id')
      .eq('user_id', user.id)
      .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());

    if (data) {
      setBadgesLeft(Math.max(0, 5 - data.length));
    }
  };

  const handleGiveBadge = async (badgeType: BadgeType) => {
    if (!user || giving) return;
    if (existingUserBadge === badgeType) {
      onBadgeGiven();
      return;
    }

    setGiving(true);
    try {
      if (existingUserBadge) {
        const { error } = await supabase
          .from('badges')
          .update({ badge_type: badgeType })
          .eq('user_id', user.id)
          .eq('post_id', postId);

        if (error) {
          console.error('Error updating badge:', error);
          return;
        }
        onBadgeGiven();
        return;
      }

      if (badgesLeft <= 0) return;

      const { error } = await supabase.from('badges').insert({
        user_id: user.id,
        post_id: postId,
        badge_type: badgeType,
      });

      if (error) {
        console.error('Error giving badge:', error);
        return;
      }

      setBadgesLeft((n) => Math.max(0, n - 1));
      onBadgeGiven();
    } finally {
      setGiving(false);
    }
  };

  return (
    <div className="mt-4 p-4 bg-zinc-900/60 border border-zinc-800/80 rounded-xl">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-white font-medium text-sm tracking-tight">
          {existingUserBadge ? 'Your badge on this post' : 'Give a badge'}
        </h3>
        <span className="text-xs text-zinc-500">
          {!existingUserBadge && `${badgesLeft} left today`}
        </span>
      </div>

      {existingUserBadge && (
        <p className="text-xs text-zinc-600 mb-3 leading-relaxed">
          One badge per post from you — tap another to change it.
        </p>
      )}

      <div className="grid grid-cols-4 gap-2">
        {BADGE_TYPES.map(({ type, emoji, label }) => {
          const isYours = existingUserBadge === type;
          const disabledNew = !existingUserBadge && (giving || badgesLeft <= 0);
          const disabled = giving || disabledNew;

          return (
            <button
              key={type}
              type="button"
              onClick={() => handleGiveBadge(type)}
              disabled={disabled}
              className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-colors ${
                isYours
                  ? 'bg-red-950/50 ring-1 ring-red-500/40'
                  : 'bg-zinc-950/80 border border-zinc-800/60 hover:bg-zinc-800/80 hover:border-zinc-700/60'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <span className="text-2xl">{emoji}</span>
              <span className="text-xs text-zinc-500">{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
