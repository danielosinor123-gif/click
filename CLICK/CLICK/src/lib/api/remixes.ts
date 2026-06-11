import { getSupabase } from '@/lib/supabase';
import type { Remix } from '@/lib/types';

export async function fetchRemixesForTopic(topicId: string): Promise<Remix[]> {
  const { data, error } = await getSupabase()
    .from('remixes')
    .select('*, author:profiles!author_id(*)')
    .eq('topic_id', topicId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as Remix[];
}

export async function createRemix(input: {
  topicId: string;
  authorId: string;
  remixType: string;
  content: string;
}): Promise<Remix> {
  const { data, error } = await getSupabase()
    .from('remixes')
    .insert({
      topic_id: input.topicId,
      author_id: input.authorId,
      remix_type: input.remixType,
      content: input.content.trim(),
    })
    .select('*, author:profiles!author_id(*)')
    .single();

  if (error) throw error;
  return data as Remix;
}
