"""Baut die Layoutprobe (Cover + 7 Doppelseiten) als HTML. PDF: node render.js"""
from seiten import CSS,A1,A2,F,W,P
fragen=["Auf Deinem wichtigsten Kanal ist in den letzten 14 Tagen etwas erschienen.",
"Wer Dein Profil zum ersten Mal öffnet, versteht in fünf Sekunden, was Du anbietest und wo.",
"Im Profil gibt es einen Link, der direkt zur Anfrage oder Bewerbung führt.",
"In den letzten neun Beiträgen sind Menschen aus Deinem Betrieb zu sehen.",
"Nachrichten und Kommentare werden innerhalb eines Werktags beantwortet.",
"Du weißt, welcher Beitrag zuletzt eine Anfrage gebracht hat.",
"Mindestens jeder dritte Beitrag ist ein Video.",
"Die Themen für die nächsten vier Wochen stehen fest.",
"Es wird auch dann gepostet, wenn die zuständige Person im Urlaub ist.",
"Ein guter Bewerber würde nach einem Blick auf Dein Profil anrufen."]
q=lambda a,b:"".join(f'<li><b>{i+1}</b><p>{fragen[i]}</p><span><i>2</i><i>1</i><i>0</i></span></li>' for i in range(a,b))
kan=[("Instagram","Man sieht, was Du machst: Essen, Räume, Handwerk, Menschen. Auch stark, wenn Du Personal in der Region suchst.","niemand im Betrieb vor die Kamera will und es auch nichts zu zeigen gibt.",3),
("LinkedIn","Du verkaufst an Unternehmen oder suchst Fachkräfte mit Schreibtisch. Hier zieht die Person mehr als das Firmenprofil.","die Chefetage keine Lust hat, unter eigenem Namen zu schreiben.",2),
("TikTok","Du willst Menschen erreichen, die Dich noch nicht kennen, und jemand im Team hat Spaß an Video.","Du nur Deine Werbespots hochladen willst. Das merkt man dort nach zwei Sekunden.",4),
("Facebook","Deine Kunden sind eher über 40 und wohnen in der Nähe. Dazu ist es eine Basis für bezahlte Anzeigen.","Du allein mit unbezahlten Beiträgen wachsen möchtest.",1),
("YouTube","Dein Angebot braucht Erklärung. Ein gutes Video wird über die Suche auch lange nach dem Upload gefunden.","Du schnelle Ergebnisse brauchst oder nach drei Videos aufhörst.",5)]
rows="".join(f'<div class="k"><h3>{n}</h3><p>{j}</p><p class="nein">{x}</p><div class="d">{"".join("<i class=on></i>" if z<d else "<i></i>" for z in range(5))}</div></div>' for n,j,x,d in kan)
foot=lambda l,r,t:f'<div class="f l"><b>{l}</b>{t}</div><div class="f r">Läuft bei Dir?<b>{r}</b></div>'
html=f'''<!doctype html><html lang="de"><meta charset="utf-8"><title>Läuft bei Dir? Layoutprobe</title><style>
@font-face{{font-family:Bri;src:url(assets/bricolage.woff2);font-weight:200 800;font-stretch:75% 100%}}
@font-face{{font-family:Man;src:url(assets/manrope.woff2);font-weight:200 800}}
@page{{margin:0}}@page c{{size:210mm 297mm}}@page s{{size:420mm 297mm}}
*{{box-sizing:border-box;margin:0;padding:0}}:root{{--b:#3800FF;--l:#E6E0FF;--k:#0E0D10}}
body{{font:500 9.6pt/1.5 Man;color:var(--k);-webkit-print-color-adjust:exact}}
h1,h2,h3{{font-family:Bri;font-weight:800;font-stretch:75%;line-height:.88;letter-spacing:-.008em}}
.c{{page:c;width:210mm;height:297mm;position:relative;overflow:hidden;background:var(--b);color:#fff;break-after:page}}
.s{{page:s;width:420mm;height:297mm;position:relative;overflow:hidden;background:#fff;break-after:page}}.s:last-child{{break-after:auto}}
.c .foto{{position:absolute;left:0;bottom:-20mm;width:210mm;height:210mm}}
.c .logo{{position:absolute;left:14mm;top:13mm;width:46mm}}.c .nr{{position:absolute;right:14mm;top:13.5mm;font-weight:700}}
.c h1{{position:absolute;left:12mm;top:28mm;font-size:192pt;line-height:.8}}
.c .sub{{position:absolute;right:14mm;top:36mm;width:56mm;font:700 14.5pt/1.25 Man}}
.c .t{{position:absolute;right:0;bottom:0;width:78mm;background:var(--b);padding:9mm 14mm 15mm 9mm;font-weight:600;font-size:10pt;line-height:1.35}}
.c .t p{{display:flex;gap:4mm;margin-top:3.5mm}}.c .t p:first-child{{margin:0}}.c .t b{{font:800 17pt/1 Bri;width:9mm;flex:none}}
.p{{position:absolute;top:0;width:210mm;height:297mm;padding:18mm 16mm}}.p.r{{left:210mm}}
.f{{position:absolute;bottom:10mm;font-size:8pt;font-weight:600;display:flex;gap:4mm}}.f.l{{left:16mm}}.f.r{{right:16mm}}
.blau{{background:var(--b);color:#fff}}
.test h2{{font-size:112pt}}.lead{{font-size:13pt;line-height:1.45;font-weight:600}}
ol{{list-style:none}}li{{display:grid;grid-template-columns:13mm 1fr auto;align-items:center;border-top:.35mm solid;padding:4.6mm 0;min-height:24.5mm}}
li>b{{font:800 24pt/1 Bri;font-stretch:75%}}li p{{font-size:11pt;line-height:1.38;font-weight:600;padding-right:6mm}}
li span{{display:flex;gap:2.2mm}}li i{{font:700 9.5pt/7.6mm Man;width:8mm;height:8mm;border:.35mm solid;border-radius:50%;text-align:center}}
.erg{{display:grid;grid-template-columns:repeat(3,1fr);gap:7mm;border-top:1mm solid var(--b);padding-top:6mm}}
.erg h3{{font-size:38pt;color:var(--b)}}.erg h4{{font-size:11pt;margin:3mm 0 1.5mm}}
.kan h2{{font-size:90pt}}.hd,.k{{display:grid;grid-template-columns:78mm 112mm 112mm 1fr;column-gap:14mm}}
.hd{{font-weight:800;color:var(--b);font-size:11pt;padding-bottom:3mm}}
.k{{border-top:.35mm solid var(--k);padding:4mm 0;align-items:start;height:24mm}}.k h3{{font-size:40pt}}.k p{{font-size:11pt;line-height:1.42}}.d{{display:flex;gap:1.6mm;padding-top:1.5mm}}.d i{{width:4.4mm;height:4.4mm;border-radius:50%;border:.35mm solid var(--b)}}.d .on{{background:var(--b)}}
.box{{position:absolute;bottom:20mm;height:42mm;border-radius:4mm;padding:7mm 9mm}}
{CSS}</style><body>
<section class="c"><img class="foto" src="assets/erkan.jpg"><img class="logo" src="assets/logo-weiss.png"><div class="nr">Ausgabe 01 / 2027</div>
<h1>Läuft<br>bei Dir?</h1><div class="sub">Social Media für Unternehmen, die Besseres zu tun haben.</div>
<div class="t"><p><b>8</b>Der Selbsttest: zehn Aussagen, ein ehrliches Ergebnis</p><p><b>12</b>Acht Formate und wie Du Deine eigenen Themen findest</p><p><b>16</b>Was eine Anfrage kosten darf</p></div></section>

{A1}{A2}<section class="s test"><div class="p blau"><h2>Hand<br>aufs<br>Handy.</h2>
<p class="lead" style="width:128mm;margin:9mm 0 10mm">Öffne Dein Firmenprofil und geh die zehn Aussagen durch. Stimmt: 2 Punkte. Stimmt halb: 1 Punkt. Stimmt nicht: 0. Dauert drei Minuten, ein Kugelschreiber reicht.</p>
<ol>{q(0,4)}</ol></div>
<div class="p r"><ol>{q(4,10)}</ol>
<div style="display:flex;justify-content:space-between;align-items:center;margin:4mm 0 8mm;background:var(--l);border-radius:4mm;padding:4mm 7mm"><p class="lead">Deine Punkte</p><div style="width:34mm;height:13mm;background:#fff;border-radius:2mm"></div></div>
<div class="erg"><div><h3>0 bis 7</h3><h4>Licht an, keiner da</h4><p>Interessenten finden Dich und sehen einen verlassenen Kanal. Fang mit Aussage 2 und 3 an, das ist an einem Nachmittag erledigt.</p></div>
<div><h3>8 bis 14</h3><h4>Läuft, wenn Zeit ist</h4><p>Die Basis stimmt, aber sie hängt an einer Person und deren Kalender. Dir hilft ein fester Drehtag im Monat am meisten.</p></div>
<div><h3>15 bis 20</h3><h4>Läuft bei Dir</h4><p>Respekt. Jetzt lohnt sich der nächste Schritt: Nimm Deine besten Videos und schalte sie als Anzeige.</p></div></div></div>
{foot(8,9,"Selbsttest").replace('class="f l"','class="f l" style="color:#fff"')}</section>

<section class="s kan"><div style="padding:18mm 16mm 0"><div style="display:grid;grid-template-columns:1fr 178mm;align-items:end;margin-bottom:9mm"><h2>Fünf Kanäle.<br><span style="color:var(--b)">Du brauchst zwei.</span></h2>
<p class="lead" style="padding-left:16mm">Fünf halb gepflegte Profile machen mehr Arbeit als zwei gute und bringen weniger. Such Dir einen Hauptkanal und einen zweiten, auf dem dieselben Inhalte mitlaufen. Den Rest darfst Du ohne schlechtes Gewissen lassen.</p></div>
<div class="hd"><span></span><span>Das spricht dafür</span><span>Lass es, wenn …</span><span>Aufwand (unsere Einschätzung)</span></div>{rows}</div>
<div class="box blau" style="left:16mm;width:178mm"><h3 style="font-size:30pt;margin-bottom:3.5mm">Und Google?</h3><p style="font-size:11pt">Dein Google Unternehmensprofil kostet nichts und wird gern vergessen. Prüf heute Öffnungszeiten und Fotos und beantworte die letzten fünf Bewertungen.</p></div>
<div class="box" style="left:226mm;width:178mm;background:var(--l)"><h3 style="font-size:30pt;margin-bottom:3.5mm">Unsere Faustregel</h3><p style="font-size:11pt">Einmal drehen, zweimal nutzen. Ein Hochkantvideo für Instagram funktioniert meist auch auf TikTok, Facebook oder als YouTube Short. Neu schreiben musst Du oft nur den Text dazu.</p></div>
{foot(10,11,"Kanäle")}</section>{F}{W}{P}</body></html>'''
open("probe.html","w").write(html)
