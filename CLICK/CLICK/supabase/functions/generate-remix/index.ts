import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing authorization' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const {
      topicTitle,
      topicContent,
      remixType,
      styleDescription,
      preferences,
      fewShotExamples,
    } = await req.json();

    if (!topicTitle || !topicContent || !remixType) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const openaiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openaiKey) {
      return new Response(JSON.stringify({ error: 'OpenAI API key not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const systemPrompt = buildSystemPrompt(
      remixType,
      styleDescription,
      preferences,
      fewShotExamples
    );
    const userPrompt = buildUserPrompt(remixType, topicTitle, topicContent);
    const shots = buildFewShotExamples(fewShotExamples);

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${openaiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          ...shots,
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.85,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return new Response(JSON.stringify({ error: err }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const data = await response.json();
    const draft = data.choices?.[0]?.message?.content?.trim() ?? '';

    return new Response(JSON.stringify({ draft }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: String(error) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

function buildSystemPrompt(
  remixType: string,
  styleDescription: string | null | undefined,
  preferences: {
    typeWeights?: Record<string, number>;
    totalRemixes?: number;
    avgContentLength?: number;
    dominantType?: string | null;
  } | null | undefined,
  fewShotExamples: { remix_type: string; content: string; topic_title: string }[] | undefined
): string {
  let prompt = `You are a skilled content rewriter for the Click social platform. Your job is to take a source topic and rewrite it in a specific voice or perspective.

Rules:
- Preserve all factual claims from the source -- do not invent new facts
- Transform the tone, style, vocabulary, sentence structure, and framing to match the requested remix type
- Keep the output to 2-4 paragraphs
- Write naturally -- avoid cliches and formulaic openings
- Output ONLY the remixed body text, no labels or headers`;

  if (styleDescription && styleDescription.trim()) {
    prompt += `\n\nThe user has described how they want this remix written. Follow their instructions closely:\n\n"${styleDescription.trim()}"`;
  }

  if (preferences && preferences.totalRemixes && preferences.totalRemixes > 0) {
    const prefParts: string[] = [];

    if (preferences.dominantType) {
      prefParts.push(`This user most frequently remixes as "${preferences.dominantType}"`);
    }

    if (preferences.avgContentLength && preferences.avgContentLength > 0) {
      const len = preferences.avgContentLength;
      if (len < 200) prefParts.push('They tend to write concise, punchy remixes');
      else if (len < 500) prefParts.push('They tend to write medium-length remixes');
      else prefParts.push('They tend to write longer, more detailed remixes');
    }

    if (preferences.typeWeights) {
      const sorted = Object.entries(preferences.typeWeights)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3);
      if (sorted.length > 0) {
        prefParts.push(`Their top remix types: ${sorted.map(([t]) => t).join(', ')}`);
      }
    }

    if (prefParts.length > 0) {
      prompt += `\n\nUser interaction patterns (use to inform style):\n- ${prefParts.join('\n- ')}`;
    }
  }

  if (fewShotExamples && fewShotExamples.length > 0) {
    prompt += `\n\nBelow are examples of this user's past published remixes. Match their writing style, tone, and patterns.`;
  }

  return prompt;
}

function buildUserPrompt(
  remixType: string,
  topicTitle: string,
  topicContent: string
): string {
  return `Remix type: ${remixType}

Source title: ${topicTitle}

Source content:
${topicContent}`;
}

function buildFewShotExamples(
  examples: { remix_type: string; content: string; topic_title: string }[] | undefined
): { role: 'user' | 'assistant'; content: string }[] {
  if (!examples || examples.length === 0) return [];

  const shots: { role: 'user' | 'assistant'; content: string }[] = [];

  for (const ex of examples.slice(0, 3)) {
    shots.push({
      role: 'user',
      content: `Remix type: ${ex.remix_type}\n\nSource title: ${ex.topic_title}\n\nSource content:\n[content]`,
    });
    shots.push({
      role: 'assistant',
      content: ex.content,
    });
  }

  return shots;
}
