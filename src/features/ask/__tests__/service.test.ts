import { FunctionsHttpError } from '@supabase/supabase-js';

import { ask, withoutMarks } from '../service';
import type { Turn } from '../store';

const mockInvoke = jest.fn();
const mockSignIn = jest.fn(async () => ({ error: null as { message: string; status?: number } | null }));
jest.mock('@/lib/supabase', () => ({
  getSupabase: () => ({
    auth: { getSession: async () => ({ data: { session: null } }), signInAnonymously: mockSignIn },
    functions: { invoke: mockInvoke },
  }),
}));

beforeEach(() => jest.spyOn(console, 'warn').mockImplementation(() => {}));

const turns: Turn[] = [
  { id: '1', question: 'a', answer: { status: 'answered', text: 'One [1]. Two [2].', sources: [] } },
  { id: '2', question: 'b', answer: { status: 'none' } },
];

it('removes source marks', () => expect(withoutMarks('One [1] [2]. Two [12].')).toBe('One. Two.'));

it('sends earlier answers, leaving out those that found nothing', async () => {
  mockInvoke.mockResolvedValueOnce({ data: { remaining: 3 }, error: null });
  expect(await ask('c', 'en', turns)).toEqual({ remaining: 3 });
  expect(mockInvoke).toHaveBeenCalledWith('ask', { body: { question: 'c', language: 'en', history: [{ question: 'a', answer: 'One. Two.' }] } });
});

it.each([
  [429, { error: 'daily_limit' }, 'daily_limit'],
  [404, { message: 'no function' }, 'not_ready'],
  [500, null, 'failed'],
])('explains HTTP %i', async (status, body, code) => {
  mockInvoke.mockResolvedValueOnce({ data: null, error: new FunctionsHttpError(new Response(JSON.stringify(body), { status })) });
  await expect(ask('c', 'en', [])).rejects.toMatchObject({ code });
});

it('tells no internet from sign-in being switched off', async () => {
  mockSignIn.mockResolvedValueOnce({ error: { message: 'Network request failed', status: 0 } });
  await expect(ask('c', 'en', [])).rejects.toMatchObject({ code: 'offline' });
  mockSignIn.mockResolvedValueOnce({ error: { message: 'Anonymous sign-ins are disabled', status: 422 } });
  await expect(ask('c', 'en', [])).rejects.toMatchObject({ code: 'not_ready' });
});
