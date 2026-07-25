import { getSupabase } from '@/lib/supabase';
import type { RemixPreferences } from '@/lib/types';

import { mapSupabaseError } from './errors';

export async function generateRemixDraft(input: {
  topicTitle: string;
  topicContent: string;
  remixType: string;
  styleDescription?: string;
  preferences?: RemixPreferences;
  fewShotExamples?: { remix_type: string; content: string; topic_title: string }[];
}): Promise<string> {
  const { data, error } = await getSupabase().functions.invoke('generate-remix', {
    body: {
      topicTitle: input.topicTitle,
      topicContent: input.topicContent,
      remixType: input.remixType,
      styleDescription: input.styleDescription || null,
      preferences: input.preferences ?? null,
      fewShotExamples: input.fewShotExamples ?? [],
    },
  });

  if (error) throw mapSupabaseError(error, 'AI generation failed');
  if (data?.error) throw new Error(String(data.error));

  const draft = (data?.draft as string | undefined)?.trim() ?? '';
  if (!draft) {
    throw new Error('AI returned an empty draft. Try generating again.');
  }

  return draft;
}
