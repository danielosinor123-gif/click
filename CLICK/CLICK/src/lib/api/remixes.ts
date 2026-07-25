import { getSupabase } from '@/lib/supabase';
import type { Remix } from '@/lib/types';

import { mapSupabaseError } from './errors';

export async function fetchRemixesForTopic(
  topicId: string,
  sortBy: 'latest' | 'popular' = 'latest',
): Promise<Remix[]> {
  const query = getSupabase()
    .from('remixes')
    .select('*, author:profiles!author_id(*)')
    .eq('topic_id', topicId);

  const ordered = sortBy === 'popular'
    ? query.order('click_count', { ascending: false })
    : query.order('created_at', { ascending: false });

  const { data, error } = await ordered;

  if (error) throw mapSupabaseError(error, 'Could not load remixes');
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

  if (error) throw mapSupabaseError(error, 'Could not create remix');
  return data as Remix;
}

export async function deleteRemix(remixId: string): Promise<void> {
  const db = getSupabase();

  await db.from('clicks').delete().eq('target_id', remixId).eq('target_type', 'remix');

  const { error } = await db.from('remixes').delete().eq('id', remixId);
  if (error) throw mapSupabaseError(error, 'Could not delete remix');
}
