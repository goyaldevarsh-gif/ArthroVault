import { ArrowUp, Loader2, Sparkles, TriangleAlert } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader, Page } from '../../components/layout/PageHeader';
import { AI_SYSTEM, buildAiContext } from '../../lib/aiContext';
import { getBackend, isBackendConfigured } from '../../lib/backend';
import { useAuth } from '../../store/useAuth';
import type { Topic } from '../../types/content';

interface Turn {
  q: string;
  answer?: string;
  error?: string;
  topics: Topic[];
}

const EXAMPLES = ['When to do MUA for a stiff TKA?', 'Gruen zones and what they mean', 'Which portal for which step in knee scope?'];

/** Answers only from the app's own topic text, with the book or paper cited. */
export default function AiAssistant() {
  const { user, loading } = useAuth();
  const [ready, setReady] = useState<boolean | null>(null);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);

  useEffect(() => {
    getBackend().then((b) => setReady(!!b?.aiReady));
  }, []);

  const ask = async (e?: FormEvent, text = q) => {
    e?.preventDefault();
    const question = text.trim();
    if (!question || busy) return;
    setBusy(true);
    setQ('');
    const { topics, context } = buildAiContext(question);
    setTurns((t) => [{ q: question, topics }, ...t]);
    const b = await getBackend();
    const res = topics.length ? await b!.askAI(question, AI_SYSTEM(context)) : { text: 'ArthroVault does not cover this yet. Try other words, or use Search.' };
    setTurns((t) => [{ q: question, topics, ...('text' in res ? { answer: res.text } : { error: res.error }) }, ...t.slice(1)]);
    setBusy(false);
  };

  return (
    <>
      <PageHeader title="Ask ArthroVault" subtitle="AI that reads only this app" />
      <Page>
        <p className="mb-4 flex items-start gap-2 rounded-2xl bg-amber-50 p-3 text-[13px] font-medium leading-relaxed text-amber-900 ring-1 ring-amber-200 dark:bg-amber-400/10 dark:text-amber-100 dark:ring-amber-400/20">
          <TriangleAlert size={18} className="mt-0.5 shrink-0" aria-hidden />
          Answers come only from the topics in this app, with their book or paper. It can miss things. Check the original source before acting.
        </p>

        {!isBackendConfigured ? (
          <Gate text="AI and sign-in are not switched on in this build yet." />
        ) : loading || ready === null ? (
          <div className="card p-4 text-[14px] muted">Loading…</div>
        ) : !user ? (
          <Gate text="Sign in to use the AI assistant." to="/settings" link="Go to sign in" />
        ) : !ready ? (
          <Gate text="The AI assistant is being set up and will switch on shortly." />
        ) : (
          <>
            <form onSubmit={ask} className="card flex items-end gap-2 p-2 focus-within:ring-2 focus-within:ring-teal">
              <textarea
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) ask(e as unknown as FormEvent);
                }}
                rows={2}
                maxLength={500}
                placeholder="Ask a clinical question…"
                aria-label="Your question"
                className="min-h-12 flex-1 resize-none bg-transparent px-2 py-1.5 text-[15px] outline-none"
              />
              <button type="submit" disabled={busy || !q.trim()} aria-label="Ask" className="grid size-10 place-items-center rounded-xl bg-teal text-white disabled:opacity-40">
                {busy ? <Loader2 size={20} className="animate-spin" /> : <ArrowUp size={20} />}
              </button>
            </form>
            {!turns.length && (
              <div className="mt-3 flex flex-wrap gap-2">
                {EXAMPLES.map((x) => (
                  <button key={x} onClick={() => ask(undefined, x)} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[13px] font-medium dark:border-white/10 dark:bg-white/5">
                    {x}
                  </button>
                ))}
              </div>
            )}
            <div className="mt-4 space-y-4">
              {turns.map((t, i) => (
                <div key={i} className="card p-4">
                  <p className="text-[14px] font-semibold">{t.q}</p>
                  {t.answer === undefined && t.error === undefined ? (
                    <p className="mt-2 flex items-center gap-2 text-[14px] muted"><Sparkles size={16} /> Reading the topics…</p>
                  ) : t.error ? (
                    <p className="mt-2 text-[14px] text-danger" role="alert">{t.error}</p>
                  ) : (
                    <p className="reader mt-2 whitespace-pre-wrap text-[15px]">{t.answer}</p>
                  )}
                  {t.topics.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-white/10">
                      <span className="text-[12px] muted">Read from:</span>
                      {t.topics.map((x) => (
                        <Link key={x.id} to={`/t/${x.id}`} className="rounded-full bg-teal-light/60 px-2.5 py-1 text-[12px] font-semibold text-teal-dark dark:bg-teal/10 dark:text-teal">
                          {x.shortTitle}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </Page>
    </>
  );
}

function Gate({ text, to, link }: { text: string; to?: string; link?: string }) {
  return (
    <div className="card p-4 text-[14px]">
      <p>{text}</p>
      {to && (
        <Link to={to} className="btn-primary mt-3 inline-flex">
          {link}
        </Link>
      )}
    </div>
  );
}
