import { supabase } from './supabase';

export type HavenCitation = {
  document_id?: string;
  title?: string;
  legal_number?: string;
  year?: number;
  section?: string;
  subsection?: string;
  page_start?: number;
  page_end?: number;
  source?: string;
  chunk_id?: string;
};

export type HavenResponse = {
  conversation_id: string;
  message_id: string;
  answer: string;
  citations: HavenCitation[];
  grounding_status: string;
  provider: {
    name: string;
    model: string;
  };
};

export async function askHaven({
  question,
  conversationId,
  context = {},
}: {
  question: string;
  conversationId?: string | null;
  context?: Record<string, unknown>;
}): Promise<HavenResponse> {
  const prompt = question.trim();
  if (!prompt) {
    throw new Error('Enter a question for H.A.V.E.N.');
  }

  const { data, error } = await supabase.functions.invoke('haven', {
    body: {
      question: prompt,
      conversation_id: conversationId,
      context,
    },
  });

  if (error) {
    throw new Error(error.message || 'H.A.V.E.N request failed.');
  }

  if (data?.error) {
    throw new Error(data.error);
  }

  return data as HavenResponse;
}
