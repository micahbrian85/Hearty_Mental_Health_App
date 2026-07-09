export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          is_anonymous: boolean;
          avatar_url: string | null;
          preferences: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name?: string | null;
          is_anonymous?: boolean;
          avatar_url?: string | null;
          preferences?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          display_name?: string | null;
          is_anonymous?: boolean;
          avatar_url?: string | null;
          preferences?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };
      assessments: {
        Row: {
          id: string;
          user_id: string;
          assessment_type: 'PHQ-9' | 'GAD-7';
          responses: Json;
          score: number;
          severity_level: 'minimal' | 'mild' | 'moderate' | 'moderately-severe' | 'severe';
          recommendations: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          assessment_type: 'PHQ-9' | 'GAD-7';
          responses: Json;
          score: number;
          severity_level: 'minimal' | 'mild' | 'moderate' | 'moderately-severe' | 'severe';
          recommendations?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          assessment_type?: 'PHQ-9' | 'GAD-7';
          responses?: Json;
          score?: number;
          severity_level?: 'minimal' | 'mild' | 'moderate' | 'moderately-severe' | 'severe';
          recommendations?: string | null;
          created_at?: string;
        };
      };
      mood_entries: {
        Row: {
          id: string;
          user_id: string;
          mood_level: number;
          stress_level: number | null;
          emotions: string[];
          journal_entry: string | null;
          activities: string[];
          entry_date: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          mood_level: number;
          stress_level?: number | null;
          emotions?: string[];
          journal_entry?: string | null;
          activities?: string[];
          entry_date?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          mood_level?: number;
          stress_level?: number | null;
          emotions?: string[];
          journal_entry?: string | null;
          activities?: string[];
          entry_date?: string;
          created_at?: string;
        };
      };
      resources: {
        Row: {
          id: string;
          title: string;
          content_type: 'article' | 'video' | 'podcast' | 'tip';
          category: string;
          description: string | null;
          content_url: string | null;
          thumbnail_url: string | null;
          duration_minutes: number | null;
          tags: string[];
          is_featured: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          content_type: 'article' | 'video' | 'podcast' | 'tip';
          category: string;
          description?: string | null;
          content_url?: string | null;
          thumbnail_url?: string | null;
          duration_minutes?: number | null;
          tags?: string[];
          is_featured?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          content_type?: 'article' | 'video' | 'podcast' | 'tip';
          category?: string;
          description?: string | null;
          content_url?: string | null;
          thumbnail_url?: string | null;
          duration_minutes?: number | null;
          tags?: string[];
          is_featured?: boolean;
          created_at?: string;
        };
      };
      counselors: {
        Row: {
          id: string;
          name: string;
          credentials: string;
          specializations: string[];
          bio: string | null;
          avatar_url: string | null;
          availability: Json;
          rating: number;
          total_sessions: number;
          is_available: boolean;
          contact_info: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          credentials: string;
          specializations?: string[];
          bio?: string | null;
          avatar_url?: string | null;
          availability?: Json;
          rating?: number;
          total_sessions?: number;
          is_available?: boolean;
          contact_info?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          credentials?: string;
          specializations?: string[];
          bio?: string | null;
          avatar_url?: string | null;
          availability?: Json;
          rating?: number;
          total_sessions?: number;
          is_available?: boolean;
          contact_info?: Json;
          created_at?: string;
        };
      };
      community_topics: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          icon: string | null;
          color: string;
          post_count: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          icon?: string | null;
          color?: string;
          post_count?: number;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          icon?: string | null;
          color?: string;
          post_count?: number;
          is_active?: boolean;
          created_at?: string;
        };
      };
      community_posts: {
        Row: {
          id: string;
          user_id: string;
          topic_id: string;
          title: string;
          content: string;
          is_anonymous: boolean;
          like_count: number;
          comment_count: number;
          is_flagged: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          topic_id: string;
          title: string;
          content: string;
          is_anonymous?: boolean;
          like_count?: number;
          comment_count?: number;
          is_flagged?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          topic_id?: string;
          title?: string;
          content?: string;
          is_anonymous?: boolean;
          like_count?: number;
          comment_count?: number;
          is_flagged?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}
