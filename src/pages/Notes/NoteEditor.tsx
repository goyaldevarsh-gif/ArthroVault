import { Check, ExternalLink, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Page, PageHeader } from '../../components/layout/PageHeader';
import { getClassification, getLibraryEntry, getTopic } from '../../data/registry';
import { db, type Note, type SavedKind } from '../../services/database/db';

function resolveLink(kind: string | null, id: string | null, sec: string | null): Partial<Note> {
  if (!kind || !id) return {};
  if (kind === 'topic' || kind === 'section') {
    const t = getTopic(id);
    if (!t) return {};
    const s = sec ? t.sections.find((x) => x.id === sec) : undefined;
    return s
      ? { linkKind: 'section', linkId: id, linkSectionId: s.id, linkTitle: `${t.shortTitle} — ${s.title}`, linkPath: `/t/${id}/${s.id}` }
      : { linkKind: 'topic', linkId: id, linkTitle: t.title, linkPath: `/t/${id}` };
  }
  if (kind === 'classification') {
    const c = getClassification(id);
    return c ? { linkKind: 'classification', linkId: id, linkTitle: c.name, linkPath: `/classifications/${id}` } : {};
  }
  if (kind === 'library') {
    const e = getLibraryEntry(id);
    return e ? { linkKind: 'library' as SavedKind, linkId: id, linkTitle: e.title, linkPath: `/library/${e.kind}/${id}` } : {};
  }
  return {};
}

export default function NoteEditor() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const isNew = id === 'new';
  const link = useMemo(() => resolveLink(params.get('kind'), params.get('id'), params.get('sec')), [params]);
  const [note, setNote] = useState<Note | null>(isNew ? { title: '', body: '', createdAt: Date.now(), updatedAt: Date.now(), ...link } : null);
  const [missing, setMissing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    if (isNew) return;
    db.notes.get(Number(id)).then((n) => (n ? setNote(n) : setMissing(true)));
  }, [id, isNew]);

  // Autosave shortly after typing stops. A new note is created on its first
  // save so nothing typed is lost if the user navigates away.
  useEffect(() => {
    if (!note) return;
    if (isNew && !note.title.trim() && !note.body.trim()) return;
    if (!isNew && note.id === undefined) return;
    const t = setTimeout(() => {
      db.notes.put({ ...note, updatedAt: Date.now() }).then((newId) => {
        setSaved(true);
        if (isNew) nav(`/notes/${newId}`, { replace: true });
      });
    }, 600);
    return () => clearTimeout(t);
  }, [note, isNew, nav]);

  const save = async () => {
    if (!note) return;
    if (!note.title.trim() && !note.body.trim()) return nav(-1);
    const newId = await db.notes.put({ ...note, title: note.title.trim(), updatedAt: Date.now() });
    if (isNew) nav(`/notes/${newId}`, { replace: true });
    setSaved(true);
  };

  if (missing) return (<><PageHeader title="Note not found" back="/notes" /><Page><p className="muted">This note was deleted.</p></Page></>);
  if (!note) return null;
  const update = (p: Partial<Note>) => { setSaved(false); setNote({ ...note, ...p }); };

  return (
    <>
      <PageHeader
        title={isNew ? 'New note' : 'Edit note'}
        subtitle={saved ? 'Saved on this device' : isNew ? 'Not saved yet' : 'Saving…'}
        back="/notes"
        actions={
          <>
            {!isNew && <button className="icon-btn" onClick={() => setConfirm(true)} aria-label="Delete note"><Trash2 size={20} className="text-danger" /></button>}
            <button className="btn-teal ml-1 py-2" onClick={save}><Check size={18} /> Save</button>
          </>
        }
      />
      <Page>
        {note.linkTitle && note.linkPath && (
          <Link to={note.linkPath} className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-teal-light px-3 py-1 text-[13px] font-medium text-navy dark:bg-teal/15 dark:text-teal">
            Linked to: {note.linkTitle} <ExternalLink size={13} />
          </Link>
        )}
        <label className="sr-only" htmlFor="nt">Title</label>
        <input id="nt" className="w-full bg-transparent text-[22px] font-bold outline-none placeholder:text-slate-300" placeholder="Title" value={note.title} onChange={(e) => update({ title: e.target.value })} autoFocus={isNew} />
        <label className="sr-only" htmlFor="nb">Note</label>
        <textarea id="nb" className="mt-3 min-h-[55vh] w-full resize-none bg-transparent text-[16px] leading-relaxed outline-none placeholder:text-slate-400" placeholder="Write your note…" value={note.body} onChange={(e) => update({ body: e.target.value })} />
      </Page>
      <ConfirmDialog
        open={confirm}
        title="Delete this note?"
        text="This removes the note from this device. It cannot be undone."
        confirmLabel="Delete"
        danger
        onCancel={() => setConfirm(false)}
        onConfirm={async () => { await db.notes.delete(note.id!); nav('/notes', { replace: true }); }}
      />
    </>
  );
}
