import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase.js";

let cache = null;

export const useSlides = () => {
  const [slides, setSlides] = useState(cache || []);

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase
        .from("slides")
        .select("*")
        .eq("active", true)
        .order("position")
        .order("id");
      if (!error) {
        cache = data;
        setSlides(data);
      }
    };
    load();
  }, []);

  return { slides };
};