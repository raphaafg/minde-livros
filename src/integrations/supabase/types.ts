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
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      audit_log: {
        Row: {
          alvo_id: string
          alvo_tipo: string
          ator_id: string | null
          created_at: string
          evento: string
          id: string
          payload: Json | null
        }
        ComputedFields: never
        Insert: {
          alvo_id: string
          alvo_tipo: string
          ator_id?: string | null
          created_at?: string
          evento: string
          id?: string
          payload?: Json | null
        }
        Update: {
          alvo_id?: string
          alvo_tipo?: string
          ator_id?: string | null
          created_at?: string
          evento?: string
          id?: string
          payload?: Json | null
        }
        Relationships: []
      }
      feedbacks: {
        Row: {
          comentario: string
          created_at: string
          email: string
          foto_path: string | null
          id: string
          lido: boolean
          lido_em: string | null
          nome: string
        }
        ComputedFields: never
        Insert: {
          comentario: string
          created_at?: string
          email: string
          foto_path?: string | null
          id?: string
          lido?: boolean
          lido_em?: string | null
          nome: string
        }
        Update: {
          comentario?: string
          created_at?: string
          email?: string
          foto_path?: string | null
          id?: string
          lido?: boolean
          lido_em?: string | null
          nome?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          bloqueado_em: string | null
          bloqueio_motivo: string | null
          created_at: string
          email: string
          endereco: Json | null
          id: string
          is_admin: boolean
          nome_completo: string | null
          telefone: string | null
          tipo_usuario: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          bloqueado_em?: string | null
          bloqueio_motivo?: string | null
          created_at?: string
          email: string
          endereco?: Json | null
          id?: string
          is_admin?: boolean
          nome_completo?: string | null
          telefone?: string | null
          tipo_usuario?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          bloqueado_em?: string | null
          bloqueio_motivo?: string | null
          created_at?: string
          email?: string
          endereco?: Json | null
          id?: string
          is_admin?: boolean
          nome_completo?: string | null
          telefone?: string | null
          tipo_usuario?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      solicitacoes: {
        Row: {
          avaliacao_consumidor: number | null
          avaliacao_doador: number | null
          cancelamento_motivo: string | null
          codigo_rastreio: string | null
          comentario_consumidor: string | null
          comentario_doador: string | null
          consumidor_id: string
          created_at: string
          data_aceite: string | null
          data_compra: string | null
          data_entrega: string | null
          data_envio: string | null
          doador_id: string | null
          google_books_id: string
          id: string
          justificativa: string
          livro_ano_publicacao: number | null
          livro_autor: string | null
          livro_capa_url: string | null
          livro_editora: string | null
          livro_isbn: string | null
          livro_titulo: string
          meio_envio: string | null
          observacao_envio: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avaliacao_consumidor?: number | null
          avaliacao_doador?: number | null
          cancelamento_motivo?: string | null
          codigo_rastreio?: string | null
          comentario_consumidor?: string | null
          comentario_doador?: string | null
          consumidor_id: string
          created_at?: string
          data_aceite?: string | null
          data_compra?: string | null
          data_entrega?: string | null
          data_envio?: string | null
          doador_id?: string | null
          google_books_id?: string
          id?: string
          justificativa: string
          livro_ano_publicacao?: number | null
          livro_autor?: string | null
          livro_capa_url?: string | null
          livro_editora?: string | null
          livro_isbn?: string | null
          livro_titulo?: string
          meio_envio?: string | null
          observacao_envio?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          avaliacao_consumidor?: number | null
          avaliacao_doador?: number | null
          cancelamento_motivo?: string | null
          codigo_rastreio?: string | null
          comentario_consumidor?: string | null
          comentario_doador?: string | null
          consumidor_id?: string
          created_at?: string
          data_aceite?: string | null
          data_compra?: string | null
          data_entrega?: string | null
          data_envio?: string | null
          doador_id?: string | null
          google_books_id?: string
          id?: string
          justificativa?: string
          livro_ano_publicacao?: number | null
          livro_autor?: string | null
          livro_capa_url?: string | null
          livro_editora?: string | null
          livro_isbn?: string | null
          livro_titulo?: string
          meio_envio?: string | null
          observacao_envio?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      aceitar_solicitacao: {
        Args: { p_solicitacao_id: string }
        Returns: {
          avaliacao_consumidor: number | null
          avaliacao_doador: number | null
          cancelamento_motivo: string | null
          codigo_rastreio: string | null
          comentario_consumidor: string | null
          comentario_doador: string | null
          consumidor_id: string
          created_at: string
          data_aceite: string | null
          data_compra: string | null
          data_entrega: string | null
          data_envio: string | null
          doador_id: string | null
          google_books_id: string
          id: string
          justificativa: string
          livro_ano_publicacao: number | null
          livro_autor: string | null
          livro_capa_url: string | null
          livro_editora: string | null
          livro_isbn: string | null
          livro_titulo: string
          meio_envio: string | null
          observacao_envio: string | null
          status: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "solicitacoes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      bloquear_conta_admin: {
        Args: { p_motivo: string; p_user_id: string }
        Returns: {
          avatar_url: string | null
          bio: string | null
          bloqueado_em: string | null
          bloqueio_motivo: string | null
          created_at: string
          email: string
          endereco: Json | null
          id: string
          is_admin: boolean
          nome_completo: string | null
          telefone: string | null
          tipo_usuario: string
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      cancelar_solicitacao: {
        Args: { p_motivo?: string; p_solicitacao_id: string }
        Returns: {
          avaliacao_consumidor: number | null
          avaliacao_doador: number | null
          cancelamento_motivo: string | null
          codigo_rastreio: string | null
          comentario_consumidor: string | null
          comentario_doador: string | null
          consumidor_id: string
          created_at: string
          data_aceite: string | null
          data_compra: string | null
          data_entrega: string | null
          data_envio: string | null
          doador_id: string | null
          google_books_id: string
          id: string
          justificativa: string
          livro_ano_publicacao: number | null
          livro_autor: string | null
          livro_capa_url: string | null
          livro_editora: string | null
          livro_isbn: string | null
          livro_titulo: string
          meio_envio: string | null
          observacao_envio: string | null
          status: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "solicitacoes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      confirmar_recebimento: {
        Args: { p_solicitacao_id: string }
        Returns: {
          avaliacao_consumidor: number | null
          avaliacao_doador: number | null
          cancelamento_motivo: string | null
          codigo_rastreio: string | null
          comentario_consumidor: string | null
          comentario_doador: string | null
          consumidor_id: string
          created_at: string
          data_aceite: string | null
          data_compra: string | null
          data_entrega: string | null
          data_envio: string | null
          doador_id: string | null
          google_books_id: string
          id: string
          justificativa: string
          livro_ano_publicacao: number | null
          livro_autor: string | null
          livro_capa_url: string | null
          livro_editora: string | null
          livro_isbn: string | null
          livro_titulo: string
          meio_envio: string | null
          observacao_envio: string | null
          status: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "solicitacoes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      conta_bloqueada: { Args: { p_user_id: string }; Returns: boolean }
      desbloquear_conta_admin: {
        Args: { p_user_id: string }
        Returns: {
          avatar_url: string | null
          bio: string | null
          bloqueado_em: string | null
          bloqueio_motivo: string | null
          created_at: string
          email: string
          endereco: Json | null
          id: string
          is_admin: boolean
          nome_completo: string | null
          telefone: string | null
          tipo_usuario: string
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      is_admin: { Args: { p_user_id: string }; Returns: boolean }
      is_consumidor: { Args: { p_user_id: string }; Returns: boolean }
      is_doador: { Args: { p_user_id: string }; Returns: boolean }
      listar_auditoria_admin: {
        Args: { p_evento?: string; p_limite?: number; p_offset?: number }
        Returns: Json
      }
      listar_usuarios_admin: {
        Args: { p_busca?: string; p_limite?: number; p_offset?: number }
        Returns: Json
      }
      normalizar_codigo_rastreio: {
        Args: { p_codigo: string }
        Returns: string
      }
      obter_dados_entrega: { Args: { p_solicitacao_id: string }; Returns: Json }
      obter_estatisticas_admin: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      obter_estatisticas_publicas: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      perfil_completo: { Args: { p_user_id: string }; Returns: boolean }
      pode_gerenciar_doacao: {
        Args: { p_ator: string; p_solicitacao_id: string }
        Returns: {
          avaliacao_consumidor: number | null
          avaliacao_doador: number | null
          cancelamento_motivo: string | null
          codigo_rastreio: string | null
          comentario_consumidor: string | null
          comentario_doador: string | null
          consumidor_id: string
          created_at: string
          data_aceite: string | null
          data_compra: string | null
          data_entrega: string | null
          data_envio: string | null
          doador_id: string | null
          google_books_id: string
          id: string
          justificativa: string
          livro_ano_publicacao: number | null
          livro_autor: string | null
          livro_capa_url: string | null
          livro_editora: string | null
          livro_isbn: string | null
          livro_titulo: string
          meio_envio: string | null
          observacao_envio: string | null
          status: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "solicitacoes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      registrar_audit_log: {
        Args: {
          p_alvo_id: string
          p_alvo_tipo: string
          p_ator_id: string
          p_evento: string
          p_payload?: Json
        }
        Returns: undefined
      }
      registrar_avaliacao: {
        Args: {
          p_comentario?: string
          p_nota: number
          p_solicitacao_id: string
        }
        Returns: {
          avaliacao_consumidor: number | null
          avaliacao_doador: number | null
          cancelamento_motivo: string | null
          codigo_rastreio: string | null
          comentario_consumidor: string | null
          comentario_doador: string | null
          consumidor_id: string
          created_at: string
          data_aceite: string | null
          data_compra: string | null
          data_entrega: string | null
          data_envio: string | null
          doador_id: string | null
          google_books_id: string
          id: string
          justificativa: string
          livro_ano_publicacao: number | null
          livro_autor: string | null
          livro_capa_url: string | null
          livro_editora: string | null
          livro_isbn: string | null
          livro_titulo: string
          meio_envio: string | null
          observacao_envio: string | null
          status: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "solicitacoes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      registrar_compra: {
        Args: { p_solicitacao_id: string }
        Returns: {
          avaliacao_consumidor: number | null
          avaliacao_doador: number | null
          cancelamento_motivo: string | null
          codigo_rastreio: string | null
          comentario_consumidor: string | null
          comentario_doador: string | null
          consumidor_id: string
          created_at: string
          data_aceite: string | null
          data_compra: string | null
          data_entrega: string | null
          data_envio: string | null
          doador_id: string | null
          google_books_id: string
          id: string
          justificativa: string
          livro_ano_publicacao: number | null
          livro_autor: string | null
          livro_capa_url: string | null
          livro_editora: string | null
          livro_isbn: string | null
          livro_titulo: string
          meio_envio: string | null
          observacao_envio: string | null
          status: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "solicitacoes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      registrar_envio: {
        Args: {
          p_codigo_rastreio?: string
          p_meio_envio: string
          p_observacao_envio?: string
          p_solicitacao_id: string
        }
        Returns: {
          avaliacao_consumidor: number | null
          avaliacao_doador: number | null
          cancelamento_motivo: string | null
          codigo_rastreio: string | null
          comentario_consumidor: string | null
          comentario_doador: string | null
          consumidor_id: string
          created_at: string
          data_aceite: string | null
          data_compra: string | null
          data_entrega: string | null
          data_envio: string | null
          doador_id: string | null
          google_books_id: string
          id: string
          justificativa: string
          livro_ano_publicacao: number | null
          livro_autor: string | null
          livro_capa_url: string | null
          livro_editora: string | null
          livro_isbn: string | null
          livro_titulo: string
          meio_envio: string | null
          observacao_envio: string | null
          status: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "solicitacoes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      validar_codigo_rastreio:
        | { Args: { p_codigo: string }; Returns: string }
        | { Args: { p_codigo: string; p_meio_envio: string }; Returns: string }
      validar_digito_verificador_s10: {
        Args: { p_codigo: string }
        Returns: boolean
      }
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
