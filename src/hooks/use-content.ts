import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type ContentWithCreator = Tables<"content_items"> & {
  profiles: Tables<"profiles">;
};

export const useContentItems = (type?: string, search?: string) => {
  return useQuery({
    queryKey: ["content-items", type, search],
    queryFn: async () => {
      let query = supabase
        .from("content_items")
        .select("*, profiles!content_items_creator_id_fkey(*)")
        .order("created_at", { ascending: false });

      if (type && type !== "all") {
        query = query.eq("type", type as Tables<"content_items">["type"]);
      }

      if (search) {
        query = query.or(`title.ilike.%${search}%,tags.cs.{${search.toLowerCase()}}`);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as ContentWithCreator[];
    },
  });
};

export const useContentItem = (id: string | undefined) => {
  return useQuery({
    queryKey: ["content-item", id],
    queryFn: async () => {
      if (!id) throw new Error("No content ID");
      const { data, error } = await supabase
        .from("content_items")
        .select("*, profiles!content_items_creator_id_fkey(*)")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data as ContentWithCreator;
    },
    enabled: !!id,
  });
};
