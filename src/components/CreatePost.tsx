import { useState, useEffect } from 'react';
import { ImageSquare, X, Plus } from '@phosphor-icons/react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import OneShotWordmark from './OneShotWordmark';

interface CreatePostProps {
  onPostCreated: () => void;
}

export default function CreatePost({ onPostCreated }: CreatePostProps) {
  const { user } = useAuth();
  const [canPost, setCanPost] = useState(false);
  const [timeUntilNext, setTimeUntilNext] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    checkCanPost();
    const interval = setInterval(checkCanPost, 60000);
    return () => clearInterval(interval);
  }, [user]);

  const checkCanPost = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('posts')
      .select('created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!data) {
      setCanPost(true);
      setTimeUntilNext('');
      return;
    }

    const lastPostTime = new Date(data.created_at).getTime();
    const now = Date.now();
    const timeSincePost = now - lastPostTime;
    const timeUntilNextPost = 24 * 60 * 60 * 1000 - timeSincePost;

    if (timeUntilNextPost <= 0) {
      setCanPost(true);
      setTimeUntilNext('');
    } else {
      setCanPost(false);
      const hours = Math.floor(timeUntilNextPost / (60 * 60 * 1000));
      const minutes = Math.floor((timeUntilNextPost % (60 * 60 * 1000)) / (60 * 1000));
      setTimeUntilNext(`${hours}h ${minutes}m`);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be less than 5MB');
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setError('');
  };

  const handleSubmit = async () => {
    if (!user || uploading) return;
    if (!title.trim()) {
      setError('Please add a title for your post');
      return;
    }

    setUploading(true);
    setError('');

    try {
      let publicUrl: string | null = null;

      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${user.id}-${Date.now()}.${fileExt}`;
        const filePath = `posts/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('images')
          .upload(filePath, imageFile);

        if (uploadError) throw uploadError;

        const { data: { publicUrl: url } } = supabase.storage
          .from('images')
          .getPublicUrl(filePath);

        publicUrl = url;
      }

      const { error: insertError } = await supabase
        .from('posts')
        .insert({
          user_id: user.id,
          title: title.trim(),
          image_url: publicUrl,
        });

      if (insertError) throw insertError;

      setTitle('');
      setImageFile(null);
      setImagePreview('');
      setShowModal(false);
      onPostCreated();
      checkCanPost();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create post');
    } finally {
      setUploading(false);
    }
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview('');
  };

  const closeModal = () => {
    setShowModal(false);
    setTitle('');
    setImageFile(null);
    setImagePreview('');
    setError('');
  };

  if (!canPost) {
    return (
      <div className="bg-[#121214] border border-zinc-800/90 rounded-xl p-4 flex items-center justify-between gap-3 shadow-sm shadow-black/15">
        <div className="flex items-center gap-3 text-zinc-500 min-w-0 flex-wrap">
          <OneShotWordmark variant="inline" muted className="shrink-0" />
          <span className="text-sm leading-snug">Your next post is available in</span>
          <span className="text-red-400 font-semibold tabular-nums shrink-0">{timeUntilNext}</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-[#121214] border border-zinc-800/90 rounded-xl p-3 flex items-center gap-3 hover:border-zinc-700/90 transition-colors duration-200 shadow-sm shadow-black/15">
        <div className="shrink-0 pl-1 pr-0.5 border-r border-zinc-800/80">
          <OneShotWordmark variant="inline" />
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="flex-1 text-left bg-zinc-900/80 hover:bg-zinc-800/90 text-zinc-500 hover:text-zinc-300 text-sm px-4 py-2.5 rounded-lg border border-zinc-800/80 transition-colors"
        >
          Create a post…
        </button>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors shadow-md shadow-red-950/30"
        >
          <Plus size={18} weight="bold" />
          Post
        </button>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={closeModal}
            aria-hidden
          />

          <div className="relative bg-[#121214] border border-zinc-800/90 rounded-2xl w-full max-w-lg shadow-2xl shadow-black/50">
            <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800/80">
              <h2 className="text-white font-display font-semibold text-lg tracking-tight">Create a post</h2>
              <button
                type="button"
                onClick={closeModal}
                className="p-2 text-zinc-500 hover:text-white hover:bg-zinc-800/80 rounded-lg transition-colors"
              >
                <X size={22} weight="regular" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <input
                  type="text"
                  placeholder="Title *"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  maxLength={300}
                  className="w-full bg-zinc-900/80 border border-zinc-800/90 focus:border-red-500/80 focus:ring-1 focus:ring-red-500/30 text-white placeholder-zinc-600 text-sm px-4 py-3 rounded-xl outline-none transition-colors"
                />
                <div className="flex justify-end mt-1.5">
                  <span className="text-xs text-zinc-600">{title.length}/300</span>
                </div>
              </div>

              {!imagePreview ? (
                <label className="flex items-center gap-3 border border-dashed border-zinc-700/90 hover:border-red-500/60 rounded-xl px-4 py-3.5 cursor-pointer transition-colors group">
                  <ImageSquare size={22} weight="regular" className="text-zinc-500 group-hover:text-red-400 shrink-0 transition-colors" />
                  <div>
                    <span className="text-sm text-zinc-400 group-hover:text-zinc-300 transition-colors">Attach an image</span>
                    <span className="text-xs text-zinc-600 ml-2">(optional · max 5MB)</span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="hidden"
                  />
                </label>
              ) : (
                <div className="relative rounded-xl overflow-hidden ring-1 ring-zinc-800/90">
                  <img src={imagePreview} alt="Preview" className="w-full max-h-72 object-cover" />
                  <button
                    type="button"
                    onClick={clearImage}
                    className="absolute top-2 right-2 p-2 bg-black/65 hover:bg-black/85 rounded-full text-white transition-colors"
                  >
                    <X size={18} weight="bold" />
                  </button>
                </div>
              )}

              {error && (
                <div className="bg-red-500/10 border border-red-500/25 text-red-300 px-4 py-2.5 rounded-xl text-sm">
                  {error}
                </div>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 py-2.5 text-sm font-medium text-zinc-400 hover:text-white border border-zinc-800/90 hover:border-zinc-700 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={uploading || !title.trim()}
                  className="flex-1 py-2.5 text-sm font-semibold bg-red-600 hover:bg-red-500 disabled:bg-red-950 disabled:text-zinc-600 disabled:cursor-not-allowed text-white rounded-xl transition-colors"
                >
                  {uploading ? 'Posting…' : 'Post'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
