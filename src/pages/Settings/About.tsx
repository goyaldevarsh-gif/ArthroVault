import { Link } from 'react-router-dom';
import { LogoMark, Wordmark } from '../../components/common/Logo';
import { Page, PageHeader } from '../../components/layout/PageHeader';
import { APP_VERSION } from '../../utils/version';

export default function About() {
  return (
    <>
      <PageHeader title="About ArthroVault" />
      <Page>
        <div className="rounded-3xl bg-gradient-to-br from-navy to-navy-2 p-6 text-center text-white">
          <LogoMark size={72} className="mx-auto" />
          <div className="mt-3"><Wordmark dark size="lg" /></div>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-teal-light/80">Arthroplasty &amp; Arthroscopy Knowledge Vault</p>
          <p className="mt-4 text-[15px]">One Place. Every Joint. Every Procedure.</p>
        </div>
        <div className="reader mt-6 space-y-4">
          <p>ArthroVault is a focused surgical knowledge companion for arthroplasty and arthroscopy, built for quick use in OPD, preoperative planning, OT preparation, postoperative care and revision. Every topic answers three questions: <strong>what should I look for</strong>, <strong>what should I do</strong>, and <strong>how is it done</strong>.</p>
          <h2 className="text-[17px] font-semibold">Content standards</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>Content is written as original summaries. No textbook text, tables or figures are reproduced.</li>
            <li>Every topic shows a status: <strong>Complete</strong>, <strong>Basic</strong> or <strong>Under development</strong>. Unverified material is never shown as clinical content.</li>
            <li>Guideline recommendations, research evidence, consensus and expert opinion are labelled separately.</li>
            <li>References show whether their details have been checked. DOIs appear only when confirmed.</li>
            <li>Illustrations are original diagrams, not patient images.</li>
          </ul>
          <h2 className="text-[17px] font-semibold">Disclaimer</h2>
          <p>ArthroVault is a clinical educational reference. It is not a replacement for clinical judgement, institutional protocols or patient-specific decision-making. Implant designs are described by principle; no commercial brand is endorsed.</p>
          <h2 className="text-[17px] font-semibold">Privacy</h2>
          <p>No account, no tracking, no patient data. Bookmarks and notes stay in this browser on this device.</p>
          <p className="text-[13px] muted">Version {APP_VERSION}. <Link to="/papers?tab=books" className="font-semibold text-teal-dark dark:text-teal">Source library</Link></p>
        </div>
      </Page>
    </>
  );
}
