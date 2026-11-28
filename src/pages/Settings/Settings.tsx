import { CheckCircle2, Monitor, Moon, Sun, Trash2, WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Page, PageHeader } from '../../components/layout/PageHeader';
import { useOnline } from '../../hooks/useOnline';
import { useTheme, type Theme } from '../../hooks/useTheme';
import { clearAllData } from '../../services/database/db';
import { APP_VERSION, BUILD_DATE } from '../../utils/version';

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const online = useOnline();
  const [swReady, setSwReady] = useState<boolean | null>(null);
  const [storage, setStorage] = useState<string>('');
  const [confirm, setConfirm] = useState(false);
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistration().then((r) => setSwReady(!!r?.active)).catch(() => setSwReady(false));
    else setSwReady(false);
    navigator.storage?.estimate?.().then((e) => e.usage && setStorage(`${(e.usage / 1024 / 1024).toFixed(1)} MB used on this device`)).catch(() => undefined);
  }, []);

  const THEMES: { v: Theme; label: string; Icon: typeof Sun }[] = [
    { v: 'light', label: 'Light', Icon: Sun },
    { v: 'dark', label: 'Dark', Icon: Moon },
    { v: 'system', label: 'System', Icon: Monitor }
  ];

  return (
    <>
      <PageHeader title="Settings" />
      <Page>
        <section className="mb-6">
          <h2 className="h-sec mb-2 px-1">Theme</h2>
          <div className="card grid grid-cols-3 gap-1 p-1" role="radiogroup" aria-label="Theme">
            {THEMES.map(({ v, label, Icon }) => (
              <button key={v} role="radio" aria-checked={theme === v} onClick={() => setTheme(v)} className={`flex flex-col items-center gap-1 rounded-xl py-3 text-[13px] font-medium ${theme === v ? 'bg-teal-light text-navy dark:bg-teal/15 dark:text-teal' : 'muted'}`}>
                <Icon size={20} /> {label}
              </button>
            ))}
          </div>
        </section>

        <section className="mb-6">
          <h2 className="h-sec mb-2 px-1">Offline status</h2>
          <div className="card space-y-2 p-4 text-[14px]">
            <p className="flex items-center gap-2">{online ? <CheckCircle2 size={17} className="text-success" /> : <WifiOff size={17} className="text-warn" />} {online ? 'Connected' : 'You are offline'}</p>
            <p className="flex items-center gap-2">
              {swReady ? <CheckCircle2 size={17} className="text-success" /> : <WifiOff size={17} className="muted" />}
              {swReady === null ? 'Checking offline cache…' : swReady ? 'All topics, search, bookmarks and notes work offline' : 'Offline cache not active yet (open the installed or deployed app once while online)'}
            </p>
            <p className="muted">External papers and guideline websites always need an internet connection.</p>
            {storage && <p className="muted">{storage}</p>}
          </div>
        </section>

        <section className="mb-6">
          <h2 className="h-sec mb-2 px-1">Data</h2>
          <div className="card p-4">
            <p className="text-[14px] muted">Bookmarks, notes, recently viewed, search history and preferences are stored only in this browser. Nothing is uploaded.</p>
            <button className="btn mt-3 w-full border border-danger/40 text-danger hover:bg-danger/5" onClick={() => setConfirm(true)}><Trash2 size={18} /> Clear all local app data</button>
            {cleared && <p className="mt-2 text-[13px] text-success" role="status">All local data cleared.</p>}
          </div>
        </section>

        <section>
          <h2 className="h-sec mb-2 px-1">App version</h2>
          <div className="card p-4 text-[14px]">ArthroVault {APP_VERSION} · built {BUILD_DATE}</div>
        </section>
      </Page>
      <ConfirmDialog
        open={confirm}
        title="Clear all local data?"
        text="This permanently deletes all your bookmarks, notes, recently viewed topics, search history and preferences from this device. Medical content is not affected."
        confirmLabel="Delete everything"
        danger
        onCancel={() => setConfirm(false)}
        onConfirm={async () => { await clearAllData(); setConfirm(false); setCleared(true); setTheme('light'); try { localStorage.setItem('av-onboarded', '1'); } catch { /* ignore */ } }}
      />
    </>
  );
}
