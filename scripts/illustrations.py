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
    body=f'<g transform="translate(110,14)">{g}</g>'
    T=lambda x,y:(x+110,y+14)
    L=[('Femur',6,40,*T(108,60),'start'),('Femoral component',6,134,*T(60,166),'start'),('Fibula',6,300,*T(52,290),'start'),
       ('Polyethylene insert',434,196,*T(196,196),'end'),('Tibial tray',434,232,*T(200,207),'end'),('Stem / keel',434,274,*T(130,238),'end'),('Tibia',434,330,*T(150,300),'end')]
    for t,x,y,tx,ty,a in L: body+=label(x,y,t,tx,ty,a)
    body+=note(200,12,'LATERAL',size=9)+note(340,12,'MEDIAL',size=9)+note(220,372,'Right knee, AP view (schematic); designs vary')
    return svg(440,380,body,'Schematic of a total knee arthroplasty: femoral component, polyethylene insert, tibial tray and stem')

def knee_portals():
    g=bone('M72 0 L190 0 L192 70 C200 96 232 108 234 138 C236 160 222 170 204 170 C190 170 180 164 174 150 C168 142 154 142 148 150 C142 164 132 170 118 170 C100 170 86 160 88 138 C90 108 70 96 72 70 Z'.replace('M72','M60').replace('L190 0','L178 0'),0)
    # simple anterior knee: femur, patella, tendon, tibia, fibula
    g=''
    g+=bone('M62 0 L180 0 L182 74 C190 100 214 112 216 142 C218 164 204 174 186 174 L72 174 C54 174 40 164 42 142 C44 112 60 100 62 74 Z')
    g+=bone('M52 196 L206 196 C210 196 214 200 214 206 C214 228 200 244 184 252 C172 260 168 280 168 340 L96 340 C96 280 90 260 76 252 C60 244 46 228 46 206 C46 200 48 196 52 196 Z')
    g+=bone('M22 238 C22 226 36 220 46 226 C54 232 54 246 48 254 L44 340 L30 340 L30 256 C24 252 22 246 22 238 Z')
    g+=f'<path d="M110 178 L152 178 L148 262 L114 262 Z" fill="#EFE3CF" stroke="{INK}" stroke-width="1.6"/>'
    g+=f'<path d="M92 106 C92 88 112 82 131 82 C150 82 170 88 170 106 L170 168 C170 184 154 192 131 192 C108 192 92 184 92 168 Z" fill="#FFF8EA" stroke="{INK}" stroke-width="2"/>'
    g+=f'<ellipse cx="131" cy="266" rx="14" ry="7" fill="#E7DAC4" stroke="{INK}" stroke-width="1.2"/>'
    g+=f'<path d="M46 196 L216 196" stroke="#14B8A6" stroke-width="1.4" stroke-dasharray="4 3"/>'
    pts=[(1,'High anterolateral',108,194),(2,'Anteromedial',156,204),(3,'Low anterolateral (accessory)',108,208),(4,'Low anteromedial (accessory)',152,214),(5,'Transpatellar tendon',131,202),(6,'Superomedial',170,60),(7,'Superolateral',92,60),(8,'Patellofemoral axillary',82,128)]
    for n,_,x,y in pts:
        g+=f'<circle cx="{x}" cy="{y}" r="8" fill="#14B8A6" stroke="#FFFFFF" stroke-width="1.5"/><text x="{x}" y="{y+4}" font-family="Inter,system-ui,sans-serif" font-size="11" font-weight="700" fill="#FFFFFF" text-anchor="middle">{n}</text>'
    body=f'<g transform="translate(40,24)">{g}</g>'
    body+=note(150,16,'LATERAL',size=9)+note(280,16,'MEDIAL',size=9)
    body+=note(180,382,'Right knee, anterior view (schematic)')
    return svg(360,392,body,'Schematic of the anterior right knee with the common arthroscopy portals numbered 1 to 8')

def meniscus_tears():
    def P(cx,cy,r,a): a=math.radians(a); return (cx+r*math.cos(a), cy+r*math.sin(a))
    def arc(cx,cy,r,a1,a2,col,w,extra=''):
        p1=P(cx,cy,r,a1);p2=P(cx,cy,r,a2);large=1 if (a2-a1)%360>180 else 0
        return f'<path d="M{p1[0]:.1f} {p1[1]:.1f} A{r} {r} 0 {large} 1 {p2[0]:.1f} {p2[1]:.1f}" fill="none" stroke="{col}" stroke-width="{w}" {extra}/>'
    TEAR='#D9534F'
    def base(cx,cy): return arc(cx,cy,45,35,325,'#CFE9E5',18)+arc(cx,cy,54,35,325,INK,1.2)+arc(cx,cy,36,35,325,INK,1.2)
    cells=[]
    # 1 vertical longitudinal
    cells.append(('Vertical longitudinal',base(0,0)+arc(0,0,45,120,235,TEAR,2.4)))
    # 2 bucket handle: inner fragment displaced towards notch
    cells.append(('Bucket handle',arc(0,0,50,35,325,'#CFE9E5',9)+arc(0,0,54,35,325,INK,1.2)+arc(0,0,45.5,60,300,TEAR,2)+f'<g transform="translate(16,-2)">{arc(0,0,40,75,285,"#E7F6F3",9)}{arc(0,0,36,75,285,INK,1.2)}</g>'))
    # 3 radial
    a=P(0,0,36,270);b=P(0,0,54,270)
    cells.append(('Radial',base(0,0)+f'<path d="M{a[0]:.1f} {a[1]:.1f} L{b[0]:.1f} {b[1]:.1f}" stroke="{TEAR}" stroke-width="2.4"/>'))
    # 4 flap
    f1=P(0,0,36,140);f2=P(0,0,45,160);f3=P(0,0,36,175)
    cells.append(('Flap',base(0,0)+f'<path d="M{f1[0]:.1f} {f1[1]:.1f} L{f2[0]:.1f} {f2[1]:.1f} L{f3[0]:.1f} {f3[1]:.1f}" fill="#F6C7C5" stroke="{TEAR}" stroke-width="2"/>'))
    # 5 horizontal cleavage (coronal cross-section)
    cells.append(('Horizontal cleavage (section)',f'<path d="M-40 -14 L40 -2 L40 4 L-40 20 Z" fill="#CFE9E5" stroke="{INK}" stroke-width="1.2"/><path d="M-34 3 L40 1" stroke="{TEAR}" stroke-width="2.4"/>'))
    # 6 complex
    c1=P(0,0,36,130);c2=P(0,0,54,130);c3=P(0,0,45,200);c4=P(0,0,45,255)
    cells.append(('Complex',base(0,0)+arc(0,0,45,175,255,TEAR,2.2)+f'<path d="M{c1[0]:.1f} {c1[1]:.1f} L{c2[0]:.1f} {c2[1]:.1f}" stroke="{TEAR}" stroke-width="2.2"/>'+f'<path d="M{c3[0]:.1f} {c3[1]:.1f} L{c4[0]+10:.1f} {c4[1]-12:.1f}" stroke="{TEAR}" stroke-width="2.2"/>'))
    body=''
    for i,(t,g) in enumerate(cells):
        cx=70+(i%3)*130; cy=70+(i//3)*150
        body+=f'<g transform="translate({cx},{cy})">{g}</g><text x="{cx}" y="{cy+76}" font-family="Inter,system-ui,sans-serif" font-size="11.5" font-weight="600" fill="{LBL}" text-anchor="middle">{t}</text>'
    body+=note(200,326,'Meniscus from above (schematic); red = tear',size=10)
    return svg(400,336,body,'Schematic of common meniscal tear patterns: vertical longitudinal, bucket handle, radial, flap, horizontal cleavage and complex')

def glenoid_track():
    f='font-family="Inter,system-ui,sans-serif"'
    x0=70; gt=170
    body=f'<text x="{x0}" y="26" {f} font-size="11" font-weight="600" fill="{LEAD}">Rotator cuff footprint</text><text x="{x0+gt+60}" y="26" {f} font-size="11" font-weight="600" fill="{LEAD}">medial →</text>'
    body+=f'<path d="M{x0} 32 L{x0} 250" stroke="{LEAD}" stroke-width="1.4"/>'
    def bar(y,segs,label,sub=None):
        out=f'<text x="{x0}" y="{y-8}" {f} font-size="12" font-weight="700" fill="{LBL}" stroke="#FFFFFF" stroke-width="4" paint-order="stroke">{label}</text>'
        x=x0
        for w,col,t in segs:
            out+=f'<rect x="{x}" y="{y}" width="{w}" height="24" fill="{col}" stroke="{INK}" stroke-width="1.2"/>'
            if t: out+=f'<text x="{x+w/2}" y="{y+16}" {f} font-size="11" font-weight="700" fill="#FFFFFF" text-anchor="middle">{t}</text>'
            x+=w
        return out
    body+=bar(62,[(gt,'#14B8A6','GT = 0.83 × D − d')],'Glenoid track (GT)')
    body+=bar(130,[(35,'#94A3B8','BB'),(80,'#D9534F','HS')],'Hill–Sachs interval (HSI) = HS + BB: ON-TRACK')
    body+=bar(198,[(30,'#94A3B8','BB'),(165,'#D9534F','HS')],'HSI = HS + BB: OFF-TRACK (engaging)')
    body+=f'<path d="M{x0+gt} 44 L{x0+gt} 240" stroke="#0B3D4A" stroke-width="1.4" stroke-dasharray="5 4"/>'
    body+=f'<text x="{x0+gt+4}" y="236" {f} font-size="11" font-weight="600" fill="#0B3D4A">edge of glenoid track</text>'
    return svg(420,262,body,'Schematic of the glenoid track concept: Hill-Sachs interval shorter than the glenoid track is on-track, longer is off-track')

def vancouver():
    f='font-family="Inter,system-ui,sans-serif"'
    g=bone('M98 150 C92 138 80 134 70 140 C60 150 62 176 70 196 C78 226 82 262 86 410 L136 410 C134 330 134 254 136 234 C142 228 148 220 142 212 C134 206 130 198 128 188 Z')
    g+='<rect x="52" y="130" width="110" height="95" fill="#14B8A6" opacity=".18"/><rect x="52" y="225" width="110" height="110" fill="#E5A34C" opacity=".22"/><rect x="52" y="335" width="110" height="80" fill="#D9534F" opacity=".16"/>'
    g+=f'<path d="M104 150 L140 116 L150 126 L124 176 Z" fill="url(#metal)" stroke="{INK}" stroke-width="1.6"/>'
    g+=f'<path d="M98 152 L126 180 C120 214 116 260 114 300 L111 332 C110 338 103 338 102 332 L92 216 C90 192 90 170 98 152 Z" fill="url(#metal)" stroke="{INK}" stroke-width="1.6"/>'
    g+=f'<circle cx="152" cy="108" r="23" fill="url(#ball)" stroke="{INK}" stroke-width="1.6"/>'
    body=f'<g transform="translate(20,10)">{g}</g>'
    def tag(y,t,sub,col):
        return (f'<rect x="212" y="{y}" width="8" height="46" rx="2" fill="{col}"/>'
                f'<text x="228" y="{y+16}" {f} font-size="13" font-weight="700" fill="{LBL}">{t}</text>'
                f'<text x="228" y="{y+34}" {f} font-size="11" fill="{LEAD}">{sub}</text>')
    body+=tag(150,'Type A','Trochanteric (AG greater, AL lesser)','#14B8A6')
    body+=tag(252,'Type B','Around or just below the stem tip','#E5A34C')
    body+=f'<text x="228" y="304" {f} font-size="11" fill="{LEAD}">B1 stable · B2 loose · B3 loose + poor bone</text>'
    body+=tag(352,'Type C','Well below the stem','#D9534F')
    body+=note(150,444,'Right femur after THA (schematic)',size=10)
    return svg(440,452,body,'Schematic of the Vancouver classification of periprosthetic femoral fractures after hip replacement: types A, B and C relative to the stem')


# ---------- femoral referencing (lateral view of the distal femur, anterior on the left) ----------
def _sag(tech,e,anchor=True):
    """Distal femur, cuts and femoral component in the lateral view. tech 'PR' or 'AR'; e = implant size minus bone AP size in mm."""
    k=6; x0=190; D=50; xP=x0+D*k; yd=250; ti=48
    xa = x0-e*k if tech=='PR' else x0
    xp = xP if tech=='PR' else xP+e*k
    xc = xp-ti
    pts=lambda L:' '.join(f'{x:.1f},{y:.1f}' for x,y in L)
    s='<path d="M190,16 L190,120 Q138,150 138,200 L138,262 Q138,312 190,312 L430,312 Q490,312 490,262 L490,200 Q490,176 430,168 L418,150 L418,16 Z" fill="#FAF6EC" stroke="#B9A57A" stroke-width="2" stroke-dasharray="6 5"/>'
    s+=f'<polygon points="{pts([(x0,16),(418,16),(418,150),(xc,172),(xc,yd),(xa,yd),(xa,120),(x0,120)])}" fill="url(#bone)" stroke="{INK}" stroke-width="2.5"/>'
    s+=f'<line x1="{x0-ti}" y1="96" x2="{x0-ti}" y2="320" stroke="{LEAD}" stroke-width="1.5" stroke-dasharray="3 5"/>'
    s+=f'<line x1="{xP}" y1="160" x2="{xP}" y2="320" stroke="{LEAD}" stroke-width="1.5" stroke-dasharray="3 5"/>'
    s+=f'<polygon points="{pts([(xa-ti,112),(xa,112),(xa,yd),(xc,yd),(xc,172),(xp,172),(xp,yd+ti),(xa-ti,yd+ti)])}" fill="url(#metal)" stroke="{INK}" stroke-width="2.5"/>'
    if tech=='PR':
        if anchor: s+=f'<rect x="{xP-5}" y="190" width="10" height="72" rx="3" fill="#14B8A6"/>'
        if e<-0.25: s+=f'<rect x="{x0}" y="108" width="{xa-x0:.1f}" height="44" fill="#D9534F" opacity=".9"/>'
        if e>0.25: s+=f'<rect x="{xa-ti:.1f}" y="112" width="{x0-xa:.1f}" height="{yd+ti-112}" fill="#E5A34C" opacity=".85"/>'
    else:
        if anchor: s+=f'<rect x="{x0-5}" y="30" width="10" height="84" rx="3" fill="#14B8A6"/>'
        if e>0.25: s+=f'<rect x="{xP}" y="172" width="{xp-xP:.1f}" height="126" fill="#E5A34C" opacity=".85"/>'
        if e<-0.25: s+=f'<rect x="{xp:.1f}" y="172" width="{xP-xp:.1f}" height="126" fill="#D9534F" opacity=".85"/>'
    return s,x0,xP,xc

def femoral_cuts():
    g,x0,xP,xc=_sag('PR',0)
    t=lambda x,y,txt,a='start',c=LBL,sz=16,w=700: ('' if PLAIN else f'<text x="{x}" y="{y}" font-family="Inter,system-ui,sans-serif" font-size="{sz}" font-weight="{w}" fill="{c}" stroke="#FFFFFF" stroke-width="5" paint-order="stroke" text-anchor="{a}">{txt}</text>')
    if not PLAIN:
        g+=t(12,30,'ANTERIOR','start',LEAD,13,600)+t(628,30,'POSTERIOR','end',LEAD,13,600)
        g+=t(200,52,'Anterior cortex line')
        g+=f'<line x1="12" y1="176" x2="{x0}" y2="176" stroke="{INK}" stroke-width="1.5"/><circle cx="{x0}" cy="176" r="3.5" fill="{INK}"/>'+t(12,166,'Anterior cut')
        g+=t(268,238,'Distal cut')
        g+=f'<line x1="628" y1="206" x2="{xc}" y2="206" stroke="{INK}" stroke-width="1.5"/><circle cx="{xc}" cy="206" r="3.5" fill="{INK}"/>'+t(628,196,'Posterior cut','end')
        g+=t(xP+14,266,'Native posterior','start',LEAD,14,600)+t(xP+14,284,'condyle surface','start',LEAD,14,600)
        g+=f'<path d="M{x0} 340 L{xP} 340 M{x0} 334 L{x0} 346 M{xP} 334 L{xP} 346" stroke="{INK}" stroke-width="2" fill="none"/>'
        g+=t((x0+xP)//2,330,'D = AP size read by the sizer','middle')
    body=f'<g transform="scale(.85)">{g}</g>'
    return svg(560,310,body,'Schematic lateral view of the distal femur with a femoral component, showing the anterior, distal and posterior cuts and the anteroposterior dimension read by the sizer')

def femoral_referencing():
    f='font-family="Inter,system-ui,sans-serif"'
    panels=[('PR',3,'Posterior referencing, larger size','Anterior flange proud: patellofemoral overstuffing','Flexion gap and posterior offset unchanged'),
            ('PR',-3,'Posterior referencing, smaller size','Anterior cut below the cortex: notch','Flexion gap and posterior offset unchanged'),
            ('AR',3,'Anterior referencing, larger size','Posterior condyle further back: flexion gap tighter','Posterior condylar offset increased'),
            ('AR',-3,'Anterior referencing, smaller size','Posterior condyle further forward: flexion gap looser','Posterior condylar offset reduced')]
    body=''
    for i,(tech,e,title,l1,l2) in enumerate(panels):
        px=10+(i%2)*335; py=12+(i//2)*254
        g,_,_,_=_sag(tech,e)
        body+=f'<rect x="{px}" y="{py}" width="325" height="242" rx="10" fill="#FFFFFF" stroke="#E2E8F0"/>'
        body+=f'<g transform="translate({px+2},{py+26}) scale(.5)">{g}</g>'
        if not PLAIN:
            body+=f'<text x="{px+10}" y="{py+20}" {f} font-size="13" font-weight="700" fill="{LBL}">{title}</text>'
            body+=f'<text x="{px+10}" y="{py+26+175+20}" {f} font-size="11.5" font-weight="600" fill="{LBL}">{l1}</text>'
            body+=f'<text x="{px+10}" y="{py+26+175+37}" {f} font-size="11" fill="{LEAD}">{l2}</text>'
    body+=note(340,520,'Size error 3 mm. Teal bar = surface the guide is anchored on (fixed). Lateral view, anterior on the left (schematic)',size=10)
    return svg(680,530,body,'Schematic comparing posterior and anterior referencing in total knee arthroplasty when the femoral component is one size larger or smaller than the bone: anterior notch or patellofemoral overstuffing with posterior referencing, tighter or looser flexion gap with anterior referencing')

JOBS=[('knee-anatomy',knee_anatomy,'130 8 186 350'),('tka',tka,'240 8 186 350'),('knee-portals',knee_portals,'0 0 360 392'),('vancouver',vancouver,'0 0 440 452'),('glenoid-track',glenoid_track,'0 0 420 262'),('meniscus-tears',meniscus_tears,'0 0 400 336'),('acl',acl,'130 8 186 350'),('tha',tha,'100 10 225 350'),('shoulder-arthroscopy',shoulder_scope,'52 10 275 350'),('femoral-cuts',femoral_cuts,'0 0 560 310'),('femoral-referencing',femoral_referencing,'0 0 680 530')]
for name,fn,vb in JOBS:
    PLAIN=False; open(os.path.join(OUT,name+'.svg'),'w').write(fn())
    PLAIN=True; CROP['vb']=vb; open(os.path.join(OUT,name+'-thumb.svg'),'w').write(fn())
