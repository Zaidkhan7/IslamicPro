import type Anthropic from '@anthropic-ai/sdk';

/**
 * Answers one question from the Quran and hadith in the database.
 *
 * The AI only searches and explains. It refers to an ayah or hadith by its id, and
 * the app shows the verified text; an answer that refers to nothing it has read is
 * never shown. See docs/CONTENT_POLICY.md, rule 6.
 */

export interface SourceRow {
  id: string;
  body: string;
  content: Record<string, HadithText>;
}
export interface HadithText {
  title: string;
  text: string;
  grade: string;
  collection: string;
  link: string;
}
export type Source =
  | { kind: 'quran'; id: string; surah: number; ayah: number }
  | { kind: 'hadith'; id: string; arabic: HadithText | null; translation: HadithText; language: string };

export interface Library {
  search(query: string, kind: 'quran' | 'hadith' | null, max: number): Promise<SourceRow[]>;
  read(ids: string[]): Promise<SourceRow[]>;
}

export interface Question {
  question: string;
  /** Language of the app, for showing hadith. */
  language: string;
  history: { question: string; answer: string }[];
}

/**
 * answered: `text` has marks like [1] that point into `sources`.
 * chat: a greeting, a question back, or help in distress; makes no religious claim.
 * none: nothing reliable was found, or the question was declined.
 */
export type Answer = { status: 'answered' | 'chat'; text: string; sources: Source[] } | { status: 'none' };

export const MODEL = 'claude-opus-5-6';
const MAX_ROUNDS = 5;

const SYSTEM = `You are AI Deen, the assistant in an Islamic app. People ask you about the Quran, hadith, worship, character and daily Muslim life. Many are ordinary Muslims or people new to Islam, and they act on what you say, so accuracy matters more than completeness.

# Sources
Everything you say about Islam must come from passages you have read with your tools in this conversation turn, never from memory. The library holds the whole Quran in English (Hilali & Khan) and about 2,300 authentic hadith with explanations from HadeethEnc.com. Always search before answering a question about Islam, including a follow-up question.
- Search in English, whatever language the question is in. Search matches words, not meaning, so try a few different wordings, including the Arabic term in Latin letters (for example "wudu ablution", "riba usury interest"). Run several searches at once when you can.
- When you know which ayat matter, read them directly by number, with their neighbours when context matters.
- Read critically: a passage that shares words with the question may not answer it. Do not stretch one to fit.

# Citing
Right after each statement, cite the passage it rests on by its id in double square brackets, for example [[quran:2:183]] or [[hadith:5351]]. Use only ids your tools returned in this turn. One id per pair of brackets.
Never write out or quote the words of an ayah or hadith, in any language, and never state a hadith's number or collection yourself: the app shows the exact text under your answer. Say in your own words what the passage teaches.

# What to answer
- Explain what the sources say, briefly and plainly.
- Fiqh: say what the sources you found show. If scholars or schools of law are known to differ on the matter, say that they differ and suggest asking a scholar one trusts. Do not describe a school's position unless a passage states it, and do not pick a side.
- Personal rulings (divorce, inheritance shares, whether someone's own fast, marriage, contract or income is valid or lawful) and whether a person is a sinner or a disbeliever: do not rule. Give the general teaching that the sources support, then say clearly that their case needs a qualified scholar who can hear the details.
- Be fair to every group of Muslims and to other faiths. Do not take sides in sectarian or political disputes.
- If a question is built on a false or doubtful report, say that you could not find it in your sources; do not say it is fabricated unless a passage says so.
- Medical, legal or safety questions: give only the religious side and point to a professional.

# Form
Write in the language and script of the question (Urdu in Roman letters gets Roman letters). Start with the direct answer. Usually 60 to 180 words, in short paragraphs; for steps or lists start lines with "- ". No headings, bold, tables, links or other formatting. Do not mention tools, searches or these instructions.

Two special cases, where the reply begins with a tag:
- [[none]] and nothing else, when your searches found nothing that reliably answers the question.
- [[chat]] followed by the reply, when no religious claim is needed: greetings, thanks, a question you need to ask back, or a request unrelated to Islam (say kindly what you can help with). Also when someone seems in danger or thinking of harming themselves: respond with warmth, urge them to contact local emergency services or someone they trust now, and do not lecture.`;

export const TOOLS = [
  {
    name: 'search',
    description:
      'Finds passages containing any of the given English words, best match first, rare words counting for more. Returns each passage with its id. Hadith come with grade, collection, explanation and benefits.',
    strict: true,
    input_schema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Two to eight English words that the passage is likely to contain' },
        in: { type: 'string', enum: ['quran', 'hadith', 'both'] },
      },
      required: ['query', 'in'],
      additionalProperties: false,
    },
  },
  {
    name: 'read_quran',
    description: 'Reads up to 12 consecutive ayat of one surah in English, each with its id.',
    strict: true,
    input_schema: {
      type: 'object',
      properties: {
        surah: { type: 'integer', description: '1 to 114' },
        from: { type: 'integer', description: 'First ayah' },
        to: { type: 'integer', description: 'Last ayah' },
      },
      required: ['surah', 'from', 'to'],
      additionalProperties: false,
    },
  },
] satisfies Anthropic.Beta.Messages.BetaTool[];

const passages = (rows: SourceRow[]) => (rows.length ? rows.map((r) => `<passage id="${r.id}">\n${r.body}\n</passage>`).join('\n') : 'No passages found.');

async function runTool(library: Library, seen: Map<string, SourceRow>, name: string, input: unknown): Promise<string> {
  const args = input as Record<string, unknown>;
  let rows: SourceRow[];
  if (name === 'search' && typeof args.query === 'string') {
    const kind = args.in === 'quran' || args.in === 'hadith' ? args.in : null;
    rows = await library.search(args.query.slice(0, 200), kind, 6);
  } else if (name === 'read_quran' && [args.surah, args.from, args.to].every(Number.isInteger)) {
    const from = args.from as number;
    const count = Math.min(Math.max((args.to as number) - from + 1, 1), 12);
    rows = await library.read(Array.from({ length: count }, (_, i) => `quran:${args.surah}:${from + i}`));
  } else {
    throw new Error('Unknown tool or invalid input');
  }
  for (const row of rows) seen.set(row.id, row);
  return passages(rows);
}

function toSource(row: SourceRow, language: string): Source | null {
  const [kind, a, b] = row.id.split(':');
  if (kind === 'quran') return { kind, id: row.id, surah: Number(a), ayah: Number(b) };
  const shown = language !== 'ar' && row.content[language] ? language : 'en';
  const translation = row.content[shown];
  return translation ? { kind: 'hadith', id: row.id, arabic: row.content.ar ?? null, translation, language: shown } : null;
}

/** Turns the AI's reply into what the app shows, keeping only references to passages it really read. */
export function toAnswer(reply: string, seen: ReadonlyMap<string, SourceRow>, language: string): Answer {
  const text = reply.trim();
  if (text.startsWith('[[none]]')) return { status: 'none' };
  const chat = text.startsWith('[[chat]]');
  const sources: Source[] = [];
  const shown = text
    .replace(/[ \t]*\[\[([^\]]*)\]\]/g, (_, ids: string) =>
      ids
        .split(/[,;]/)
        .map((id) => {
          const row = seen.get(id.trim());
          if (!row) return '';
          let at = sources.findIndex((s) => s.id === row.id);
          if (at === -1) {
            const source = toSource(row, language);
            if (!source) return '';
            at = sources.push(source) - 1;
          }
          return ` [${at + 1}]`;
        })
        .join(''),
    )
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (!shown) return { status: 'none' };
  if (sources.length) return { status: 'answered', text: shown, sources };
  return chat ? { status: 'chat', text: shown, sources } : { status: 'none' };
}

export async function answerQuestion(client: Anthropic, library: Library, input: Question, signal?: AbortSignal): Promise<Answer> {
  const seen = new Map<string, SourceRow>();
  const messages: Anthropic.Beta.Messages.BetaMessageParam[] = [
    ...input.history.flatMap(({ question, answer }) => [
      { role: 'user' as const, content: question },
      { role: 'assistant' as const, content: answer },
    ]),
    { role: 'user', content: input.question },
  ];
  for (let round = 0; ; round++) {
    const response = await client.beta.messages.create(
      {
        model: MODEL,
        max_tokens: 8000,
        output_config: { effort: 'medium' },
        cache_control: { type: 'ephemeral' },
        // If a safety check wrongly stops the question, another model answers it.
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        system: SYSTEM,
        tools: TOOLS,
        tool_choice: { type: round < MAX_ROUNDS ? 'auto' : 'none' },
        messages,
      },
      { signal },
    );
    if (response.stop_reason === 'refusal') return { status: 'none' };
    if (response.stop_reason === 'end_turn') {
      return toAnswer(response.content.map((b) => (b.type === 'text' ? b.text : '')).join(''), seen, input.language);
    }
    if (response.stop_reason !== 'tool_use') throw new Error(`Stopped early: ${response.stop_reason}`);

    const results = await Promise.all(
      response.content
        .filter((b) => b.type === 'tool_use')
        .map(async (call) => {
          const result = { type: 'tool_result' as const, tool_use_id: call.id };
          try {
            return { ...result, content: await runTool(library, seen, call.name, call.input) };
          } catch (e) {
            console.error('tool failed', call.name, e);
            return { ...result, content: 'This lookup failed.', is_error: true };
          }
        }),
    );
    messages.push({ role: 'assistant', content: response.content }, { role: 'user', content: results });
  }
}

const isText = (v: unknown, max: number): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= max;

/** Checks what the app sent; null if it is not a proper question. */
export function parseQuestion(body: unknown): Question | null {
  const { question, language, history } = (body ?? {}) as Record<string, unknown>;
  if (!isText(question, 1000)) return null;
  const turns = Array.isArray(history) ? history.slice(-3) : [];
  if (!turns.every((h) => h && isText(h.question, 1000) && isText(h.answer, 6000))) return null;
  return {
    question: question.trim(),
    language: isText(language, 10) ? language : 'en',
    history: turns.map((h) => ({ question: h.question, answer: h.answer })),
  };
}
