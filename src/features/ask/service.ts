import { FunctionsHttpError } from '@supabase/supabase-js';

import { getSupabase } from '@/lib/supabase';

import type { Answer, HadithText, Source } from '../../../supabase/functions/ask/assistant';
import type { Turn } from './store';

export type { Answer, HadithText, Source };

const ERRORS = ['daily_limit', 'busy', 'not_ready', 'failed'] as const;
export type AskErrorCode = (typeof ERRORS)[number] | 'offline';

export class AskError extends Error {
  constructor(readonly code: AskErrorCode) {
    super(code);
  }
}

/** Marks such as [1] point into the sources of one answer, so they mean nothing in the next. */
export const withoutMarks = (text: string) => text.replace(/ ?\[\d+\]/g, '');

/** Signs in without an account the first time, so that the server can count questions. */
async function signIn() {
  const { auth } = getSupabase();
  const { data } = await auth.getSession();
  if (data.session) return;
  const { error } = await auth.signInAnonymously();
  if (error) {
    console.warn('[ask] sign-in failed', error.message);
    throw new AskError(error.status ? 'not_ready' : 'offline');
  }
}

export async function ask(question: string, language: string, turns: Turn[]): Promise<{ answer: Answer; remaining: number }> {
  await signIn();
  const history = turns.flatMap((t) => (t.answer.status === 'none' ? [] : [{ question: t.question, answer: withoutMarks(t.answer.text) }])).slice(-3);
  const { data, error } = await getSupabase().functions.invoke('ask', { body: { question, language, history } });
  if (!error) return data;
  if (!(error instanceof FunctionsHttpError)) throw new AskError('offline');
  const response = error.context as Response;
  const code = ((await response.json().catch(() => null)) as { error?: string } | null)?.error;
  console.warn('[ask] failed', response.status, code);
  throw new AskError(ERRORS.find((e) => e === code) ?? (response.status === 404 ? 'not_ready' : 'failed'));
}

/** Sends one question and answer for review. */
export async function report(turn: Turn) {
  if (turn.answer.status === 'none') return;
  await signIn();
  const { error } = await getSupabase()
    .from('ask_reports')
    .insert({ question: turn.question, answer: turn.answer.text, sources: turn.answer.sources.map((s) => s.id) });
  if (error) throw new Error(error.message);
}
