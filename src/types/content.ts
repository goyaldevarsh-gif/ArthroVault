// ArthroVault content schema. All clinical content is plain data (JSON) that
// conforms to these types; components never hardcode topic content.

export type Category = 'arthroplasty' | 'arthroscopy';
export type Joint = 'hip' | 'knee' | 'shoulder' | 'ankle' | 'elbow' | 'wrist' | 'general';

/**
 * complete           – reviewed and referenced section by section
 * basic              – original educational summary of established material; references cited at topic level
 * under-development  – placeholder; no clinical content shown
 */
export type ContentStatus = 'complete' | 'basic' | 'under-development';

export type SectionKind =
  | 'overview'
  | 'anatomy'
  | 'clinical'
  | 'investigations'
  | 'classification'
  | 'management'
  | 'technique'
  | 'implants'
  | 'complications'
  | 'rehabilitation'
  | 'evidence';

export type EvidenceKind = 'guideline' | 'evidence' | 'consensus' | 'expert-opinion';

export interface FlowNode {
  label: string;
  note?: string;
  tone?: 'default' | 'decision' | 'action' | 'stop';
  branches?: { label: string; node: FlowNode }[];
}

export interface SpecialTest {
  name: string;
  purpose: string;
  howTo: string;
  positive: string;
  significance: string;
  limitations?: string;
}

export interface ComplicationItem {
  name: string;
  definition?: string;
  riskFactors?: string[];
  presentation?: string[];
  diagnosis?: string[];
  prevention?: string[];
  management?: string[];
  revision?: string[];
  evidence?: string;
}

export interface RehabPhase {
  phase: string;
  timing?: string;
  goals?: string[];
  weightBearing?: string;
  rom?: string;
  exercises?: string[];
  criteria?: string[];
}

/** Text fields support **bold** and inline citations written as [ref:<referenceId>] or [ref:<referenceId>|p.436] (with a page locator). */
export type Block =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; text: string }
  | { type: 'bullets'; title?: string; items: string[] }
  | { type: 'numbered'; title?: string; items: string[] }
  | { type: 'table'; caption?: string; headers: string[]; rows: string[][]; note?: string }
  | { type: 'image'; src?: string; alt: string; caption: string; kind: 'illustrative' | 'placeholder' | 'book'; search?: string }
  | { type: 'pearl'; title?: string; text: string }
  | { type: 'warning'; title?: string; text: string }
  | { type: 'flowchart'; title: string; root: FlowNode; source?: string }
  | { type: 'steps'; title?: string; steps: { title: string; detail?: string }[] }
  | { type: 'tests'; tests: SpecialTest[] }
  | { type: 'complications'; items: ComplicationItem[] }
  | { type: 'rehab'; phases: RehabPhase[] }
  | { type: 'evidence'; kind: EvidenceKind; source: string; text: string; refIds?: string[] }
  | { type: 'citation'; refIds: string[] }
  | { type: 'link'; label: string; url: string; note?: string }
  | { type: 'related'; topicIds: string[] }
  | { type: 'pending'; note?: string }
  | { type: 'explain'; title?: string; text: string; points?: string[] }
  | { type: 'gapExplorer'; title?: string; note?: string; cells: Record<string, { fix: string; why?: string }> }
  | { type: 'glenoidTrack'; title?: string; note?: string; groups: string[] }
  | { type: 'scoreCalc'; title: string; intro?: string; items: { label: string; points: number; hint?: string }[]; bands: { max: number; label: string; text: string; tone?: 'good' | 'mid' | 'bad' }[]; note?: string };

export interface Section {
  id: string;
  title: string;
  kind: SectionKind;
  order: number;
  status?: ContentStatus;
  blocks: Block[];
}

export type ReferenceType = 'textbook' | 'guideline' | 'paper' | 'website' | 'consensus' | 'personal-notes';

export interface Reference {
  id: string;
  type: ReferenceType;
  citation: string;
  year?: number;
  url?: string;
  doi?: string;
  /** true only when bibliographic details were checked against the source page. */
  verified: boolean;
  note?: string;
}

export interface Topic {
  id: string;
  title: string;
  shortTitle: string;
  category: Category;
  joint: Joint;
  group: string;
  description: string;
  tags: string[];
  illustration?: string;
  sections: Section[];
  references: Reference[];
  lastReviewed: string;
  contentStatus: ContentStatus;
}

export interface Grade {
  grade: string;
  definition: string;
}

export interface Classification {
  id: string;
  name: string;
  shortName?: string;
  joint: Joint;
  appliesTo: string;
  clinicalUse: string;
  grades: Grade[];
  gradesTitle?: string;
  notes?: string[];
  pitfalls?: string[];
  relatedTopicIds?: string[];
  tags: string[];
  reference: Reference;
  status: ContentStatus;
}

export type GuidelineOrg = 'AAOS' | 'AAHKS' | 'ESSKA' | 'ISAKOS' | 'ICM' | 'OrthoGuidelines';
export type PaperKind = 'landmark-trial' | 'systematic-review' | 'consensus';

export interface LiteratureItem {
  id: string;
  kind: 'guideline' | PaperKind | 'portal';
  title: string;
  shortTitle?: string;
  organization: string;
  org?: GuidelineOrg;
  year?: number;
  topic: string;
  joint: Joint;
  summary?: string;
  keyMessage?: string;
  design?: string;
  doi?: string;
  url: string;
  lastVerified: string;
  /** what was checked: 'metadata+findings' | 'metadata' | 'link' */
  verification: 'metadata+findings' | 'metadata' | 'link';
  outdated?: boolean;
  relatedTopicIds?: string[];
  tags: string[];
}

export type LibraryKind = 'tests' | 'anatomy' | 'implants' | 'portals';

export interface LibraryEntry {
  id: string;
  kind: LibraryKind;
  title: string;
  joint: Joint;
  summary: string;
  blocks: Block[];
  relatedTopicIds?: string[];
  tags: string[];
  status: ContentStatus;
  references?: Reference[];
}

export interface AtlasItem {
  id: string;
  title: string;
  src: string;
  caption: string;
  joint: Joint;
  kind: 'illustrative';
  topicIds: string[];
}
