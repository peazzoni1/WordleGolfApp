export type Group = {
  id: string;
  code: string;
  name: string;
  owner_id: string;
  cutoff_hour: number;
  created_at: string;
};

export type Member = {
  id: string;
  group_id: string;
  display_name: string;
  identifier: string;
  joined_at: string;
};

export type Score = {
  id: string;
  group_id: string;
  member_id: string;
  puzzle_number: number;
  guesses: number | null;
  grid: string;
  submitted_at: string;
};

export type Database = {
  public: {
    Tables: {
      groups: {
        Row: Group;
        Insert: Partial<Group> & Pick<Group, "code" | "name" | "owner_id">;
        Update: Partial<Group>;
        Relationships: [];
      };
      members: {
        Row: Member;
        Insert: Partial<Member> & Pick<Member, "group_id" | "display_name" | "identifier">;
        Update: Partial<Member>;
        Relationships: [
          {
            foreignKeyName: "members_group_id_fkey";
            columns: ["group_id"];
            isOneToOne: false;
            referencedRelation: "groups";
            referencedColumns: ["id"];
          },
        ];
      };
      scores: {
        Row: Score;
        Insert: Partial<Score> &
          Pick<Score, "group_id" | "member_id" | "puzzle_number" | "grid">;
        Update: Partial<Score>;
        Relationships: [
          {
            foreignKeyName: "scores_group_id_fkey";
            columns: ["group_id"];
            isOneToOne: false;
            referencedRelation: "groups";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "scores_member_id_fkey";
            columns: ["member_id"];
            isOneToOne: false;
            referencedRelation: "members";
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
