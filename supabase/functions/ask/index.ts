import Anthropic from '@anthropic-ai/sdk';
import { withSupabase } from '@supabase/server';

import { answerQuestion, parseQuestion, type Library, type SourceRow } from './assistant.ts';

/**
 * POST { question, language, history } from a signed-in (also anonymous) user.
 * Replies { answer, remaining }, or { error } with a matching HTTP status.
 *
 * Secrets: ANTHROPIC_API_KEY; optional ASK_DAILY_LIMIT (per user) and
 * ASK_TOTAL_DAILY_LIMIT (everyone together, which caps the cost of a day).
 */
const limit = (name: string, fallback: number) => {
  const value = Number.parseInt(Deno.env.get(name) ?? '', 10);
  return Number.isNaN(value) ? fallback : value;
};

export default {
  fetch: withSupabase({ auth: 'user' }, async (request, { supabaseAdmin, userClaims }) => {
    if (request.method !== 'POST' || !userClaims) return Response.json({ error: 'bad_request' }, { status: 400 });
    const question = parseQuestion(await request.json().catch(() => null));
    if (!question) return Response.json({ error: 'bad_request' }, { status: 400 });
    const apiKey = Deno.env.get('ANTHROPIC_API_KEY');
    if (!apiKey) {
      console.error('ANTHROPIC_API_KEY is not set');
      return Response.json({ error: 'not_ready' }, { status: 503 });
    }

    const must = <T>({ data, error }: { data: T; error: { message: string } | null }): T => {
      if (error) throw new Error(error.message);
      return data;
    };
    const user = userClaims.id;
    const library: Library = {
      search: async (query, only_kind, max_results) =>
        must(await supabaseAdmin.rpc('search_ask_sources', { query, only_kind, max_results })) as SourceRow[],
      read: async (ids) => {
        const rows = must(await supabaseAdmin.from('ask_sources').select('id, body, content').in('id', ids)) as SourceRow[];
        return rows.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
      },
    };

    let counted = false;
    try {
      const remaining = must(
        await supabaseAdmin.rpc('take_ask', {
          for_user: user,
          user_limit: limit('ASK_DAILY_LIMIT', 10),
          total_limit: limit('ASK_TOTAL_DAILY_LIMIT', 200),
        }),
      ) as number;
      if (remaining < 0) return Response.json({ error: remaining === -1 ? 'daily_limit' : 'busy' }, { status: 429 });
      counted = true;
      // Supabase ends a request after 150 seconds.
      const client = new Anthropic({ apiKey, timeout: 60_000, maxRetries: 1 });
      const answer = await answerQuestion(client, library, question, AbortSignal.timeout(130_000));
      return Response.json({ answer, remaining });
    } catch (e) {
      // The question itself is private, so it is not logged.
      console.error('ask failed', e instanceof Error ? `${e.name}: ${e.message}` : 'unknown');
      if (counted) await supabaseAdmin.rpc('give_back_ask', { for_user: user });
      return Response.json({ error: 'failed' }, { status: 502 });
    }
  }),
};
