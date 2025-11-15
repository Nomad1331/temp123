import { supabase } from "@/integrations/supabase/client";
import { Theory, TheoryWithDetails, Category } from "@/types/database";

export async function getTheories(): Promise<Theory[]> {
  const { data, error } = await supabase
    .from("theories")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getTheoryById(id: string): Promise<TheoryWithDetails | null> {
  const { data: theory, error } = await supabase
    .from("theories")
    .select(`
      *,
      category:categories(*),
      claims:theory_claims(*),
      theory_entities(
        entity:entities(*)
      ),
      theory_tags(
        tag:tags(*)
      )
    `)
    .eq("id", id)
    .single();

  if (error) throw error;
  if (!theory) return null;

  // Transform the data structure
  return {
    ...theory,
    entities: theory.theory_entities?.map((te: any) => te.entity) || [],
    tags: theory.theory_tags?.map((tt: any) => tt.tag) || [],
    claims: theory.claims || [],
  };
}

export async function createTheory(theory: Partial<Theory>) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("theories")
    .insert([{
      title: theory.title!,
      summary: theory.summary!,
      instagram_url: theory.instagram_url!,
      user_id: user.id,
      video_url: theory.video_url,
      transcript: theory.transcript,
      ocr_text: theory.ocr_text,
      category_id: theory.category_id,
      user_notes: theory.user_notes,
    }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateTheory(id: string, updates: Partial<Theory>) {
  const { data, error } = await supabase
    .from("theories")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteTheory(id: string) {
  const { error } = await supabase
    .from("theories")
    .delete()
    .eq("id", id);

  if (error) throw error;
}

export async function getCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("name");

  if (error) throw error;
  return data || [];
}

export async function addTheoryEntity(theoryId: string, entityId: string) {
  const { error } = await supabase
    .from("theory_entities")
    .insert({ theory_id: theoryId, entity_id: entityId });

  if (error) throw error;
}

export async function addTheoryTag(theoryId: string, tagId: string) {
  const { error } = await supabase
    .from("theory_tags")
    .insert({ theory_id: theoryId, tag_id: tagId });

  if (error) throw error;
}

export async function addTheoryClaim(
  theoryId: string,
  claimText: string,
  order: number
) {
  const { error } = await supabase
    .from("theory_claims")
    .insert({
      theory_id: theoryId,
      claim_text: claimText,
      claim_order: order,
    });

  if (error) throw error;
}

export async function createTheoryConnection(
  theoryAId: string,
  theoryBId: string,
  strength: number,
  reason?: string,
  sharedEntities?: string[]
) {
  // Ensure theoryA is always < theoryB to prevent duplicates
  const [theory_a_id, theory_b_id] = 
    theoryAId < theoryBId ? [theoryAId, theoryBId] : [theoryBId, theoryAId];

  const { error } = await supabase
    .from("theory_connections")
    .insert({
      theory_a_id,
      theory_b_id,
      connection_strength: strength,
      connection_reason: reason,
      shared_entities: sharedEntities,
    });

  if (error) throw error;
}

export async function getTheoryConnections(theoryId: string) {
  const { data, error } = await supabase
    .from("theory_connections")
    .select("*")
    .or(`theory_a_id.eq.${theoryId},theory_b_id.eq.${theoryId}`);

  if (error) throw error;
  return data || [];
}

export async function uploadTheoryVideo(
  file: File,
  theoryId: string
): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const fileExt = file.name.split(".").pop();
  const filePath = `${user.id}/${theoryId}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from("theory-videos")
    .upload(filePath, file, {
      upsert: true,
    });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage
    .from("theory-videos")
    .getPublicUrl(filePath);

  return data.publicUrl;
}

export async function searchTheories(query: string): Promise<Theory[]> {
  const { data, error } = await supabase
    .from("theories")
    .select("*")
    .or(`title.ilike.%${query}%,summary.ilike.%${query}%,transcript.ilike.%${query}%`)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}
