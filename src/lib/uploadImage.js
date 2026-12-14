import { supabase } from "./supabase.js";

// Загружает файл в хранилище "images" и возвращает { url } или { error }.
export async function uploadImage(file) {
  const ext = file.name.split(".").pop();
  const path = `${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from("images").upload(path, file);
  if (error) return { error };
  return { url: supabase.storage.from("images").getPublicUrl(path).data.publicUrl };
}
