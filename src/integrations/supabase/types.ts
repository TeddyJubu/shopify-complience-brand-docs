export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      audit_events: {
        Row: {
          action: string
          created_at: string
          entity_id: string | null
          entity_type: string | null
          id: string
          metadata: Json | null
          user_id: string | null
          workspace_id: string
        }
        Insert: {
          action: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          metadata?: Json | null
          user_id?: string | null
          workspace_id: string
        }
        Update: {
          action?: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          metadata?: Json | null
          user_id?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_events_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_profiles: {
        Row: {
          brand_name: string | null
          component_style_json: Json | null
          content_layout_json: Json | null
          created_at: string
          id: string
          is_approved: boolean
          logo_url: string | null
          primary_colors_json: Json | null
          source_confidence_json: Json | null
          spacing_json: Json | null
          store_id: string
          tone_profile: string | null
          typography_json: Json | null
          updated_at: string
        }
        Insert: {
          brand_name?: string | null
          component_style_json?: Json | null
          content_layout_json?: Json | null
          created_at?: string
          id?: string
          is_approved?: boolean
          logo_url?: string | null
          primary_colors_json?: Json | null
          source_confidence_json?: Json | null
          spacing_json?: Json | null
          store_id: string
          tone_profile?: string | null
          typography_json?: Json | null
          updated_at?: string
        }
        Update: {
          brand_name?: string | null
          component_style_json?: Json | null
          content_layout_json?: Json | null
          created_at?: string
          id?: string
          is_approved?: boolean
          logo_url?: string | null
          primary_colors_json?: Json | null
          source_confidence_json?: Json | null
          spacing_json?: Json | null
          store_id?: string
          tone_profile?: string | null
          typography_json?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "brand_profiles_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      stores: {
        Row: {
          business_address: string | null
          business_type: string | null
          contact_email: string | null
          countries_served: string[] | null
          created_at: string
          id: string
          shopify_store_id: string | null
          status: Database["public"]["Enums"]["store_status"]
          store_name: string
          storefront_url: string | null
          support_email: string | null
          updated_at: string
          workspace_id: string
        }
        Insert: {
          business_address?: string | null
          business_type?: string | null
          contact_email?: string | null
          countries_served?: string[] | null
          created_at?: string
          id?: string
          shopify_store_id?: string | null
          status?: Database["public"]["Enums"]["store_status"]
          store_name: string
          storefront_url?: string | null
          support_email?: string | null
          updated_at?: string
          workspace_id: string
        }
        Update: {
          business_address?: string | null
          business_type?: string | null
          contact_email?: string | null
          countries_served?: string[] | null
          created_at?: string
          id?: string
          shopify_store_id?: string | null
          status?: Database["public"]["Enums"]["store_status"]
          store_name?: string
          storefront_url?: string | null
          support_email?: string | null
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stores_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      website_scans: {
        Row: {
          completed_at: string | null
          crawl_provider: string | null
          created_at: string
          extracted_entities_json: Json | null
          id: string
          raw_summary_json: Json | null
          source_url: string
          started_at: string | null
          status: Database["public"]["Enums"]["scan_status"]
          store_id: string
        }
        Insert: {
          completed_at?: string | null
          crawl_provider?: string | null
          created_at?: string
          extracted_entities_json?: Json | null
          id?: string
          raw_summary_json?: Json | null
          source_url: string
          started_at?: string | null
          status?: Database["public"]["Enums"]["scan_status"]
          store_id: string
        }
        Update: {
          completed_at?: string | null
          crawl_provider?: string | null
          created_at?: string
          extracted_entities_json?: Json | null
          id?: string
          raw_summary_json?: Json | null
          source_url?: string
          started_at?: string | null
          status?: Database["public"]["Enums"]["scan_status"]
          store_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "website_scans_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_members: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_members_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspaces: {
        Row: {
          created_at: string
          created_by: string
          id: string
          name: string
          slug: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_workspace_role: {
        Args: { _user_id: string; _workspace_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      is_workspace_member: {
        Args: { _user_id: string; _workspace_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "owner" | "admin" | "editor" | "viewer" | "support"
      document_status: "draft" | "approved" | "published" | "archived"
      request_status:
        | "new"
        | "under_review"
        | "awaiting_verification"
        | "in_progress"
        | "completed"
        | "rejected"
      request_type:
        | "access"
        | "deletion"
        | "correction"
        | "opt_out"
        | "portability"
      scan_status:
        | "pending"
        | "crawling"
        | "processing"
        | "completed"
        | "failed"
      store_status: "pending" | "connected" | "disconnected" | "error"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["owner", "admin", "editor", "viewer", "support"],
      document_status: ["draft", "approved", "published", "archived"],
      request_status: [
        "new",
        "under_review",
        "awaiting_verification",
        "in_progress",
        "completed",
        "rejected",
      ],
      request_type: [
        "access",
        "deletion",
        "correction",
        "opt_out",
        "portability",
      ],
      scan_status: ["pending", "crawling", "processing", "completed", "failed"],
      store_status: ["pending", "connected", "disconnected", "error"],
    },
  },
} as const
