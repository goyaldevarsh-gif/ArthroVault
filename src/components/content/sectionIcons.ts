import { AlertTriangle, Bone, BookOpen, Cog, Info, Layers, PersonStanding, ScanLine, Signpost, Slice, Stethoscope, type LucideIcon } from 'lucide-react';
import type { SectionKind } from '../../types/content';

export const SECTION_ICON: Record<SectionKind, LucideIcon> = {
  overview: Info,
  anatomy: Bone,
  clinical: Stethoscope,
  investigations: ScanLine,
  classification: Layers,
  management: Signpost,
  technique: Slice,
  implants: Cog,
  complications: AlertTriangle,
  rehabilitation: PersonStanding,
  evidence: BookOpen
};
