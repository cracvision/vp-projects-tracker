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
      daily_entries: {
        Row: {
          author_uid: string
          created_at: string | null
          date_iso: string
          entry_type: string
          hours: number
          id: string
          invoice_id: string | null
          notes: string | null
          project_id: string
          task_id: string | null
        }
        ComputedFields: never
        Insert: {
          author_uid: string
          created_at?: string | null
          date_iso: string
          entry_type?: string
          hours: number
          id?: string
          invoice_id?: string | null
          notes?: string | null
          project_id: string
          task_id?: string | null
        }
        Update: {
          author_uid?: string
          created_at?: string | null
          date_iso?: string
          entry_type?: string
          hours?: number
          id?: string
          invoice_id?: string | null
          notes?: string | null
          project_id?: string
          task_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "daily_entries_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "daily_entries_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "daily_entries_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      hour_entries: {
        Row: {
          changelog_refs: string[]
          created_at: string
          hours: number
          id: string
          notes: string | null
          owner_uid: string
          project_id: string
          updated_at: string
          work_date: string
        }
        ComputedFields: never
        Insert: {
          changelog_refs?: string[]
          created_at?: string
          hours: number
          id?: string
          notes?: string | null
          owner_uid?: string
          project_id: string
          updated_at?: string
          work_date: string
        }
        Update: {
          changelog_refs?: string[]
          created_at?: string
          hours?: number
          id?: string
          notes?: string | null
          owner_uid?: string
          project_id?: string
          updated_at?: string
          work_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "hour_entries_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_counters: {
        Row: {
          last_number: number
          owner_uid: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          last_number?: number
          owner_uid: string
          updated_at?: string
        }
        Update: {
          last_number?: number
          owner_uid?: string
          updated_at?: string
        }
        Relationships: []
      }
      invoice_items: {
        Row: {
          amount: number
          created_at: string
          daily_entry_id: string
          description: string
          entry_date: string
          hours: number
          id: string
          invoice_id: string
          rate: number
          task_name: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          daily_entry_id: string
          description: string
          entry_date: string
          hours: number
          id?: string
          invoice_id: string
          rate: number
          task_name?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          daily_entry_id?: string
          description?: string
          entry_date?: string
          hours?: number
          id?: string
          invoice_id?: string
          rate?: number
          task_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invoice_items_daily_entry_id_fkey"
            columns: ["daily_entry_id"]
            isOneToOne: false
            referencedRelation: "daily_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          adjusted_total: number | null
          created_at: string
          date: string
          discount: number | null
          due_date: string | null
          id: string
          invoice_number: number
          notes: string | null
          owner_uid: string
          project_id: string
          status: string
          subtotal: number | null
          tax_amount: number | null
          tax_rate: number | null
          total_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          adjusted_total?: number | null
          created_at?: string
          date?: string
          discount?: number | null
          due_date?: string | null
          id?: string
          invoice_number: number
          notes?: string | null
          owner_uid: string
          project_id: string
          status?: string
          subtotal?: number | null
          tax_amount?: number | null
          tax_rate?: number | null
          total_amount?: number
          updated_at?: string
        }
        Update: {
          adjusted_total?: number | null
          created_at?: string
          date?: string
          discount?: number | null
          due_date?: string | null
          id?: string
          invoice_number?: number
          notes?: string | null
          owner_uid?: string
          project_id?: string
          status?: string
          subtotal?: number | null
          tax_amount?: number | null
          tax_rate?: number | null
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          bank_account: string | null
          company_address: string | null
          company_email: string | null
          company_name: string | null
          company_phone: string | null
          company_tax_id: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          payment_instructions: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          bank_account?: string | null
          company_address?: string | null
          company_email?: string | null
          company_name?: string | null
          company_phone?: string | null
          company_tax_id?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          payment_instructions?: string | null
          updated_at?: string | null
        }
        Update: {
          bank_account?: string | null
          company_address?: string | null
          company_email?: string | null
          company_name?: string | null
          company_phone?: string | null
          company_tax_id?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          payment_instructions?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      projects: {
        Row: {
          archived: boolean | null
          created_at: string | null
          due_date: string | null
          hourly_rate: number | null
          id: string
          name: string
          owner_uid: string
          sow: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          archived?: boolean | null
          created_at?: string | null
          due_date?: string | null
          hourly_rate?: number | null
          id?: string
          name: string
          owner_uid: string
          sow?: string | null
          updated_at?: string | null
        }
        Update: {
          archived?: boolean | null
          created_at?: string | null
          due_date?: string | null
          hourly_rate?: number | null
          id?: string
          name?: string
          owner_uid?: string
          sow?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      reports: {
        Row: {
          content: string | null
          created_at: string | null
          date_iso: string | null
          id: string
          project_id: string
          report_type: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          created_at?: string | null
          date_iso?: string | null
          id?: string
          project_id: string
          report_type: string
          updated_at?: string | null
        }
        Update: {
          content?: string | null
          created_at?: string | null
          date_iso?: string | null
          id?: string
          project_id?: string
          report_type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reports_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          actual_hours: number | null
          created_at: string | null
          description: string | null
          display_order: number | null
          estimated_hours_max: number | null
          estimated_hours_min: number | null
          id: string
          name: string
          progress: number | null
          project_id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          actual_hours?: number | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          estimated_hours_max?: number | null
          estimated_hours_min?: number | null
          id?: string
          name: string
          progress?: number | null
          project_id: string
          updated_at?: string | null
        }
        Update: {
          actual_hours?: number | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          estimated_hours_max?: number | null
          estimated_hours_min?: number | null
          id?: string
          name?: string
          progress?: number | null
          project_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tasks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      next_invoice_number: { Args: { p_owner: string }; Returns: number }
      valid_changelog_refs: { Args: { refs: string[] }; Returns: boolean }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
