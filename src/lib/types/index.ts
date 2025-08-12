// User Types
export interface User {
  id: string | number;
  username?: string;
  email: string;
  name: string;
  avatar: string;
  bio?: string;
  role: 'user' | 'admin';
  createdAt?: string;
  followers?: number;
  following?: number;
}

// Comment Types
export interface Comment {
  id: number;
  user: string;
  text: string;
  likes: number;
  createdAt?: string;
  replies?: Comment[];
}

// Content Types
export interface BaseContent {
  id: number;
  title?: string;
  name?: string;
  description: string;
  image?: string;
  likes: number;
  comments: Comment[];
  createdBy?: string | number;
  createdByName?: string;
  createdAt?: string;
  views?: number;
}

export interface Deity extends BaseContent {
  symbolism: string;
  mantras: string[];
  offerings: string[];
  festivals: string[];
}

export interface Bhajan extends BaseContent {
  artist: string;
  duration: string;
  deity: string;
  lyrics: string;
  audioUrl: string | null;
}

export interface Mantra extends BaseContent {
  sanskrit: string;
  transliteration: string;
  meaning: string;
  benefits: string[];
  audioUrl: string[] | null;
}

export interface Meditation extends BaseContent {
  duration: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  type: string;
  audioUrl: string | null;
}

export interface Festival extends BaseContent {
  date: string;
  traditions: string[];
  images: string[];
}

export interface Scripture extends BaseContent {
  author: string;
  language: string;
  verses?: number;
  chapters?: number;
}

export interface Personality extends BaseContent {
  birthDate?: string;
  deathDate?: string;
  teachings: string[];
  images: string[];
}

export interface SpiritualPractice extends BaseContent {
  difficulty: string;
  duration: string;
  benefits: string[];
  steps: string[];
}

export interface Puja extends BaseContent {
  deity: string;
  materials: string[];
  steps: string[];
  duration: string;
  benefits: string[];
}

// Form Types
export interface UploadFormData {
  title: string;
  description: string;
  tags?: string;
  file?: File | null;
  fileType?: string;
  [key: string]: any;
}

// Auth Types
export interface AuthResult {
  data?: any;
  error?: { message: string } | null;
}

export interface ProfileData {
  name: string;
  bio: string;
}

// Event Types
export interface CustomEvent<T = any> {
  detail: T;
}

// Supabase Session Types
export interface SupabaseSession {
  user: {
    id: string;
    email: string;
    user_metadata?: {
      full_name?: string;
      avatar_url?: string;
      role?: string;
    };
    created_at: string;
  };
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

// File Upload Types
export interface FileUploadMetadata {
  name: string;
  size: number;
  type: string;
  lastModified: Date;
  estimatedDimensions?: string;
  quality?: string;
  colorProfile?: string;
}

// Enhanced Content Types with better typing
export interface ContentBase {
  id: number;
  type: 'mantra' | 'bhajan' | 'deity' | 'meditation' | 'festival' | 'scripture' | 'personality' | 'puja' | 'practice';
  title: string;
  description?: string;
  image?: string;
  audio_url?: string;
  duration?: string;
  sanskrit?: string;
  transliteration?: string;
  benefits?: string;
  created_by: number;
  created_at: string;
  likes: number;
  views: number;
}

// Database Schema Types (matching Drizzle schema)
export interface DatabaseUser {
  id: number;
  username: string;
  email: string;
  name?: string;
  avatar?: string;
  bio?: string;
  followers: number;
  following: number;
}

export interface DatabaseContent {
  id: number;
  type: string;
  title?: string;
  description?: string;
  image?: string;
  audio_url?: string;
  duration?: string;
  sanskrit?: string;
  transliteration?: string;
  benefits?: string;
  created_by?: number;
  created_at?: Date;
  likes?: number;
  views?: number;
}

// Service Method Types
export type ContentType = 'mantra' | 'bhajan' | 'deity' | 'meditation' | 'festival' | 'scripture' | 'personality' | 'puja' | 'practice';
export type SortCriteria = 'popular' | 'recent' | 'title' | 'duration' | 'difficulty';

// Page Data Types (for SvelteKit load functions)
export interface PageData {
  mantras?: Mantra[];
  bhajans?: Bhajan[];
  deities?: Deity[];
  meditations?: Meditation[];
  festivals?: Festival[];
  scriptures?: Scripture[];
  personalities?: Personality[];
  practices?: SpiritualPractice[];
  pujaGuides?: Puja[];
}
