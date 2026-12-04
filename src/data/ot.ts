/** Operations that get an OT card, grouped the way a surgeon thinks about the list. */
export const OT_GROUPS: { title: string; ids: string[] }[] = [
  { title: 'Hip arthroplasty', ids: ['primary-tha', 'revision-tha', 'periprosthetic-fractures-hip', 'pji'] },
  { title: 'Knee arthroplasty', ids: ['primary-tka', 'uka', 'patellofemoral-arthroplasty', 'revision-tka', 'stiff-tka', 'periprosthetic-fractures-knee'] },
  { title: 'Knee arthroscopy', ids: ['knee-arthroscopy-portals', 'partial-meniscectomy', 'meniscus-repair', 'meniscal-root-repair', 'meniscal-transplantation', 'acl-reconstruction', 'pcl-reconstruction', 'multiligament-knee', 'patellar-instability', 'cartilage-restoration'] },
  { title: 'Shoulder arthroscopy', ids: ['diagnostic-shoulder-arthroscopy', 'bankart-repair', 'shoulder-instability', 'rotator-cuff-repair', 'slap-repair', 'biceps-tenodesis', 'subacromial-decompression'] }
];


export const OT_IDS = new Set(OT_GROUPS.flatMap((g) => g.ids));
