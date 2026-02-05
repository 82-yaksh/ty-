
export interface User {
  id: string;
  username: string;
  avatar: string;
  isAdmin: boolean;
}

export interface RegisteredUser extends User {
  firstSeen: string;
}

export interface VideoItem {
  id: string;
  title: string;
  artist: string;
  url: string;
  thumbnail: string;
  mood: string;
  aiDescription: string;
  colorTheme: string;
  views: number;
  likes: number;
  dislikes: number;
}

export enum Page {
  LOGIN = 'LOGIN',
  DASHBOARD = 'DASHBOARD',
  UPLOAD = 'UPLOAD',
  PLAYER = 'PLAYER',
  USERS = 'USERS'
}
