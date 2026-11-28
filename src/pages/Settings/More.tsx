import { Bookmark, BookOpen, ChevronRight, ClipboardList, Cog, Crosshair, FileText, Image, Info, LayoutList, NotebookPen, ScanSearch, Settings, Stethoscope, Bone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/layout/PageHeader';
import { useOnline } from '../../hooks/useOnline';

const GROUPS = [
  { title: 'Browse', items: [
    { to: '/topics', label: 'All topics', Icon: LayoutList },
    { to: '/classifications', label: 'Classifications', Icon: ClipboardList },
    { to: '/papers?tab=guidelines', label: 'Guidelines', Icon: BookOpen },
    { to: '/papers?tab=trials', label: 'Papers', Icon: FileText },
    { to: '/atlas', label: 'Image Atlas', Icon: Image }
  ] },
  { title: 'Reference library', items: [
    { to: '/library/tests', label: 'Clinical special tests', Icon: Stethoscope },
    { to: '/library/anatomy', label: 'Important anatomical structures', Icon: Bone },
    { to: '/library/implants', label: 'Implant designs', Icon: Cog },
    { to: '/library/portals', label: 'Arthroscopic portals', Icon: Crosshair },
    { to: '/papers?tab=books', label: 'Textbook list', Icon: ScanSearch }
  ] },
  { title: 'Personal', items: [
    { to: '/saved', label: 'Bookmarks', Icon: Bookmark },
    { to: '/notes', label: 'Notes', Icon: NotebookPen }
  ] },
  { title: 'App', items: [
    { to: '/settings', label: 'Settings, offline & data', Icon: Settings },
    { to: '/about', label: 'About ArthroVault', Icon: Info }
  ] }
];

export default function More() {
  const online = useOnline();
  return (
    <>
      <PageHeader title="More" back={false} actions={<span className={`mr-2 rounded-full px-2.5 py-1 text-[12px] font-semibold ${online ? 'bg-success/10 text-success' : 'bg-warn/15 text-[#8a5a12]'}`}>{online ? 'Online' : 'Offline'}</span>} />
      <div className="mx-auto max-w-3xl px-4 py-4 sm:px-6">
        {GROUPS.map((g) => (
          <section key={g.title} className="mb-5">
            <h2 className="h-sec mb-2 px-1">{g.title}</h2>
            <div className="card divider overflow-hidden">
              {g.items.map(({ to, label, Icon }) => (
                <Link key={to} to={to} className="card-row py-3.5">
                  <Icon size={20} strokeWidth={1.8} className="text-navy dark:text-teal" aria-hidden />
                  <span className="flex-1 text-[15px] font-medium">{label}</span>
                  <ChevronRight size={18} className="muted" aria-hidden />
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
