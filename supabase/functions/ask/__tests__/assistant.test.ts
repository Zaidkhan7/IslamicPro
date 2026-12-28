import Anthropic from '@anthropic-ai/sdk';

import { answerQuestion, parseQuestion, toAnswer, type Library, type SourceRow } from '../assistant';

const hadithText = { title: 'Anger', text: 'The strong man…', grade: 'Authentic', collection: 'Agreed upon', link: 'https://hadeethenc.com/en/browse/hadith/5351' };
const ROWS: SourceRow[] = [
  { id: 'quran:2:183', body: 'Fasting is prescribed', content: {} },
  { id: 'quran:2:184', body: 'For a fixed number of days', content: {} },
  { id: 'hadith:5351', body: 'The strong man', content: { en: hadithText, ar: { ...hadithText, title: 'غضب' } } },
];
const seen = new Map(ROWS.map((r) => [r.id, r]));

describe('toAnswer', () => {
  it('numbers the sources in order and reuses numbers', () => {
    const a = toAnswer('Fasting is a duty [[quran:2:183]]. Control anger [[hadith:5351]], and fast [[quran:2:183]].', seen, 'en');
    expect(a).toMatchObject({ status: 'answered', text: 'Fasting is a duty [1]. Control anger [2], and fast [1].' });
    expect(a.status === 'answered' && a.sources.map((s) => s.id)).toEqual(['quran:2:183', 'hadith:5351']);
  });
  it('drops references to passages that were not read', () => {
    expect(toAnswer('True [[quran:2:183]]. Invented [[hadith:999]].', seen, 'en')).toMatchObject({ text: 'True [1]. Invented.', sources: [{ surah: 2, ayah: 183 }] });
  });
  it('never shows an answer without a real source', () => {
    expect(toAnswer('Trust me.', seen, 'en')).toEqual({ status: 'none' });
    expect(toAnswer('Invented [[hadith:999]].', seen, 'en')).toEqual({ status: 'none' });
    expect(toAnswer('[[none]]', seen, 'en')).toEqual({ status: 'none' });
    expect(toAnswer('', seen, 'en')).toEqual({ status: 'none' });
  });
  it('allows a greeting', () => {
    expect(toAnswer('[[chat]] Wa alaikum assalam!', seen, 'en')).toEqual({ status: 'chat', text: 'Wa alaikum assalam!', sources: [] });
  });
  it('falls back to English when a hadith lacks the language', () => {
    expect(toAnswer('A [[hadith:5351]]', seen, 'ur')).toMatchObject({ sources: [{ language: 'en', arabic: { title: 'غضب' } }] });
  });
});

describe('parseQuestion', () => {
  it('accepts a question and keeps the last three turns', () => {
    const turn = { question: 'q', answer: 'a' };
    expect(parseQuestion({ question: ' What is zakat? ', language: 'ur', history: [turn, turn, turn, turn] })).toEqual({ question: 'What is zakat?', language: 'ur', history: [turn, turn, turn] });
  });
  it.each([null, {}, { question: '' }, { question: 'x'.repeat(1001) }, { question: 'q', history: [{ question: 'q' }] }])('refuses %j', (body) => {
    expect(parseQuestion(body)).toBeNull();
  });
});

describe('answerQuestion', () => {
  /** The real SDK, with the network replaced by prepared replies. */
  function setup(replies: { stop_reason: string; content: unknown[] }[]) {
    const requests: { messages: { role: string; content: unknown }[]; tool_choice: { type: string } }[] = [];
    const client = new Anthropic({
      apiKey: 'test',
      maxRetries: 0,
      fetch: async (_url, init) => {
        requests.push(JSON.parse(String(init?.body)));
        const reply = replies[Math.min(requests.length, replies.length) - 1];
        return new Response(JSON.stringify({ id: 'msg', type: 'message', role: 'assistant', model: 'm', usage: {}, ...reply }), { headers: { 'content-type': 'application/json' } });
      },
    });
    const library: Library = { search: jest.fn(async () => [ROWS[2]]), read: jest.fn(async (ids) => ROWS.filter((r) => ids.includes(r.id))) };
    return { client, library, requests };
  }
  const ask = { question: 'What about fasting?', language: 'en', history: [{ question: 'Salam', answer: 'Wa alaikum assalam' }] };
  const call = (id: string, name: string, input: unknown) => ({ type: 'tool_use', id, name, input });

  it('looks things up, then answers with what it read', async () => {
    const { client, library, requests } = setup([
      { stop_reason: 'tool_use', content: [call('a', 'read_quran', { surah: 2, from: 183, to: 184 }), call('b', 'search', { query: 'anger', in: 'both' })] },
      { stop_reason: 'end_turn', content: [{ type: 'text', text: 'It is a duty [[quran:2:183]].' }] },
    ]);
    expect(await answerQuestion(client, library, ask)).toMatchObject({ status: 'answered', text: 'It is a duty [1].' });
    expect(library.read).toHaveBeenCalledWith(['quran:2:183', 'quran:2:184']);
    expect(library.search).toHaveBeenCalledWith('anger', null, 6);
    expect(requests[0].messages.map((m) => m.role)).toEqual(['user', 'assistant', 'user']);
    expect(requests[1].messages.at(-1)).toMatchObject({ role: 'user', content: [{ tool_use_id: 'a' }, { tool_use_id: 'b' }] });
  });
  it('tells the AI when a lookup fails', async () => {
    const { client, library, requests } = setup([
      { stop_reason: 'tool_use', content: [call('a', 'search', { query: 'x', in: 'quran' })] },
      { stop_reason: 'end_turn', content: [{ type: 'text', text: '[[none]]' }] },
    ]);
    jest.spyOn(console, 'error').mockImplementationOnce(() => {});
    library.search = async () => Promise.reject(new Error('down'));
    expect(await answerQuestion(client, library, ask)).toEqual({ status: 'none' });
    expect(requests[1].messages.at(-1)).toMatchObject({ content: [{ is_error: true }] });
  });
  it('stops looking things up after a few rounds', async () => {
    const lookup = { stop_reason: 'tool_use', content: [call('a', 'search', { query: 'x', in: 'both' })] };
    const { client, library, requests } = setup([lookup, lookup, lookup, lookup, lookup, { stop_reason: 'end_turn', content: [{ type: 'text', text: 'Yes [[hadith:5351]]' }] }]);
    expect((await answerQuestion(client, library, ask)).status).toBe('answered');
    expect(requests.map((r) => r.tool_choice.type)).toEqual(['auto', 'auto', 'auto', 'auto', 'auto', 'none']);
  });
  it('gives no answer when declined and fails when cut short', async () => {
    const declined = setup([{ stop_reason: 'refusal', content: [] }]);
    expect(await answerQuestion(declined.client, declined.library, ask)).toEqual({ status: 'none' });
    const cut = setup([{ stop_reason: 'max_tokens', content: [{ type: 'text', text: 'Yes [[quran:2:183]]' }] }]);
    await expect(answerQuestion(cut.client, cut.library, ask)).rejects.toThrow('max_tokens');
  });
});
