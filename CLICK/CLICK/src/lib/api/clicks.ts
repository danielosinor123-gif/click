import { getSupabase } from '@/lib/supabase';
import type { ClickTargetType } from '@/lib/types';

import { mapSupabaseError } from './errors';

export async function fetchUserClicks(
  userId: string,
  targets: { id: string; type: ClickTargetType }[]
): Promise<Set<string>> {
  if (targets.length === 0) return new Set();

  const topicIds = targets.filter((t) => t.type === 'topic').map((t) => t.id);
  const remixIds = targets.filter((t) => t.type === 'remix').map((t) => t.id);

  const clicked = new Set<string>();

  if (topicIds.length > 0) {
    const { data, error } = await getSupabase()
      .from('clicks')
      .select('target_id')
      .eq('user_id', userId)
      .eq('target_type', 'topic')
      .in('target_id', topicIds);

    if (error) throw mapSupabaseError(error, 'Could not load clicks');
    data?.forEach((row) => clicked.add(row.target_id));
  }

  if (remixIds.length > 0) {
    const { data, error } = await getSupabase()
      .from('clicks')
      .select('target_id')
      .eq('user_id', userId)
      .eq('target_type', 'remix')
      .in('target_id', remixIds);

    if (error) throw mapSupabaseError(error, 'Could not load clicks');
    data?.forEach((row) => clicked.add(row.target_id));
  }

  return clicked;
}

export async function addClick(
  userId: string,
  targetId: string,
  targetType: ClickTargetType
): Promise<void> {
  const { error } = await getSupabase().from('clicks').insert({
    user_id: userId,
    target_id: targetId,
    target_type: targetType,
  });

  if (error) throw mapSupabaseError(error, 'Could not add click');
}

export async function removeClick(
  userId: string,
  targetId: string,
  targetType: ClickTargetType
): Promise<void> {
  const { error } = await getSupabase()
    .from('clicks')
    .delete()
    .eq('user_id', userId)
    .eq('target_id', targetId)
    .eq('target_type', targetType);

  if (error) throw mapSupabaseError(error, 'Could not remove click');
}
