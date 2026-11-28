# Generates the schematic anatomy/implant diagrams in public/illustrations.
# Usage: python3 scripts/illustrations.py public/illustrations
import math,os,sys
OUT=sys.argv[1]
INK='#173B4A'; LBL='#172B3A'; LEAD='#64748B'
DEFS='''<defs>
<linearGradient id="bone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F7F1E6"/><stop offset="1" stop-color="#E7DAC4"/></linearGradient>
<linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F8FAFC"/><stop offset=".55" stop-color="#CBD5E1"/><stop offset="1" stop-color="#8A9AAE"/></linearGradient>
<radialGradient id="ball" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#CBD5E1"/><stop offset="1" stop-color="#7C8DA3"/></radialGradient>
</defs>'''
PLAIN=False
CROP={}
def svg(w,h,body,title):
    vb=CROP.get('vb') if PLAIN else f'0 0 {w} {h}'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="{title}"><title>{title}</title>{DEFS}<g stroke-linejoin="round" stroke-linecap="round">{body}</g></svg>\n'
def bone(d,sw=2): return f'<path d="{d}" fill="url(#bone)" stroke="{INK}" stroke-width="{sw}"/>'
def label(x,y,text,tx,ty,anchor='start'):
    if PLAIN: return ''
    w=len(text)*7.4
    lx = x+w+3 if anchor=='start' else x-w-3
    return (f'<path d="M{tx} {ty} L{lx:.0f} {y-4}" stroke="{LEAD}" stroke-width="1" fill="none"/>'
            f'<circle cx="{tx}" cy="{ty}" r="2" fill="{LEAD}"/>'
            f'<text x="{x}" y="{y}" font-family="Inter,system-ui,sans-serif" font-size="12.5" font-weight="600" fill="{LBL}" stroke="#FFFFFF" stroke-width="3" paint-order="stroke" text-anchor="{anchor}">{text}</text>')
def note(x,y,t,anchor='middle',size=10):
    if PLAIN: return ''
    return f'<text x="{x}" y="{y}" font-family="Inter,system-ui,sans-serif" font-size="{size}" fill="{LEAD}" text-anchor="{anchor}">{t}</text>'

# ---------- knee base (right knee, anterior view, patella removed; lateral = viewer's left) ----------
FEMUR='M105 0 L155 0 L156 78 C160 104 200 114 202 150 C204 172 192 182 172 182 C156 182 146 172 142 152 L142 144 C138 136 122 136 118 144 L118 152 C114 172 104 182 88 182 C68 182 56 172 58 150 C60 114 100 104 104 78 Z'
TIBIA='M56 205 C56 199 60 196 66 196 L116 196 L123 186 L129 194 L135 186 L142 196 L194 196 C200 196 204 199 204 205 C204 222 190 236 170 246 C158 254 154 272 154 340 L106 340 C106 300 104 272 94 254 C82 242 58 228 56 205 Z'
FIB='M38 240 C38 228 52 222 62 228 C70 234 70 248 64 256 L60 340 L46 340 L46 258 C40 254 38 248 38 240 Z'
MENL='M57 170 C62 182 76 188 98 193 L98 194 C80 196 66 197 57 197 Z'
MENM='M203 170 C198 182 184 188 162 193 L162 194 C180 196 194 197 203 197 Z'
def knee_base():
    return bone(FIB)+bone(TIBIA)+bone(FEMUR)+f'<path d="{MENL}" fill="#E6F7F5" stroke="#14B8A6" stroke-width="1.6"/><path d="{MENM}" fill="#E6F7F5" stroke="#14B8A6" stroke-width="1.6"/>'

def knee_anatomy():
    g=knee_base()
    g+=f'<path d="M200 138 C206 170 200 200 192 228 L172 264" stroke="#0B3D4A" stroke-opacity=".55" stroke-width="7" fill="none"/>'  # MCL
    g+=f'<path d="M60 138 C54 170 50 200 50 230" stroke="#0B3D4A" stroke-opacity=".55" stroke-width="5" fill="none"/>'  # LCL
    g+=f'<path d="M121 150 C124 168 130 182 137 195" stroke="#14B8A6" stroke-width="7" fill="none"/>'  # ACL lat condyle -> anteromedial tibia
    g+=f'<path d="M139 148 C136 166 130 182 124 197" stroke="#0B3D4A" stroke-width="7" fill="none" opacity=".85"/>'  # PCL med condyle -> posterior tibia
    body=f'<g transform="translate(100,14)">{g}</g>'
    T=lambda x,y:(x+100,y+14)
    L=[('Femur',6,40,*T(108,60),'start'),('Lateral meniscus',6,236,*T(62,191),'start'),('LCL',6,150,*T(55,175),'start'),('Fibula',6,300,*T(52,290),'start'),
       ('ACL',394,100,*T(124,160),'end'),('PCL',394,124,*T(137,158),'end'),('MCL',394,170,*T(203,175),'end'),('Medial meniscus',394,236,*T(198,191),'end'),('Tibia',394,300,*T(150,300),'end')]
    for t,x,y,tx,ty,a in L: body+=label(x,y,t,tx,ty,a)
    body+=note(150,12,'LATERAL',size=9)+note(290,12,'MEDIAL',size=9)+note(200,372,'Right knee, anterior view, patella removed (schematic)')
    return svg(400,380,body,'Schematic of the right knee, anterior view, showing femur, tibia, fibula, menisci and the cruciate and collateral ligaments')

def acl():
    g=knee_base()
    # tunnels (drilled) then graft
    g+='<path d="M80 112 L120 150" stroke="#CBD5E1" stroke-width="15" fill="none"/><path d="M127 194 L166 262" stroke="#CBD5E1" stroke-width="15" fill="none"/>'
    g+='<path d="M80 112 L120 150" stroke="#64748B" stroke-width="15" stroke-opacity=".25" fill="none" stroke-dasharray="3 3"/>'
    g+='<path d="M84 116 L120 150 C124 166 126 182 128 196 L164 259" stroke="#14B8A6" stroke-width="8" fill="none"/>'
    g+='<rect x="68" y="102" width="20" height="7" rx="2" transform="rotate(-47 78 105)" fill="url(#metal)" stroke="#173B4A" stroke-width="1.2"/>'  # femoral button
    g+='<path d="M160 252 L172 272" stroke="#94A3B8" stroke-width="9" fill="none"/><path d="M160 252 L172 272" stroke="#173B4A" stroke-width="1" fill="none" stroke-dasharray="2 2"/>'  # tibial screw
    body=f'<g transform="translate(100,14)">{g}</g>'
    T=lambda x,y:(x+100,y+14)
    L=[('Femoral tunnel',6,90,*T(98,130),'start'),('Fixation',6,62,*T(76,108),'start'),('Graft',394,150,*T(124,172),'end'),('Tibial tunnel',394,236,*T(150,232),'end'),('Fixation',394,290,*T(168,268),'end')]
    for t,x,y,tx,ty,a in L: body+=label(x,y,t,tx,ty,a)
    body+=note(150,12,'LATERAL',size=9)+note(290,12,'MEDIAL',size=9)+note(200,372,'Right knee, anterior view (schematic); fixation type varies')
    return svg(400,380,body,'Schematic of ACL reconstruction: graft passing from a femoral tunnel in the lateral femoral condyle to a tibial tunnel')

# ---------- hip (right hip AP; lateral = viewer's left, pelvis medial = right) ----------
PELVIS='M58 24 C110 6 196 6 262 30 L262 156 C250 172 244 194 250 226 C236 246 206 250 190 232 C182 210 184 186 176 170 C160 162 136 154 120 144 C106 124 102 98 112 78 C92 64 72 48 58 24 Z'
OBT='M200 182 C214 176 232 182 236 200 C238 216 222 224 208 216 C198 208 194 192 200 182 Z'
def pelvis(): return bone(PELVIS)+f'<path d="{OBT}" fill="#FFFFFF" stroke="{INK}" stroke-width="1.6"/>'
C=(152,108)
def arcpt(r,deg): a=math.radians(deg); return (C[0]+r*math.cos(a), C[1]+r*math.sin(a))
def ring(r1,r2,a1,a2,fill,sw=1.6):
    p1=arcpt(r2,a1);p2=arcpt(r2,a2);q2=arcpt(r1,a2);q1=arcpt(r1,a1)
    large=1 if (a2-a1)%360>180 else 0
    return f'<path d="M{p1[0]:.1f} {p1[1]:.1f} A{r2} {r2} 0 {large} 1 {p2[0]:.1f} {p2[1]:.1f} L{q2[0]:.1f} {q2[1]:.1f} A{r1} {r1} 0 {large} 0 {q1[0]:.1f} {q1[1]:.1f} Z" fill="{fill}" stroke="{INK}" stroke-width="{sw}"/>'
FEM_PROX_CUT='M98 150 C92 138 80 134 70 140 C60 150 62 176 70 196 C78 226 82 262 86 340 L136 340 C134 290 134 254 136 234 C142 228 148 220 142 212 C134 206 130 198 128 188 Z'
def tha():
    g=pelvis()
    # cup: 40 deg inclination; opening faces inferolateral. Hemisphere spans angles from 220 (sup-lat rim) clockwise to 40 (inf-med rim)
    a1,a2=220,40
    g+=bone(FEM_PROX_CUT)
    g+=f'<path d="M104 150 L140 116 L150 126 L124 176 Z" fill="url(#metal)" stroke="{INK}" stroke-width="1.6"/>'  # neck/trunnion
    g+=f'<path d="M98 152 L126 180 C120 204 116 226 114 248 L110 312 C109 318 102 318 101 312 L92 216 C90 192 90 170 98 152 Z" fill="url(#metal)" stroke="{INK}" stroke-width="1.6"/>'  # stem
    g+=ring(31,40,a1,a2,'url(#metal)')+ring(23,31,a1,a2,'#F1F5F9')
    g+=f'<circle cx="{C[0]}" cy="{C[1]}" r="23" fill="url(#ball)" stroke="{INK}" stroke-width="1.6"/>'
    body=f'<g transform="translate(50,10)">{g}</g>'
    T=lambda x,y:(x+50,y+10)
    L=[('Acetabular shell',394,40,*T(172,76),'end'),('Liner',394,70,*T(177,110),'end'),('Femoral head',6,70,*T(140,104),'start'),('Stem',6,250,*T(108,240),'start'),('Femur',6,320,*T(84,320),'start'),('Pelvis',394,190,*T(232,160),'end')]
    for t,x,y,tx,ty,a in L: body+=label(x,y,t,tx,ty,a)
    body+=note(200,368,'Right hip, AP view (schematic); fixation type varies')
    return svg(400,376,body,'Schematic of a total hip arthroplasty: acetabular shell and liner, femoral head and stem')

FEM_PROX='M70 140 C60 150 62 176 70 196 C78 226 82 262 86 340 L136 340 C134 290 134 254 136 234 C142 228 148 220 142 212 C134 206 130 196 132 180 C134 160 140 140 136 128 L98 142 C92 134 80 132 70 140 Z'
def hip_scope():
    g=pelvis()
    g+=bone('M70 140 C80 132 92 134 98 142 L122.9 97.4 A31 31 0 1 1 136.5 134.8 C132 150 128 166 130 180 C130 196 134 206 142 212 C148 220 142 228 136 234 C134 254 134 290 136 340 L86 340 C82 262 78 226 70 196 C62 176 60 150 70 140 Z')
    g+=ring(31,36,200,50,'#FFFFFF',1.2)  # joint space / cartilage zone outline
    g+='<path d="M117.5 81 L106 70 L112 92 Z" fill="#14B8A6" stroke="#0E8F80" stroke-width="1.2"/>'  # labrum at lateral rim
    g+=f'<path d="M8 40 L118 85" stroke="#64748B" stroke-width="7" fill="none"/><path d="M118 85 L124 88" stroke="#173B4A" stroke-width="4"/>'
    body=f'<g transform="translate(50,10)">{g}</g>'
    T=lambda x,y:(x+50,y+10)
    L=[('Labrum',6,120,*T(108,82),'start'),('Femoral head',394,140,*T(166,118),'end'),('Acetabulum',394,40,*T(180,78),'end'),('Arthroscope',6,26,*T(50,58),'start')]
    for t,x,y,tx,ty,a in L: body+=label(x,y,t,tx,ty,a)
    body+=note(200,368,'Right hip, AP view (schematic); portal and traction set-up vary')
    return svg(400,376,body,'Schematic of hip arthroscopy with the arthroscope entering the central compartment from a lateral portal')

# ---------- shoulder (right shoulder, anterior view; lateral = viewer's left) ----------
SCAP='M174 96 C196 84 232 70 262 58 L266 124 C266 200 256 262 238 306 C222 274 198 226 178 196 C182 180 182 112 174 96 Z'
ACROM='M262 40 C220 38 168 42 122 56 C108 60 104 72 112 78 C142 74 196 68 246 72 Z'
def shoulder_scope():
    g=bone(SCAP)+bone(ACROM)
    # proximal humerus including the head
    g+=bone('M100 128 C104 118 109 116 110.5 120.5 A36 36 0 1 1 129.7 181.5 C134 196 134 222 134 252 L134 340 L102 340 L102 252 C100 214 92 160 100 128 Z')
    g+=f'<path d="M110.5 120.5 C118 140 124 162 129.7 181.5" stroke="{INK}" stroke-width="1" stroke-dasharray="3 3" fill="none" opacity=".5"/>'
    g+=f'<path d="M168 114 C176 126 178 166 170 180" stroke="#E6F7F5" stroke-width="6" fill="none"/>'  # glenoid cartilage
    # supraspinatus over head under acromion
    g+='<path d="M250 92 C200 92 150 100 124 112 C112 118 104 130 102 140" stroke="#D9534F" stroke-opacity=".55" stroke-width="11" fill="none"/>'
    g+=f'<path d="M8 96 L112 96" stroke="#64748B" stroke-width="7" fill="none"/><path d="M112 96 L118 96" stroke="#173B4A" stroke-width="4"/>'
    body=f'<g transform="translate(50,10)">{g}</g>'
    T=lambda x,y:(x+50,y+10)
    L=[('Acromion',6,40,*T(124,62),'start'),('Arthroscope',6,140,*T(60,96),'start'),('Supraspinatus',394,88,*T(212,94),'end'),('Glenoid',394,170,*T(176,150),'end'),('Humeral head',6,200,*T(140,150),'start')]
    for t,x,y,tx,ty,a in L: body+=label(x,y,t,tx,ty,a)
    body+=note(200,368,'Right shoulder, anterior view (schematic); portals vary by procedure')
    return svg(400,376,body,'Schematic of shoulder arthroscopy in the subacromial space, showing acromion, supraspinatus, humeral head and glenoid')

def rsa():
    g=bone(SCAP)+bone(ACROM)
    S=(160,146)  # glenosphere centre, sitting on glenoid face x~176
    g+=f'<rect x="166" y="124" width="10" height="44" rx="2" fill="url(#metal)" stroke="{INK}" stroke-width="1.6"/>'  # baseplate
    g+=f'<path d="M176 140 L198 142 L198 150 L176 152 Z" fill="url(#metal)" stroke="{INK}" stroke-width="1.4"/>'  # central peg
    g+=f'<path d="M166 120 A26 26 0 0 0 166 172 Z" transform="translate(0,0)" fill="url(#ball)" stroke="{INK}" stroke-width="1.6"/>'
    # humerus + stem
    g+=bone('M128 122 C108 130 96 150 96 176 C96 206 102 230 102 256 L102 340 L134 340 L134 258 C136 232 146 210 164 190 Z')
    g+=f'<path d="M122 138 L158 186 C144 204 134 226 128 250 L122 312 C121 318 114 318 113 312 L106 232 C104 200 108 166 122 138 Z" fill="url(#metal)" stroke="{INK}" stroke-width="1.6"/>'
    # humeral cup (poly) concave, around glenosphere centre (166,146) r 26..33, spanning lower-left
    cx,cy=166,146
    def P(r,deg): a=math.radians(deg); return (cx+r*math.cos(a), cy+r*math.sin(a))
    a1,a2=95,215
    p1,p2,q2,q1=P(34,a1),P(34,a2),P(26.5,a2),P(26.5,a1)
    g+=f'<path d="M{p1[0]:.1f} {p1[1]:.1f} A34 34 0 0 1 {p2[0]:.1f} {p2[1]:.1f} L{q2[0]:.1f} {q2[1]:.1f} A26.5 26.5 0 0 0 {q1[0]:.1f} {q1[1]:.1f} Z" fill="#F1F5F9" stroke="{INK}" stroke-width="1.6"/>'
    m1,m2,n2,n1=P(41,a1+8),P(41,a2-6),P(34,a2-6),P(34,a1+8)
    g+=f'<path d="M{m1[0]:.1f} {m1[1]:.1f} A41 41 0 0 1 {m2[0]:.1f} {m2[1]:.1f} L{n2[0]:.1f} {n2[1]:.1f} A34 34 0 0 0 {n1[0]:.1f} {n1[1]:.1f} Z" fill="url(#metal)" stroke="{INK}" stroke-width="1.6"/>'
    body=f'<g transform="translate(50,10)">{g}</g>'
    T=lambda x,y:(x+50,y+10)
    L=[('Glenosphere',394,118,*T(152,134),'end'),('Baseplate',394,150,*T(172,160),'end'),('Polyethylene cup',6,120,*T(132,146),'start'),('Humeral stem',6,250,*T(114,250),'start'),('Acromion',6,40,*T(124,62),'start'),('Scapula',394,250,*T(232,240),'end')]
    for t,x,y,tx,ty,a in L: body+=label(x,y,t,tx,ty,a)
    body+=note(200,368,'Right shoulder, anterior view (schematic); designs vary')
    return svg(400,376,body,'Schematic of a reverse shoulder arthroplasty: glenosphere on a glenoid baseplate articulating with a humeral cup on a stem')

def tka():
    g=bone(FIB)+bone(TIBIA)+bone(FEMUR)
    g+='<path d="M54 150 C52 176 66 188 88 188 C104 188 114 176 118 156 L118 148 C122 140 138 140 142 148 L142 156 C146 176 156 188 172 188 C194 188 208 176 206 150" fill="none" stroke="url(#metal)" stroke-width="10"/>'
    g+=f'<path d="M54 150 C52 176 66 188 88 188 C104 188 114 176 118 156 L118 148 C122 140 138 140 142 148 L142 156 C146 176 156 188 172 188 C194 188 208 176 206 150" fill="none" stroke="{INK}" stroke-width="1.2" opacity=".55"/>'
    g+=f'<rect x="58" y="190" width="144" height="13" rx="3" fill="#F8FAFC" stroke="{INK}" stroke-width="1.6"/>'
    g+=f'<rect x="54" y="203" width="152" height="7" rx="2" fill="url(#metal)" stroke="{INK}" stroke-width="1.6"/>'
    g+=f'<path d="M122 210 L122 256 L138 256 L138 210 Z" fill="url(#metal)" stroke="{INK}" stroke-width="1.6"/>'
    body=f'<g transform="translate(100,14)">{g}</g>'
    T=lambda x,y:(x+100,y+14)
    L=[('Femur',6,40,*T(108,60),'start'),('Femoral component',6,134,*T(60,166),'start'),('Fibula',6,300,*T(52,290),'start'),
       ('Polyethylene insert',394,196,*T(196,196),'end'),('Tibial tray',394,232,*T(200,207),'end'),('Stem / keel',394,274,*T(130,238),'end'),('Tibia',394,330,*T(150,300),'end')]
    for t,x,y,tx,ty,a in L: body+=label(x,y,t,tx,ty,a)
    body+=note(150,12,'LATERAL',size=9)+note(290,12,'MEDIAL',size=9)+note(200,372,'Right knee, AP view (schematic); designs vary')
    return svg(400,380,body,'Schematic of a total knee arthroplasty: femoral component, polyethylene insert, tibial tray and stem')

JOBS=[('knee-anatomy',knee_anatomy,'130 8 186 350'),('tka',tka,'130 8 186 350'),('acl',acl,'130 8 186 350'),('tha',tha,'100 10 225 350'),('shoulder-arthroscopy',shoulder_scope,'52 10 275 350')]
for name,fn,vb in JOBS:
    PLAIN=False; open(os.path.join(OUT,name+'.svg'),'w').write(fn())
    PLAIN=True; CROP['vb']=vb; open(os.path.join(OUT,name+'-thumb.svg'),'w').write(fn())
