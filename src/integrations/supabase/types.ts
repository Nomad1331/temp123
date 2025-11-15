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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      categories: {
        Row: {
          category_type: Database["public"]["Enums"]["theory_category"]
          color: string
          created_at: string | null
          description: string | null
          id: string
          name: string
        }
        Insert: {
          category_type: Database["public"]["Enums"]["theory_category"]
          color: string
          created_at?: string | null
          description?: string | null
          id?: string
          name: string
        }
        Update: {
          category_type?: Database["public"]["Enums"]["theory_category"]
          color?: string
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      entities: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          name: string
          type: Database["public"]["Enums"]["entity_type"]
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          name: string
          type: Database["public"]["Enums"]["entity_type"]
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
          type?: Database["public"]["Enums"]["entity_type"]
        }
        Relationships: []
      }
      tags: {
        Row: {
          created_at: string | null
          id: string
          name: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      theories: {
        Row: {
          category_id: string | null
          connection_count: number | null
          created_at: string | null
          id: string
          instagram_url: string
          ocr_text: string | null
          summary: string
          title: string
          transcript: string | null
          updated_at: string | null
          user_id: string | null
          user_notes: string | null
          video_url: string | null
        }
        Insert: {
          category_id?: string | null
          connection_count?: number | null
          created_at?: string | null
          id?: string
          instagram_url: string
          ocr_text?: string | null
          summary: string
          title: string
          transcript?: string | null
          updated_at?: string | null
          user_id?: string | null
          user_notes?: string | null
          video_url?: string | null
        }
        Update: {
          category_id?: string | null
          connection_count?: number | null
          created_at?: string | null
          id?: string
          instagram_url?: string
          ocr_text?: string | null
          summary?: string
          title?: string
          transcript?: string | null
          updated_at?: string | null
          user_id?: string | null
          user_notes?: string | null
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "theories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      theory_claims: {
        Row: {
          claim_order: number
          claim_text: string
          created_at: string | null
          id: string
          theory_id: string
        }
        Insert: {
          claim_order: number
          claim_text: string
          created_at?: string | null
          id?: string
          theory_id: string
        }
        Update: {
          claim_order?: number
          claim_text?: string
          created_at?: string | null
          id?: string
          theory_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "theory_claims_theory_id_fkey"
            columns: ["theory_id"]
            isOneToOne: false
            referencedRelation: "theories"
            referencedColumns: ["id"]
          },
        ]
      }
      theory_connections: {
        Row: {
          connection_reason: string | null
          connection_strength: number | null
          created_at: string | null
          id: string
          shared_entities: string[] | null
          theory_a_id: string
          theory_b_id: string
        }
        Insert: {
          connection_reason?: string | null
          connection_strength?: number | null
          created_at?: string | null
          id?: string
          shared_entities?: string[] | null
          theory_a_id: string
          theory_b_id: string
        }
        Update: {
          connection_reason?: string | null
          connection_strength?: number | null
          created_at?: string | null
          id?: string
          shared_entities?: string[] | null
          theory_a_id?: string
          theory_b_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "theory_connections_theory_a_id_fkey"
            columns: ["theory_a_id"]
            isOneToOne: false
            referencedRelation: "theories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "theory_connections_theory_b_id_fkey"
            columns: ["theory_b_id"]
            isOneToOne: false
            referencedRelation: "theories"
            referencedColumns: ["id"]
          },
        ]
      }
      theory_entities: {
        Row: {
          created_at: string | null
          entity_id: string
          id: string
          theory_id: string
        }
        Insert: {
          created_at?: string | null
          entity_id: string
          id?: string
          theory_id: string
        }
        Update: {
          created_at?: string | null
          entity_id?: string
          id?: string
          theory_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "theory_entities_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "theory_entities_theory_id_fkey"
            columns: ["theory_id"]
            isOneToOne: false
            referencedRelation: "theories"
            referencedColumns: ["id"]
          },
        ]
      }
      theory_tags: {
        Row: {
          created_at: string | null
          id: string
          tag_id: string
          theory_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          tag_id: string
          theory_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          tag_id?: string
          theory_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "theory_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "theory_tags_theory_id_fkey"
            columns: ["theory_id"]
            isOneToOne: false
            referencedRelation: "theories"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      entity_type: "person" | "organization" | "event" | "place" | "date"
      theory_category:
        | "government_coverup"
        | "aliens_ufos"
        | "ancient_civilizations"
        | "corporate_conspiracy"
        | "health_medical"
        | "historical_events"
        | "secret_societies"
        | "technology"
        | "environmental"
        | "financial"
        | "other"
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
      entity_type: ["person", "organization", "event", "place", "date"],
      theory_category: [
        "government_coverup",
        "aliens_ufos",
        "ancient_civilizations",
        "corporate_conspiracy",
        "health_medical",
        "historical_events",
        "secret_societies",
        "technology",
        "environmental",
        "financial",
        "other",
      ],
    },
  },
} as const
