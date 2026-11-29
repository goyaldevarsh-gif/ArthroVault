import { Cloud, LogIn, LogOut } from 'lucide-react';
import { useState } from 'react';
import { getBackend } from '../../lib/backend';
import { db } from '../../services/database/db';
import { useAuth } from '../../store/useAuth';

/** Sign in, then back up or restore bookmarks and notes. Shown only when Firebase keys are configured. */
export function AccountCard() {
  const { user, loading, configured } = useAuth();
  const [email, setEmail] = useState('');
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (!configured) return null;

  const run = async (fn: () => Promise<string | null>) => {
    setBusy(true);
    setNote(await fn());
    setBusy(false);
  };

  return (
    <section className="mb-6">
      <h2 className="h-sec mb-2 px-1">Account and sync</h2>
      <div className="card space-y-3 p-4">
        {loading ? (
          <p className="text-[14px] muted">Loading…</p>
        ) : user ? (
          <>
            <p className="text-[14px]">Signed in as <strong>{user.name ?? user.email}</strong></p>
            <div className="grid grid-cols-2 gap-2">
              <button
                disabled={busy}
                className="btn border border-slate-200 dark:border-white/10"
                onClick={() =>
                  run(async () => {
                    const b = await getBackend();
                    const data = { bookmarks: await db.bookmarks.toArray(), notes: await db.notes.toArray(), savedAt: Date.now() };
                    const err = await b!.saveVault(user.id, data);
                    return err ?? `Backed up ${data.bookmarks.length} saved items and ${data.notes.length} notes.`;
                  })
                }
              >
                <Cloud size={18} /> Back up
              </button>
              <button
                disabled={busy}
                className="btn border border-slate-200 dark:border-white/10"
                onClick={() =>
                  run(async () => {
                    const b = await getBackend();
                    const d = (await b!.loadVault(user.id)) as { bookmarks?: never[]; notes?: { createdAt: number; id?: number }[] } | null;
                    if (!d) return 'Nothing backed up yet.';
                    const have = new Set((await db.notes.toArray()).map((n) => n.createdAt));
                    const fresh = (d.notes ?? []).filter((n) => !have.has(n.createdAt)).map((n) => ({ ...n, id: undefined }));
                    await db.bookmarks.bulkPut(d.bookmarks ?? []);
                    await db.notes.bulkAdd(fresh as never[]);
                    return `Restored ${d.bookmarks?.length ?? 0} saved items and ${fresh.length} new notes.`;
                  })
                }
              >
                Restore
              </button>
            </div>
            <button className="btn w-full text-[14px] muted" onClick={async () => (await getBackend())?.signOut()}>
              <LogOut size={16} /> Sign out
            </button>
          </>
        ) : (
          <>
            <p className="text-[14px] muted">Sign in to back up your notes and saved items, and to use the AI assistant. Only your notes and bookmarks are stored, never patient data.</p>
            <button disabled={busy} className="btn-primary w-full" onClick={() => run(async () => (await (await getBackend())!.signInWithGoogle()))}>
              <LogIn size={18} /> Continue with Google
            </button>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                run(async () => (await (await getBackend())!.sendEmailLink(email.trim())) ?? 'Check your email for the sign-in link.');
              }}
            >
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email for a sign-in link" aria-label="Email" className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[14px] dark:border-white/10 dark:bg-white/5" />
              <button disabled={busy} className="btn border border-slate-200 dark:border-white/10">Send</button>
            </form>
          </>
        )}
        {note && <p className="text-[13px]" role="status">{note}</p>}
      </div>
    </section>
  );
}
