import { getSupabase } from '@/lib/supabase';

export async function generateRemixDraft(input: {
  topicTitle: string;
  topicContent: string;
  remixType: string;
}): Promise<string> {
  const { data, error } = await getSupabase().functions.invoke('generate-remix', {
    body: {
      topicTitle: input.topicTitle,
      topicContent: input.topicContent,
      remixType: input.remixType,
    },
  });

  if (error) throw error;
  if (data?.error) throw new Error(data.error);

  return (data?.draft as string) ?? '';
}
