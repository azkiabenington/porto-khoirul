export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          role: 'admin' | 'editor';
          bio: string | null;
          title: string | null;
          location: string | null;
          resume_url: string | null;
          updated_at: string;
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          avatar_url?: string | null;
          role?: 'admin' | 'editor';
          bio?: string | null;
          title?: string | null;
          location?: string | null;
          resume_url?: string | null;
          updated_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          role?: 'admin' | 'editor';
          bio?: string | null;
          title?: string | null;
          location?: string | null;
          resume_url?: string | null;
          updated_at?: string;
          created_at?: string;
        };
      };
      social_links: {
        Row: {
          id: number;
          profile_id: string;
          platform: string;
          url: string;
          is_visible: boolean;
          created_at: string;
        };
        Insert: {
          id?: number;
          profile_id: string;
          platform: string;
          url: string;
          is_visible?: boolean;
          created_at?: string;
        };
        Update: {
          id?: number;
          profile_id?: string;
          platform?: string;
          url?: string;
          is_visible?: boolean;
          created_at?: string;
        };
      };
      projects: {
        Row: {
          id: number;
          slug: string;
          title: string;
          description: string;
          content_markdown: string | null;
          thumbnail_url: string | null;
          gallery_urls: string[];
          tech_stack: string[];
          category: 'web' | 'automation' | 'iot' | 'other';
          github_url: string | null;
          live_url: string | null;
          featured: boolean;
          pinned: boolean;
          seo_title: string | null;
          seo_description: string | null;
          updated_at: string;
          created_at: string;
        };
        Insert: {
          id?: number;
          slug: string;
          title: string;
          description: string;
          content_markdown?: string | null;
          thumbnail_url?: string | null;
          gallery_urls?: string[];
          tech_stack?: string[];
          category: 'web' | 'automation' | 'iot' | 'other';
          github_url?: string | null;
          live_url?: string | null;
          featured?: boolean;
          pinned?: boolean;
          seo_title?: string | null;
          seo_description?: string | null;
          updated_at?: string;
          created_at?: string;
        };
        Update: {
          id?: number;
          slug?: string;
          title?: string;
          description?: string;
          content_markdown?: string | null;
          thumbnail_url?: string | null;
          gallery_urls?: string[];
          tech_stack?: string[];
          category?: 'web' | 'automation' | 'iot' | 'other';
          github_url?: string | null;
          live_url?: string | null;
          featured?: boolean;
          pinned?: boolean;
          seo_title?: string | null;
          seo_description?: string | null;
          updated_at?: string;
          created_at?: string;
        };
      };
      blogs: {
        Row: {
          id: number;
          slug: string;
          title: string;
          excerpt: string;
          content_markdown: string;
          cover_image_url: string | null;
          tags: string[];
          category: string;
          published: boolean;
          views_count: number;
          reading_time_minutes: number;
          seo_title: string | null;
          seo_description: string | null;
          published_at: string | null;
          updated_at: string;
          created_at: string;
        };
        Insert: {
          id?: number;
          slug: string;
          title: string;
          excerpt: string;
          content_markdown: string;
          cover_image_url?: string | null;
          tags?: string[];
          category: string;
          published?: boolean;
          views_count?: number;
          reading_time_minutes?: number;
          seo_title?: string | null;
          seo_description?: string | null;
          published_at?: string | null;
          updated_at?: string;
          created_at?: string;
        };
        Update: {
          id?: number;
          slug?: string;
          title?: string;
          excerpt?: string;
          content_markdown?: string;
          cover_image_url?: string | null;
          tags?: string[];
          category?: string;
          published?: boolean;
          views_count?: number;
          reading_time_minutes?: number;
          seo_title?: string | null;
          seo_description?: string | null;
          published_at?: string | null;
          updated_at?: string;
          created_at?: string;
        };
      };
      skills: {
        Row: {
          id: number;
          name: string;
          category: 'frontend' | 'backend' | 'devops' | 'iot' | 'other';
          proficiency_percent: number;
          icon_name: string | null;
          display_order: number;
        };
        Insert: {
          id?: number;
          name: string;
          category: 'frontend' | 'backend' | 'devops' | 'iot' | 'other';
          proficiency_percent: number;
          icon_name?: string | null;
          display_order?: number;
        };
        Update: {
          id?: number;
          name?: string;
          category?: 'frontend' | 'backend' | 'devops' | 'iot' | 'other';
          proficiency_percent?: number;
          icon_name?: string | null;
          display_order?: number;
        };
      };
      experiences: {
        Row: {
          id: number;
          company_name: string;
          role_title: string;
          description: string | null;
          start_date: string;
          end_date: string;
          is_current: boolean;
          location: string | null;
          skills_utilized: string[];
          display_order: number;
        };
        Insert: {
          id?: number;
          company_name: string;
          role_title: string;
          description?: string | null;
          start_date: string;
          end_date?: string;
          is_current?: boolean;
          location?: string | null;
          skills_utilized?: string[];
          display_order?: number;
        };
        Update: {
          id?: number;
          company_name?: string;
          role_title?: string;
          description?: string | null;
          start_date?: string;
          end_date?: string;
          is_current?: boolean;
          location?: string | null;
          skills_utilized?: string[];
          display_order?: number;
        };
      };
      homepage_sections: {
        Row: {
          section_id: string;
          title: string;
          subtitle: string | null;
          content: Json;
          is_visible: boolean;
          updated_at: string;
        };
        Insert: {
          section_id: string;
          title: string;
          subtitle?: string | null;
          content?: Json;
          is_visible?: boolean;
          updated_at?: string;
        };
        Update: {
          section_id?: string;
          title?: string;
          subtitle?: string | null;
          content?: Json;
          is_visible?: boolean;
          updated_at?: string;
        };
      };
      contact_messages: {
        Row: {
          id: number;
          name: string;
          email: string;
          message: string;
          priority: 'low' | 'normal' | 'high';
          read: boolean;
          created_at: string;
        };
        Insert: {
          id?: number;
          name: string;
          email: string;
          message: string;
          priority?: 'low' | 'normal' | 'high';
          read?: boolean;
          created_at?: string;
        };
        Update: {
          id?: number;
          name?: string;
          email?: string;
          message?: string;
          priority?: 'low' | 'normal' | 'high';
          read?: boolean;
          created_at?: string;
        };
      };
    };
  };
}
