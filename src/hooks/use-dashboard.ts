import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type TransactionWithContent = Tables<"transactions"> & {
  content_items: { title: string; creator_id: string };
};

export const useProfile = () => {
  return useQuery({
    queryKey: ["my-profile"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .single();
      if (error) throw error;
      return data;
    },
  });
};

export const useMyContent = () => {
  return useQuery({
    queryKey: ["my-content"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];
      const { data: profile } = await supabase
        .from("profiles")
        .select("id")
        .eq("user_id", user.id)
        .single();
      if (!profile) return [];
      const { data, error } = await supabase
        .from("content_items")
        .select("*")
        .eq("creator_id", profile.id);
      if (error) throw error;
      return data;
    },
  });
};

export const useMyTransactions = () => {
  return useQuery({
    queryKey: ["my-transactions"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];
      const { data: profile } = await supabase
        .from("profiles")
        .select("id")
        .eq("user_id", user.id)
        .single();
      if (!profile) return [];
      const { data, error } = await supabase
        .from("transactions")
        .select("*, content_items(title, creator_id)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as TransactionWithContent[];
    },
  });
};

export const useNotifications = () => {
  return useQuery({
    queryKey: ["my-notifications"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];
      const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
};
