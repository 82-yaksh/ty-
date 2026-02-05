
import React, { useState, useEffect } from 'react';
import { User, VideoItem, Page, RegisteredUser } from './types';
import { INITIAL_VIDEOS } from './constants';
import { APP_CONFIG } from './config';
import Login from './components/Login';
import VideoCard from './components/VideoCard';
import VideoUpload from './components/VideoUpload';
import AdSlot from './components/AdSlot';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState<Page>(Page.LOGIN);
  
  // Persistent Video Data
  const [videos, setVideos] = useState<VideoItem[]>(() => {
    const saved = localStorage.getItem('ty_studio_videos');
    return saved ? JSON.parse(saved) : INITIAL_VIDEOS;
  });

  // Persistent User Registry (Simulated Backend)
  const [allUsers, setAllUsers] = useState<RegisteredUser[]>(() => {
    const saved = localStorage.getItem('ty_studio_user_registry');
    return saved ? JSON.parse(saved) : [];
  });

  const [favorites, setFavorites] = useState<Set<string>>(() => {
    const saved = localStorage.getItem('ty_studio_favorites');
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });

  const [userLikes, setUserLikes] = useState<Record<string, 'like' | 'dislike' | null>>(() => {
    const saved = localStorage.getItem('ty_studio_user_likes');
    return saved ? JSON.parse(saved) : {};
  });

  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [sessionViewed, setSessionViewed] = useState<Set<string>>(new Set());

  // Sync with LocalStorage
  useEffect(() => {
    localStorage.setItem('ty_studio_videos', JSON.stringify(videos));
  }, [videos]);

  useEffect(() => {
    localStorage.setItem('ty_studio_user_registry', JSON.stringify(allUsers));
  }, [allUsers]);

  useEffect(() => {
    localStorage.setItem('ty_studio_favorites', JSON.stringify(Array.from(favorites)));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('ty_studio_user_likes', JSON.stringify(userLikes));
  }, [userLikes]);

  const handleLogin = (username: string) => {
    // Admin is ONLY granted if username matches the one in config.ts
    const finalIsAdmin = username.trim().toLowerCase() === APP_CONFIG.adminUsername.toLowerCase();
    const userId = Date.now().toString();

    const newUser: User = {
      id: userId,
      username,
      avatar: `https://ui-avatars.com/api/?name=${username}&background=random`,
      isAdmin: finalIsAdmin
    };

    // Register user if they don't exist in our simulated database
    setAllUsers(prev => {
      const exists = prev.find(u => u.username.toLowerCase() === username.toLowerCase());
      if (!exists) {
        return [...prev, { ...newUser, firstSeen: new Date().toLocaleDateString() }];
      }
      return prev;
    });

    setCurrentUser(newUser);
    setCurrentPage(Page.DASHBOARD);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentPage(Page.LOGIN);
    setSelectedVideo(null);
    setShowUpload(false);
  };

  const handleVideoClick = (video: VideoItem) => {
    if (!sessionViewed.has(video.id)) {
      setVideos(prev => prev.map(v => 
        v.id === video.id ? { ...v, views: v.views + 1 } : v
      ));
      setSessionViewed(prev => new Set(prev).add(video.id));
      setSelectedVideo({ ...video, views: video.views + 1 });
    } else {
      setSelectedVideo(video);
    }
    setCurrentPage(Page.PLAYER);
  };

  const handleAddVideo = (video: VideoItem) => {
    if (!currentUser?.isAdmin) return;
    setVideos([video, ...videos]);
    setShowUpload(false);
  };

  const handleDeleteVideo = (id: string) => {
    if (!currentUser?.isAdmin) return;
    if (window.confirm('PERMANENT ACTION: Delete this video from the studio?')) {
      setVideos(prev => prev.filter(v => v.id !== id));
      if (selectedVideo?.id === id) {
        setSelectedVideo(null);
        setCurrentPage(Page.DASHBOARD);
      }
      if (favorites.has(id)) {
        setFavorites(prev => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      }
    }
  }

  const toggleFavorite = (videoId: string) => {
    setFavorites(prev => {
      const newFavs = new Set(prev);
      if (newFavs.has(videoId)) newFavs.delete(videoId);
      else newFavs.add(videoId);
      return newFavs;
    });
  };

  const handleReaction = (videoId: string, type: 'like' | 'dislike') => {
    const currentReaction = userLikes[videoId];
    
    setVideos(prev => prev.map(v => {
      if (v.id !== videoId) return v;
      
      let newLikes = v.likes;
      let newDislikes = v.dislikes;

      if (currentReaction === 'like') newLikes = Math.max(0, newLikes - 1);
      if (currentReaction === 'dislike') newDislikes = Math.max(0, newDislikes - 1);

      const finalReaction = currentReaction === type ? null : type;
      if (finalReaction === 'like') newLikes++;
      if (finalReaction === 'dislike') newDislikes++;

      const updated = { ...v, likes: newLikes, dislikes: newDislikes };
      if (selectedVideo?.id === videoId) setSelectedVideo(updated);
      return updated;
    }));

    setUserLikes(prev => ({
      ...prev,
      [videoId]: currentReaction === type ? null : type
    }));
  };

  const filteredVideos = showOnlyFavorites 
    ? videos.filter(v => favorites.has(v.id)) 
    : videos;

  if (currentPage === Page.LOGIN) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white selection:bg-purple-500/30">
      <nav className="fixed left-0 top-0 h-full w-20 md:w-64 bg-black/40 backdrop-blur-xl border-r border-white/5 flex flex-col items-center md:items-stretch py-8 z-40 transition-all duration-300">
        <div className="px-6 mb-12 flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-lg shadow-purple-600/20">
            <i className="fa-solid fa-waveform text-white"></i>
          </div>
          <span className="hidden md:block text-xl font-bold tracking-tight uppercase">{APP_CONFIG.name}</span>
        </div>

        <div className="flex-1 space-y-2 px-4">
          <button 
            onClick={() => { setCurrentPage(Page.DASHBOARD); setShowOnlyFavorites(false); }}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${currentPage === Page.DASHBOARD && !showOnlyFavorites ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
          >
            <i className="fa-solid fa-house-chimney w-5"></i>
            <span className="hidden md:block font-medium">Dashboard</span>
          </button>
          
          <button 
            onClick={() => { setCurrentPage(Page.DASHBOARD); setShowOnlyFavorites(true); }}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${showOnlyFavorites ? 'bg-pink-600 text-white shadow-lg shadow-pink-600/20' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
          >
            <i className="fa-solid fa-heart w-5"></i>
            <span className="hidden md:block font-medium">Favorites</span>
          </button>

          {/* ADMIN ONLY LINK */}
          {currentUser?.isAdmin && (
            <button 
              onClick={() => setCurrentPage(Page.USERS)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${currentPage === Page.USERS ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
            >
              <i className="fa-solid fa-users-gear w-5"></i>
              <span className="hidden md:block font-medium">Users</span>
            </button>
          )}
          
          <div className="pt-8 px-2 hidden md:block">
            <AdSlot type="rectangle" className="h-32 opacity-60 hover:opacity-100" />
          </div>
        </div>

        <div className="px-4 mt-auto">
          <div className="flex items-center gap-3 p-2 md:bg-white/5 rounded-2xl border border-transparent md:hover:border-white/10 transition-colors">
            <img src={currentUser?.avatar} className="w-10 h-10 rounded-xl" alt="avatar" />
            <div className="hidden md:block flex-1 min-w-0">
              <p className="text-sm font-bold truncate">{currentUser?.username}</p>
              <p className="text-xs text-gray-500">{currentUser?.isAdmin ? 'Studio Admin' : 'Artist'}</p>
            </div>
            <button onClick={handleLogout} className="hidden md:block text-gray-500 hover:text-white transition-colors p-2">
              <i className="fa-solid fa-right-from-bracket"></i>
            </button>
          </div>
        </div>
      </nav>

      <main className="pl-20 md:pl-64 pt-6 pb-20 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-6">
          
          {/* DASHBOARD VIEW */}
          {currentPage === Page.DASHBOARD && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div>
                  <h1 className="text-4xl font-bold mb-2">
                    {showOnlyFavorites ? 'Your Favorites' : 'My Studio'}
                  </h1>
                  <p className="text-gray-400">
                    {showOnlyFavorites 
                      ? `Browsing ${favorites.size} saved tracks.` 
                      : `Welcome back, ${currentUser?.username}.`}
                  </p>
                </div>
                
                {currentUser?.isAdmin && (
                  <button 
                    onClick={() => setShowUpload(true)}
                    className="bg-white text-black font-bold px-6 py-3 rounded-xl hover:bg-gray-200 transition-all flex items-center gap-2 group shadow-xl active:scale-95"
                  >
                    <i className="fa-solid fa-plus group-hover:rotate-90 transition-transform"></i>
                    Add Video
                  </button>
                )}
              </header>

              <AdSlot type="banner" />

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredVideos.map(video => (
                  <VideoCard 
                    key={video.id} 
                    video={video} 
                    onClick={handleVideoClick} 
                    isAdmin={currentUser?.isAdmin}
                    onDelete={handleDeleteVideo}
                  />
                ))}
              </div>
            </div>
          )}

          {/* USER MANAGEMENT VIEW (ADMIN ONLY) */}
          {currentPage === Page.USERS && currentUser?.isAdmin && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <header className="mb-10">
                <h1 className="text-4xl font-bold mb-2">User Registry</h1>
                <p className="text-gray-400">Manage everyone who has accessed your studio on this device.</p>
              </header>

              <div className="glass rounded-3xl overflow-hidden border border-white/10">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-white/5 border-b border-white/10">
                        <th className="px-6 py-4 font-bold text-xs uppercase tracking-widest text-gray-400">User</th>
                        <th className="px-6 py-4 font-bold text-xs uppercase tracking-widest text-gray-400">Account Type</th>
                        <th className="px-6 py-4 font-bold text-xs uppercase tracking-widest text-gray-400">First Seen</th>
                        <th className="px-6 py-4 font-bold text-xs uppercase tracking-widest text-gray-400">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {allUsers.map((user) => (
                        <tr key={user.id} className="hover:bg-white/5 transition-colors group">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <img src={user.avatar} className="w-10 h-10 rounded-xl" alt="" />
                              <span className="font-bold group-hover:text-purple-400 transition-colors">{user.username}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${user.isAdmin ? 'bg-purple-500/20 text-purple-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                              {user.isAdmin ? 'Administrator' : 'Artist'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-gray-400 text-sm">
                            {user.firstSeen}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                              <span className="text-xs text-gray-500">Registered</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {allUsers.length === 0 && (
                <div className="text-center py-20 glass rounded-3xl mt-6 border-dashed border-2 border-white/10">
                  <p className="text-gray-500">No users have registered yet.</p>
                </div>
              )}
            </div>
          )}

          {/* PLAYER VIEW */}
          {currentPage === Page.PLAYER && selectedVideo && (
            <div className="animate-in fade-in zoom-in duration-500">
              <div className="flex justify-between items-center mb-8">
                <button 
                  onClick={() => setCurrentPage(Page.DASHBOARD)}
                  className="text-gray-400 hover:text-white transition-colors flex items-center gap-2 group"
                >
                  <i className="fa-solid fa-arrow-left group-hover:-translate-x-1 transition-transform"></i>
                  Back to Dashboard
                </button>

                {currentUser?.isAdmin && (
                  <button 
                    onClick={() => handleDeleteVideo(selectedVideo.id)}
                    className="px-4 py-2 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500 hover:text-white transition-all text-sm font-bold flex items-center gap-2"
                  >
                    <i className="fa-solid fa-trash-can"></i>
                    Delete from Studio
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2">
                  <div className="aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl relative group ring-1 ring-white/10">
                    <video 
                      src={selectedVideo.url} 
                      controls 
                      autoPlay
                      className="w-full h-full object-contain"
                    />
                  </div>
                  
                  <div className="mt-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                      <div>
                        <h2 className="text-3xl font-bold">{selectedVideo.title}</h2>
                        <div className="flex items-center gap-4 mt-2">
                          <p className="text-xl text-purple-400">{selectedVideo.artist}</p>
                          <span className="h-4 w-[1px] bg-white/10"></span>
                          <p className="text-gray-500 text-sm font-medium">
                            <i className="fa-solid fa-eye mr-2"></i>
                            {selectedVideo.views.toLocaleString()} views
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex bg-white/5 rounded-2xl p-1 border border-white/10">
                          <button 
                            onClick={() => handleReaction(selectedVideo.id, 'like')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${userLikes[selectedVideo.id] === 'like' ? 'bg-purple-600 text-white shadow-lg' : 'hover:bg-white/5 text-gray-400'}`}
                          >
                            <i className={`fa-${userLikes[selectedVideo.id] === 'like' ? 'solid' : 'regular'} fa-thumbs-up`}></i>
                            <span className="text-sm font-bold">{selectedVideo.likes}</span>
                          </button>
                          <button 
                            onClick={() => handleReaction(selectedVideo.id, 'dislike')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${userLikes[selectedVideo.id] === 'dislike' ? 'bg-zinc-700 text-white shadow-lg' : 'hover:bg-white/5 text-gray-400'}`}
                          >
                            <i className={`fa-${userLikes[selectedVideo.id] === 'dislike' ? 'solid' : 'regular'} fa-thumbs-down`}></i>
                            <span className="text-sm font-bold">{selectedVideo.dislikes}</span>
                          </button>
                        </div>
                        
                        <button 
                          onClick={() => toggleFavorite(selectedVideo.id)}
                          className={`w-12 h-12 rounded-2xl glass flex items-center justify-center transition-all ${favorites.has(selectedVideo.id) ? 'bg-pink-600 border-pink-500 text-white scale-110 shadow-lg shadow-pink-600/20' : 'hover:bg-white/10 text-gray-400'}`}
                        >
                          <i className={`fa-${favorites.has(selectedVideo.id) ? 'solid' : 'regular'} fa-heart text-xl`}></i>
                        </button>
                      </div>
                    </div>

                    <div className="p-6 rounded-3xl bg-white/5 border border-white/10">
                      <div className="flex items-center gap-2 mb-2 text-purple-300 font-bold uppercase text-xs tracking-widest">
                        <i className="fa-solid fa-robot"></i>
                        Gemini AI Analysis
                      </div>
                      <p className="text-gray-300 leading-relaxed">{selectedVideo.aiDescription}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="glass p-6 rounded-3xl">
                    <h4 className="font-bold mb-4 flex items-center gap-2 text-sm uppercase tracking-widest">Visual Vibe</h4>
                    <div className={`h-24 w-full bg-gradient-to-r ${selectedVideo.colorTheme} rounded-2xl mb-4 shadow-inner ring-1 ring-white/10`}></div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white/5 p-4 rounded-2xl border border-white/5 text-center">
                        <p className="text-xs text-gray-500 uppercase font-bold">Mood</p>
                        <p className="font-medium text-sm">{selectedVideo.mood}</p>
                      </div>
                      <div className="bg-white/5 p-4 rounded-2xl border border-white/5 text-center">
                        <p className="text-xs text-gray-500 uppercase font-bold">Type</p>
                        <p className="font-medium text-sm">Artist Pick</p>
                      </div>
                    </div>
                  </div>

                  <AdSlot type="sidebar" />

                  <div className="glass p-6 rounded-3xl">
                    <h4 className="font-bold mb-4 text-sm uppercase tracking-widest">Next for You</h4>
                    <div className="space-y-4">
                      {videos.filter(v => v.id !== selectedVideo.id).slice(0, 3).map(v => (
                        <div 
                          key={v.id} 
                          onClick={() => handleVideoClick(v)}
                          className="flex gap-4 cursor-pointer group"
                        >
                          <div className="w-24 h-16 rounded-lg overflow-hidden flex-shrink-0 ring-1 ring-white/10">
                            <img src={v.thumbnail} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold truncate text-sm group-hover:text-purple-400 transition-colors">{v.title}</p>
                            <p className="text-xs text-gray-500 truncate">{v.artist}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {showUpload && currentUser?.isAdmin && (
        <VideoUpload 
          onAdd={handleAddVideo} 
          onCancel={() => setShowUpload(false)} 
        />
      )}

      <div className="fixed top-0 right-0 -z-10 w-[800px] h-[800px] bg-purple-600/5 rounded-full blur-[150px] pointer-events-none"></div>
      <div className="fixed bottom-0 left-0 -z-10 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-[120px] pointer-events-none"></div>
    </div>
  );
};

export default App;
