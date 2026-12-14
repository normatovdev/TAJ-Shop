import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase.js";

let cache = null;

export const useCategories = () => {
  const [categories, setCategories] = useState(cache || []);

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase.from("categories").select("*").order("id");
      if (!error) {
        cache = data;
        setCategories(data);
      }
    };
    load();
  }, []);

  return { categories };
};