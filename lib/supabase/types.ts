/**
 * Supabase Database Types
 *
 * Generated from the Supabase schema. Run the following to regenerate:
 *   npx supabase gen types typescript --project-id <project-id> > lib/supabase/types.ts
 *
 * This file is updated in Phase 3 after migrations are applied.
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string;
          avatar_url: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          display_name: string;
          avatar_url?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          display_name?: string;
          avatar_url?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      trips: {
        Row: {
          id: string;
          owner_id: string;
          title: string;
          description: string | null;
          cover_image_url: string | null;
          start_date: string | null;
          end_date: string | null;
          budget_currency: string;
          is_public: boolean;
          share_slug: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          title: string;
          description?: string | null;
          cover_image_url?: string | null;
          start_date?: string | null;
          end_date?: string | null;
          budget_currency?: string;
          is_public?: boolean;
          share_slug?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          title?: string;
          description?: string | null;
          cover_image_url?: string | null;
          start_date?: string | null;
          end_date?: string | null;
          budget_currency?: string;
          is_public?: boolean;
          share_slug?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      trip_collaborators: {
        Row: {
          id: string;
          trip_id: string;
          user_id: string | null;
          invited_email: string | null;
          role: "owner" | "editor" | "viewer";
          accepted_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          user_id?: string | null;
          invited_email?: string | null;
          role?: "owner" | "editor" | "viewer";
          accepted_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          trip_id?: string;
          user_id?: string | null;
          invited_email?: string | null;
          role?: "owner" | "editor" | "viewer";
          accepted_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      days: {
        Row: {
          id: string;
          trip_id: string;
          date: string | null;
          day_index: number;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          trip_id: string;
          date?: string | null;
          day_index: number;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          trip_id?: string;
          date?: string | null;
          day_index?: number;
          notes?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      activities: {
        Row: {
          id: string;
          day_id: string;
          trip_id: string;
          title: string;
          description: string | null;
          location_name: string | null;
          lat: number | null;
          lng: number | null;
          start_time: string | null;
          end_time: string | null;
          cost_amount: number | null;
          cost_currency: string | null;
          category: string | null;
          photo_url: string | null;
          order_index: number;
          updated_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          day_id: string;
          trip_id: string;
          title: string;
          description?: string | null;
          location_name?: string | null;
          lat?: number | null;
          lng?: number | null;
          start_time?: string | null;
          end_time?: string | null;
          cost_amount?: number | null;
          cost_currency?: string | null;
          category?: string | null;
          photo_url?: string | null;
          order_index?: number;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          day_id?: string;
          trip_id?: string;
          title?: string;
          description?: string | null;
          location_name?: string | null;
          lat?: number | null;
          lng?: number | null;
          start_time?: string | null;
          end_time?: string | null;
          cost_amount?: number | null;
          cost_currency?: string | null;
          category?: string | null;
          photo_url?: string | null;
          order_index?: number;
          updated_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      trip_role: "owner" | "editor" | "viewer";
    };
    CompositeTypes: Record<string, never>;
  };
}
