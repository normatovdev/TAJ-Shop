// src/data/useProducts.js
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

import adapter from "../assets/adapter.jpg";
import airpods from "../assets/AirPods.jpg";
import playstation from "../assets/playstation.jpg";
import watch7 from "../assets/watchsumsung.jpg";
import macbook from "../assets/macbook_cutout.png";
import sevenpromax from "../assets/17-promax.png";
import eightpromax from "../assets/iphone-18-pro-max-burgundy-cutout.png";
import s26ultra from "../assets/galaxy-s26-ultra-cutout.png";
import a56 from "../assets/a56.png";
import xiaomi15 from "../assets/xiaomi-15-cutout.png";
import xiaomi14t from "../assets/xiaomi-14t-cutout.png";
import redmiNote13Pro from "../assets/redmi-note-13-pro-cutout.png";
import redmi15 from "../assets/redmi-15-cutout.png";
import honor400 from "../assets/honor-400-cutout.png";
import honor200Lite from "../assets/honor-200-lite-cutout.png";

const images = {
  adapter,
  airpods,
  playstation,
  watch7,
  macbook,
  sevenpromax,
  eightpromax,
  s26ultra,
  a56,
  xiaomi15,
  xiaomi14t,
  redmiNote13Pro,
  redmi15,
  honor400,
  honor200Lite,
};

export function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("id");

      if (error) {
        console.log(error);
      } else {
        setProducts(
          data.map((p) => ({
            ...p,
            oldPrice: p.old_price,
            image: images[p.image],
          }))
        );
      }
      setLoading(false);
    }
    load();
  }, []);

  return { products, loading };
}