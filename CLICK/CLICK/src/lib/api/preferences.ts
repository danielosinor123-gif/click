import { getSupabase } from '@/lib/supabase';
import type { RemixPreferences } from '@/lib/types';

export async function trackInteraction(input: {
  userId: string;
  remixType: string;
  topicId?: string;
  generated: boolean;
  published: boolean;
  editDistance: number;
  contentLength: number;
}): Promise<void> {
  const { error } = await getSupabase()
    .from('remix_interactions')
    .insert({
      user_id: input.userId,
      remix_type: input.remixType,
      topic_id: input.topicId ?? null,
      generated: input.generated,
      published: input.published,
      edit_distance: input.editDistance,
      content_length: input.contentLength,
    });

  if (error) {
    console.warn('Failed to track remix interaction:', error.message);
  }
}

export async function computePreferences(userId: string): Promise<RemixPreferences> {
  const { data: interactions } = await getSupabase()
    .from('remix_interactions')
    .select('remix_type, published, edit_distance, content_length, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);

  const empty: RemixPreferences = {
    typeWeights: {},
    totalRemixes: 0,
    avgContentLength: 0,
    dominantType: null,
    topicPatterns: [],
  };

  if (!interactions || interactions.length === 0) return empty;

  const typeCounts: Record<string, number> = {};
  const typeScores: Record<string, number> = {};
  let totalLength = 0;

  for (const ix of interactions) {
    const type = ix.remix_type;
    const recency = 1 / (1 + interactions.indexOf(ix) * 0.1);
    const publishBonus = ix.published ? 2 : 0.5;
    const editPenalty = ix.edit_distance > 200 ? 0.3 : 1;

    typeCounts[type] = (typeCounts[type] || 0) + 1;
    typeScores[type] = (typeScores[type] || 0) + recency * publishBonus * editPenalty;

    totalLength += ix.content_length;
  }

  const total = interactions.length;
  const typeWeights: Record<string, number> = {};

  for (const type of Object.keys(typeScores)) {
    typeWeights[type] = typeScores[type] / total;
  }

  const dominantType = Object.entries(typeCounts)
    .sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  return {
    typeWeights,
    totalRemixes: total,
    avgContentLength: Math.round(totalLength / total),
    dominantType,
    topicPatterns: [],
  };
}

export function getStyleSummary(prefs: RemixPreferences): string | null {
  if (prefs.totalRemixes < 2) return null;

  const sorted = Object.entries(prefs.typeWeights)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  if (sorted.length === 0) return null;

  const parts = sorted.map(([type, weight]) => {
    const pct = Math.round(weight * 100);
    return `${type} (${pct}%)`;
  });

  return `User prefers: ${parts.join(', ')}. Avg output length: ${prefs.avgContentLength} chars.`;
}

type RemixExample = { remix_type: string; content: string; topic_title: string };

export async function fetchRecentRemixes(userId: string): Promise<RemixExample[]> {
  const { data } = await getSupabase()
    .from('remixes')
    .select('remix_type, content, topic:topics!topic_id(title)')
    .eq('author_id', userId)
    .order('created_at', { ascending: false })
    .limit(5);

  if (!data) return [];

  return data.map((r: Record<string, unknown>) => ({
    remix_type: r.remix_type as string,
    content: r.content as string,
    topic_title: (r.topic as Record<string, unknown> | null)?.title as string ?? 'Unknown',
  }));
}
