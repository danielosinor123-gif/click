import { getSupabase } from '@/lib/supabase';
import type { Topic } from '@/lib/types';

export async function fetchRecentTopics(): Promise<Topic[]> {
  const { data, error } = await getSupabase()
    .from('topics')
    .select('*, author:profiles!author_id(*)')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) throw error;
  return (data ?? []) as Topic[];
}

export async function fetchTopicById(id: string): Promise<Topic> {
  const { data, error } = await getSupabase()
    .from('topics')
    .select('*, author:profiles!author_id(*)')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data as Topic;
}

export async function createTopic(input: {
  title: string;
  content: string;
  authorId: string;
}): Promise<Topic> {
  const { data, error } = await getSupabase()
    .from('topics')
    .insert({
      title: input.title.trim(),
      content: input.content.trim(),
      author_id: input.authorId,
    })
    .select('*, author:profiles!author_id(*)')
    .single();

  if (error) throw error;
  return data as Topic;
}
