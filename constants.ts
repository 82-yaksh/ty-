
import { VideoItem } from './types';

export const INITIAL_VIDEOS: VideoItem[] = [
  {
    id: '1',
    title: 'Neon Nights',
    artist: 'VibeFlow',
    url: 'https://www.w3schools.com/html/mov_bbb.mp4',
    thumbnail: 'https://picsum.photos/seed/music1/800/450',
    mood: 'Energetic',
    aiDescription: 'A pulsing journey through a futuristic cityscape under neon lights.',
    colorTheme: 'from-purple-600 to-blue-500',
    views: 1250,
    likes: 450,
    dislikes: 12
  },
  {
    id: '2',
    title: 'Serene Sunset',
    artist: 'Lofi Girl',
    url: 'https://www.w3schools.com/html/movie.mp4',
    thumbnail: 'https://picsum.photos/seed/music2/800/450',
    mood: 'Chill',
    aiDescription: 'Calming acoustic melodies paired with soft, golden-hour visuals.',
    colorTheme: 'from-orange-500 to-red-400',
    views: 890,
    likes: 310,
    dislikes: 5
  }
];
