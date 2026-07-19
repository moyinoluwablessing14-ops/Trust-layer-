export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      analyses: {
        Row: {
          id: string;
          user_id: string;
          created_at: string;
          source_type: "paste" | "upload" | "github_url";
          raw_diff: string;
          task_description: string | null;
          logic_score: number | null;
          security_score: number | null;
          intent_match_score: number | null;
          status: "pending" | "complete" | "failed";
        };
        Insert: {
          id?: string;
          user_id: string;
          created_at?: string;
          source_type: "paste" | "upload" | "github_url";
          raw_diff: string;
          task_description?: string | null;
          logic_score?: number | null;
          security_score?: number | null;
          intent_match_score?: number | null;
          status?: "pending" | "complete" | "failed";
        };
        Update: {
          id?: string;
          user_id?: string;
          created_at?: string;
          source_type?: "paste" | "upload" | "github_url";
          raw_diff?: string;
          task_description?: string | null;
          logic_score?: number | null;
          security_score?: number | null;
          intent_match_score?: number | null;
          status?: "pending" | "complete" | "failed";
        };
        Relationships: [
          {
            foreignKeyName: "analyses_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      findings: {
        Row: {
          id: string;
          analysis_id: string;
          category: "logic" | "security";
          severity: "low" | "medium" | "high" | "critical";
          description: string;
          line_number: number | null;
          suggested_fix: string | null;
        };
        Insert: {
          id?: string;
          analysis_id: string;
          category: "logic" | "security";
          severity: "low" | "medium" | "high" | "critical";
          description: string;
          line_number?: number | null;
          suggested_fix?: string | null;
        };
        Update: {
          id?: string;
          analysis_id?: string;
          category?: "logic" | "security";
          severity?: "low" | "medium" | "high" | "critical";
          description?: string;
          line_number?: number | null;
          suggested_fix?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "findings_analysis_id_fkey";
            columns: ["analysis_id"];
            isOneToOne: false;
            referencedRelation: "analyses";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
