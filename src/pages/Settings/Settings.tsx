import { AccountCard } from '../../components/common/AccountCard';
import { CheckCircle2, Monitor, Moon, Sun, Trash2, WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Page, PageHeader } from '../../components/layout/PageHeader';
import { useOnline } from '../../hooks/useOnline';
import { useReaderPrefs, type FontFamily, type FontSize, type LineSpacing } from '../../hooks/useReaderPrefs';
import { useTheme, type Theme } from '../../hooks/useTheme';
import { clearAllData } from '../../services/database/db';
import { APP_VERSION, BUILD_DATE } from '../../utils/version';

function Seg({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <div>
      <p className="mb-1.5 text-[13px] font-semibold">{label}</p>
      <div className="grid gap-1 rounded-xl bg-bg p-1 dark:bg-white/5" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }} role="radiogroup" aria-label={label}>
        {options.map(([v, l]) => (
          <button key={v} role="radio" aria-checked={value === v} onClick={() => onChange(v)} className={`rounded-lg px-1 py-2 text-[13px] font-medium ${value === v ? 'bg-white text-navy shadow-card dark:bg-teal/20 dark:text-teal' : 'muted'}`}>
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const { prefs, setPrefs, reset } = useReaderPrefs();
  const online = useOnline();
  const [swReady, setSwReady] = useState<boolean | null>(null);
  const [storage, setStorage] = useState<string>('');
  const [confirm, setConfirm] = useState(false);
  const [upd, setUpd] = useState('');
  const checkUpdate = async () => {
    setUpd('Checking…');
    try {
      const reg = await navigator.serviceWorker?.getRegistration();
      if (!reg) return setUpd('Updates are checked when you are online and the app is installed.');
      await reg.update();
      setUpd(reg.installing || reg.waiting ? 'A new version is ready. Use Update on the banner.' : 'You are on the latest version.');
    } catch {
      setUpd('Could not check. Connect to the internet and try again.');
    }
  };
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
          <div className="mb-2 flex items-center justify-between px-1">
            <h2 className="h-sec">Reading</h2>
            <button className="text-[13px] font-semibold text-teal-dark dark:text-teal" onClick={reset}>Reset</button>
          </div>
          <div className="card space-y-4 p-4">
            <Seg label="Text size" value={prefs.size} onChange={(v) => setPrefs({ size: v as FontSize })} options={[['sm', 'Small'], ['md', 'Medium'], ['lg', 'Large'], ['xl', 'Extra large']]} />
            <Seg label="Font" value={prefs.family} onChange={(v) => setPrefs({ family: v as FontFamily })} options={[['sans', 'Sans (Inter)'], ['serif', 'Serif'], ['system', 'Device font']]} />
            <Seg label="Line spacing" value={prefs.spacing} onChange={(v) => setPrefs({ spacing: v as LineSpacing })} options={[['tight', 'Compact'], ['normal', 'Normal'], ['relaxed', 'Relaxed']]} />
            <div className="reader rounded-xl bg-bg p-3 dark:bg-white/5" aria-label="Preview">
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider muted">Preview</p>
              <p><strong>Cup position.</strong> Aim for about 40–45° of inclination and 15–20° of anteversion, adjusted for spinopelvic mobility.</p>
            </div>
          </div>
        </section>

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

        <AccountCard />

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
          <div className="card flex items-center justify-between gap-3 p-4 text-[14px]">
            <div>
              <p>ArthroVault {APP_VERSION} · built {BUILD_DATE}</p>
              {upd && <p className="mt-1 text-[13px] muted">{upd}</p>}
            </div>
            <button className="btn-ghost shrink-0 border border-slate-200 dark:border-white/10" onClick={checkUpdate}>Check for updates</button>
          </div>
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
