
import React, { useState } from 'react';
import { analyzeVideoContext } from '../services/geminiService';
import { VideoItem } from '../types';

interface VideoUploadProps {
  onAdd: (video: VideoItem) => void;
  onCancel: () => void;
}

const VideoUpload: React.FC<VideoUploadProps> = ({ onAdd, onCancel }) => {
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [url, setUrl] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAnalyzing(true);

    const aiResult = await analyzeVideoContext(title, artist);

    const newVideo: VideoItem = {
      id: Date.now().toString(),
      title,
      artist,
      url,
      thumbnail: `https://picsum.photos/seed/${title}/800/450`,
      ...aiResult
    };

    onAdd(newVideo);
    setIsAnalyzing(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="glass w-full max-w-xl p-8 rounded-3xl relative animate-in fade-in zoom-in duration-300">
        <button 
          onClick={onCancel}
          className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
        >
          <i className="fa-solid fa-xmark text-2xl"></i>
        </button>

        <h2 className="text-3xl font-bold mb-6 flex items-center gap-3">
          <i className="fa-solid fa-cloud-arrow-up text-purple-500"></i>
          Add New Video
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Video Title</label>
            <input 
              type="text" 
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Midnight Waves"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-purple-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Artist Name</label>
            <input 
              type="text" 
              required
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              placeholder="e.g. Dreamscape Project"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-purple-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Video URL (MP4 or Direct Link)</label>
            <input 
              type="url" 
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-purple-500 outline-none"
            />
          </div>

          <div className="bg-purple-500/10 p-4 rounded-xl flex items-start gap-3 border border-purple-500/20">
            <i className="fa-solid fa-wand-magic-sparkles text-purple-400 mt-1"></i>
            <p className="text-xs text-purple-200">
              Gemini AI will automatically analyze your title and artist to generate a description, mood, and color palette.
            </p>
          </div>

          <div className="flex gap-4 pt-4">
            <button 
              type="button"
              onClick={onCancel}
              className="flex-1 py-3 rounded-xl border border-white/10 hover:bg-white/5 transition-colors font-semibold"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={isAnalyzing}
              className={`flex-1 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 transition-colors font-bold shadow-lg shadow-purple-600/20 flex items-center justify-center gap-2 ${isAnalyzing ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isAnalyzing ? (
                <>
                  <i className="fa-solid fa-spinner animate-spin"></i>
                  Analyzing...
                </>
              ) : (
                'Add to Library'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VideoUpload;
