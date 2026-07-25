import { getSupabase } from '@/lib/supabase';
import type { Topic } from '@/lib/types';

import { mapSupabaseError } from './errors';

export async function fetchRecentTopics(): Promise<Topic[]> {
  const { data, error } = await getSupabase()
    .from('topics')
    .select('*, author:profiles!author_id(*)')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) throw mapSupabaseError(error, 'Could not load topics');
  return (data ?? []) as Topic[];
}

export async function fetchTopicById(id: string): Promise<Topic> {
  const { data, error } = await getSupabase()
    .from('topics')
    .select('*, author:profiles!author_id(*)')
    .eq('id', id)
    .single();

  if (error) throw mapSupabaseError(error, 'Could not load topic');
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
    .select()
    .single();

  if (error) throw mapSupabaseError(error, 'Could not create topic');
  return data as Topic;
}

export async function deleteTopic(topicId: string): Promise<void> {
  const db = getSupabase();

  const { data: remixes } = await db
    .from('remixes')
    .select('id')
    .eq('topic_id', topicId);

  const remixIds = (remixes ?? []).map((r: { id: string }) => r.id);

  if (remixIds.length > 0) {
    await db.from('clicks').delete().in('target_id', remixIds).eq('target_type', 'remix');
  }

  await db.from('clicks').delete().eq('target_id', topicId).eq('target_type', 'topic');

  const { error } = await db.from('topics').delete().eq('id', topicId);
  if (error) throw mapSupabaseError(error, 'Could not delete topic');
}
