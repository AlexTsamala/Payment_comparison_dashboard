/**
 * Typed Supabase schema.
 *
 * Hand-authored to mirror the SQL in `supabase/migrations/*` (kept in sync
 * manually; equivalent to the output of `supabase gen types typescript`).
 * RPC function signatures are added under `Functions` as they are introduced.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ContractStatus = "active" | "paused" | "ended";
export type MatchMethod = "inn_exact" | "manual";
export type TransactionStatus = "matched" | "unmatched" | "ignored";

export type Database = {
  public: {
    Tables: {
      companies: {
        Row: {
          id: string;
          name: string;
          tax_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          tax_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          tax_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      contracts: {
        Row: {
          id: string;
          company_id: string;
          monthly_amount: number;
          status: ContractStatus;
          start_date: string;
          end_date: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          company_id: string;
          monthly_amount: number;
          status: ContractStatus;
          start_date: string;
          end_date?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          company_id?: string;
          monthly_amount?: number;
          status?: ContractStatus;
          start_date?: string;
          end_date?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "contracts_company_id_fkey";
            columns: ["company_id"];
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
      bank_transactions: {
        Row: {
          id: string;
          doc_key: string;
          entry_date: string;
          amount: number;
          currency: string;
          sender_name: string | null;
          sender_inn: string | null;
          sender_account: string | null;
          purpose: string | null;
          matched_company_id: string | null;
          match_method: MatchMethod | null;
          match_confidence: number | null;
          status: TransactionStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          doc_key: string;
          entry_date: string;
          amount: number;
          currency?: string;
          sender_name?: string | null;
          sender_inn?: string | null;
          sender_account?: string | null;
          purpose?: string | null;
          matched_company_id?: string | null;
          match_method?: MatchMethod | null;
          match_confidence?: number | null;
          status?: TransactionStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          doc_key?: string;
          entry_date?: string;
          amount?: number;
          currency?: string;
          sender_name?: string | null;
          sender_inn?: string | null;
          sender_account?: string | null;
          purpose?: string | null;
          matched_company_id?: string | null;
          match_method?: MatchMethod | null;
          match_confidence?: number | null;
          status?: TransactionStatus;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "bank_transactions_matched_company_id_fkey";
            columns: ["matched_company_id"];
            referencedRelation: "companies";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<never, never>;
    Functions: {
      match_transactions_by_inn: {
        Args: Record<string, never>;
        Returns: number;
      };
      get_monthly_stats: {
        Args: { p_month: string | null };
        Returns: {
          total_count: number;
          total_amount: number;
          matched_count: number;
          matched_amount: number;
          unmatched_count: number;
          unmatched_amount: number;
          ignored_count: number;
          ignored_amount: number;
          match_rate: number;
        }[];
      };
      get_monthly_reconciliation: {
        Args: { p_month: string };
        Returns: {
          company_id: string;
          company_name: string;
          tax_id: string;
          expected: number;
          actual: number;
          difference: number;
          matched_tx_count: number;
          status: string;
          has_paused_or_ended_this_month: boolean;
        }[];
      };
      suggest_companies: {
        Args: { p_query: string; p_limit?: number };
        Returns: {
          id: string;
          name: string;
          tax_id: string;
          similarity: number;
        }[];
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};

/** Convenience row-type helpers. */
type PublicSchema = Database["public"];

export type Tables<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Row"];
export type TablesInsert<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Update"];

export type Company = Tables<"companies">;
export type Contract = Tables<"contracts">;
export type BankTransaction = Tables<"bank_transactions">;
