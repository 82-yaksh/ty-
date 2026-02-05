
import React from 'react';
import { VideoItem } from '../types';

interface VideoCardProps {
  video: VideoItem;
  onClick: (video: VideoItem) => void;
  onDelete?: (id: string) => void;
  isAdmin?: boolean;
}

const VideoCard: React.FC<VideoCardProps> = ({ video, onClick, onDelete, isAdmin }) => {
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDelete) onDelete(video.id);
  };

  return (
    <div 
      onClick={() => onClick(video)}
      className="group relative cursor-pointer overflow-hidden rounded-2xl bg-zinc-900 border border-white/5 transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl hover:shadow-purple-500/10"
    >
      <div className="aspect-video relative overflow-hidden">
        <img 
          src={video.thumbnail} 
          alt={video.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        
        {/* Play Overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
            <i className="fa-solid fa-play text-black text-xl ml-1"></i>
          </div>
        </div>

        {/* Delete Button (Admin Only) */}
        {isAdmin && (
          <button 
            onClick={handleDelete}
            className="absolute top-3 left-3 w-8 h-8 bg-black/60 backdrop-blur-md text-red-500 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500 hover:text-white border border-white/10"
            title="Delete Video"
          >
            <i className="fa-solid fa-trash-can text-sm"></i>
          </button>
        )}

        <div className="absolute top-3 right-3 flex gap-2">
          <span className="bg-black/60 backdrop-blur-md text-[10px] uppercase font-bold px-2 py-1 rounded border border-white/10 flex items-center gap-1">
            <i className="fa-solid fa-eye text-gray-400"></i>
            {video.views.toLocaleString()}
          </span>
          <span className="bg-black/60 backdrop-blur-md text-[10px] uppercase font-bold px-2 py-1 rounded border border-white/10">
            {video.mood}
          </span>
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-lg font-bold truncate group-hover:text-purple-400 transition-colors">{video.title}</h3>
        <p className="text-gray-400 text-sm truncate">{video.artist}</p>
        <div className={`mt-3 h-1 w-full bg-gradient-to-r ${video.colorTheme} rounded-full opacity-60 group-hover:opacity-100 transition-opacity`}></div>
      </div>
    </div>
  );
};

export default VideoCard;
