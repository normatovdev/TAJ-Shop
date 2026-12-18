import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase.js";

let cache = null;

export const useProducts = () => {
  const [products, setProducts] = useState(cache || []);
  const [loading, setLoading] = useState(!cache);

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false })
        .order("id");
      if (!error) {
        cache = data.map((p) => ({
          ...p,
          oldPrice: p.old_price,
          rating: Number(p.rating) || 0,
          stock: p.stock ?? null,
          image: p.image_url,
        }));
        setProducts(cache);
      }
      setLoading(false);
    };
    load();
  }, []);

  return { products, loading };
};