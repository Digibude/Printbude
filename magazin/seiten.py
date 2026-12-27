"""Doppelseiten: Aufklärung (4-7), Formate (12/13), Werkstatt (14/15), Performance (16/17)"""
def foot(l,t,cl="",cr=""):
    return f'<div class="f l" style="{cl}"><b>{l}</b>{t}</div><div class="f r" style="{cr}">Läuft bei Dir?<b>{l+1}</b></div>'

CSS='''
.lila{background:#E6E0FF}.w{color:#fff}
.irr{position:absolute;left:16mm;right:16mm;top:88mm;display:grid;grid-template-columns:repeat(3,1fr);column-gap:14mm;row-gap:9mm}
.irr div{border-top:1mm solid var(--b);padding-top:6mm;height:84mm}.irr h3{font-size:33pt;line-height:.95;color:var(--b);min-height:23mm;margin-bottom:4mm}.irr p{font-size:13.5pt;line-height:1.5}
.sig{display:grid;grid-template-columns:44mm 1fr;column-gap:8mm;border-top:.35mm solid;padding:7mm 0;height:52mm}.sig h3{font-size:34pt}.sig p{font-size:13pt;line-height:1.48}
.fmt{position:absolute;left:16mm;right:16mm;top:91mm;display:grid;grid-template-columns:repeat(4,1fr);gap:7mm 7mm}
.fmt div{border-radius:4mm;padding:7mm;height:76mm;position:relative}.fmt h3{font-size:30pt;margin-bottom:4mm}.fmt p{font-size:11.6pt;line-height:1.45}.fmt em{position:absolute;left:7mm;bottom:6mm;font:800 9.5pt Man}
.R{background:var(--b);color:#fff}.V{background:var(--l)}.A{background:var(--k);color:#fff}
.st{border-top:.35mm solid var(--k);padding:5mm 0 0;display:grid;grid-template-columns:15mm 1fr;}.st>b{font:800 34pt/.9 Bri;font-stretch:75%;color:var(--b)}
.st h4,.bsp h4{font-size:12.5pt;line-height:1.3;margin-bottom:1.2mm}.st p{font-size:10.4pt;line-height:1.42}
.ln{border-bottom:.25mm solid #9b97ad;height:10.6mm}
table{width:100%;border-collapse:collapse;font-size:10pt}td,th{border:.25mm solid #9b97ad;height:10mm;text-align:left;padding:0 3mm}th{height:7mm;font-weight:800;color:var(--b)}
.rech{width:100%}.rech div{display:flex;justify-content:space-between;align-items:baseline;border-top:.35mm solid var(--k);padding:3.4mm 0;font-size:11.5pt;font-weight:600}.rech b{font:800 23pt/1 Bri;font-stretch:75%}
'''
irr=[("„Wir brauchen mehr Follower.“","Follower bezahlen keine Rechnungen. 800 Menschen aus Deiner Region sind für einen Betrieb vor Ort mehr wert als 10.000, die nie bei Dir kaufen können. Schau lieber auf Anfragen und Profilbesuche."),
("„Wir posten, wenn wir Zeit haben.“","Dann ist im Januar viel los und ab März Stille. Leg einen Rhythmus fest, den Du auch in einer vollen Woche schaffst. Der schlägt jeden einzelnen guten Monat."),
("„Das muss viral gehen.“","Eine Million Aufrufe aus aller Welt füllen keinen Terminkalender in Nürnberg. Ein Video mit 2.000 Aufrufen aus dem Umkreis kann das durchaus."),
("„Unsere Branche ist zu langweilig.“","Beim Fräsen, Fliesenlegen oder Teigkneten schauen Menschen gern zu, wenn jemand sein Handwerk kann. Langweilig ist das gekaufte Foto mit dem Händedruck."),
("„Das macht die Praktikantin nebenbei.“","Filmen kann sie vielleicht sogar besser als Du. Was Deine Firma sagt und wer eine Anfrage zurückruft, bleibt trotzdem Chefsache."),
("„Social Media bringt bei uns nichts.“","Woran hast Du das gemessen? Solange niemand fragt „Wie bist Du auf uns gekommen?“, weiß es keiner. Fang heute mit dieser einen Frage an.")]
A1=f'''<section class="s lila"><div style="padding:18mm 16mm"><h2 style="font-size:80pt">Das hat Dir<br>mal jemand erzählt.</h2></div>
<p class="lead" style="position:absolute;left:226mm;top:50mm;width:150mm">Sechs Sätze, die sich hartnäckig halten. Jeder davon kostet Dich Zeit oder Geld.</p>
<div class="irr">{"".join(f"<div><h3>{a}</h3><p>{b}</p></div>" for a,b in irr)}</div>{foot(4,"Aufklärung")}</section>'''

sig=[("Dran<br>bleiben","Wie lange schauen die Leute zu? Die ersten Sekunden entscheiden. Fang mit dem Ergebnis oder der Frage an und spar Dir das Logo am Anfang."),
("Gefallen","Wie viele von denen, die es sehen, drücken auf Gefällt mir? Das zählt vor allem dafür, ob Deine Follower mehr von Dir sehen."),
("Weiter<br>schicken","Wie viele leiten es an jemanden weiter? Das hilft Dir besonders bei Leuten, die Dich noch nicht kennen. Frag Dich vor dem Dreh: Wer würde das wem schicken?")]
A2=f'''<section class="s"><div class="p blau"><h2 style="font-size:112pt">Wer sieht<br>Dein<br>Video?</h2>
<p class="lead" style="margin-top:12mm;width:150mm">Kein Mensch sitzt da und sucht aus. Die Plattform zeigt Dein Video zuerst ein paar Leuten, von denen sie glaubt, dass es ihnen gefällt. Reagieren die, bekommen es mehr zu sehen. Reagieren sie nicht, ist nach kurzer Zeit Schluss.</p>
<p class="lead" style="margin-top:7mm;width:150mm">Deshalb hilft Dir ein gutes Video mehr als eine große Followerzahl. Auch ein kleiner Betrieb kann damit Leute erreichen, die noch nie von ihm gehört haben.</p></div>
<div class="p r"><p class="lead" style="margin-bottom:8mm">Diese drei Werte nennt Instagram-Chef Adam Mosseri als die wichtigsten:</p>
{"".join(f'<div class="sig"><h3 style="color:var(--b)">{a}</h3><p>{b}</p></div>' for a,b in sig)}
<div style="background:var(--l);border-radius:4mm;padding:7mm 8mm;margin-top:3mm"><h3 style="font-size:28pt;margin-bottom:3.5mm">So liest Du Deine Zahlen</h3><p style="font-size:11pt">Teile die Gefällt-mir-Angaben durch die erreichten Konten, genauso die Weiterleitungen. 60 bei 2.000 Erreichten (3 Prozent) sind besser als 200 bei 20.000 (1 Prozent). So vergleichst Du Beiträge fair miteinander.</p></div>
<p style="font-size:7.5pt;margin-top:5mm;color:#55525f">Quelle: Adam Mosseri auf Instagram, Januar 2025. Andere Plattformen gewichten anders.</p></div>
{foot(6,"Aufklärung","color:#fff")}</section>'''

fmt=[("R","Der Handgriff","Eine Arbeit von Anfang bis Ende, fast ohne Worte.","Die Bäckerin flicht einen Zopf.","Reichweite"),
("R","Vorher, nachher","Erst das Ergebnis zeigen, dann den Weg dorthin.","Das alte Bad, zwei Wochen später.","Reichweite"),
("R","Der Irrtum","Ein Satz, den alle glauben, und was Du dazu sagst.","„Mit Olivenöl darf man nicht braten.“","Reichweite"),
("V","Die Kundenfrage","Eine echte Frage, eine klare Antwort, höchstens eine Minute.","„Was kostet eine neue Haustür?“","Vertrauen"),
("V","Das Gesicht","Jemand aus dem Team erzählt, was er macht und warum er geblieben ist.","Der Polier, seit 14 Jahren dabei.","Vertrauen"),
("V","Hinter der Tür","Zeig, was Kunden sonst nie zu sehen bekommen.","Die Küche um sieben Uhr morgens.","Vertrauen"),
("A","Der Kunde erzählt","Was war das Problem, wie lief es, was ist heute anders?","Drei Fragen beim Abnahmetermin.","Anfragen"),
("A","Das Angebot","Eine Leistung, ein Preisrahmen, ein nächster Schritt.","„Noch vier Termine im März.“","Anfragen")]
F=f'''<section class="s"><div style="padding:18mm 16mm;display:grid;grid-template-columns:1fr 178mm"><h2 style="font-size:94pt">Acht Formate<br>zum Klauen.</h2>
<div style="padding-top:8mm"><p class="lead">Dir muss nicht jede Woche etwas Neues einfallen. Du brauchst Formate, die Du immer wieder füllst. Jedes hat eine Aufgabe: Reichweite, Vertrauen oder Anfragen.</p></div></div>
<div class="fmt">{"".join(f'<div class="{c}"><h3>{h}</h3><p>{p}</p><p style="margin-top:3mm;font-weight:800">Zum Beispiel: {b}</p><em>{z}</em></div>' for c,h,p,b,z in fmt)}</div>
<p class="lead" style="position:absolute;left:16mm;bottom:22mm;width:388mm"><span style="color:var(--b)">Unsere Startmischung für zehn Beiträge:</span> vier für Reichweite, vier für Vertrauen, zwei für Anfragen. Wer nur Angebote postet, wird überblättert.</p>
{foot(12,"Formate")}</section>'''

def st(n,h,p,rest=""): return f'<div class="st"><b>{n}</b><div><h4>{h}</h4><p>{p}</p>{rest}</div></div>'
ln='<div class="ln"></div>'
W=f'''<section class="s"><div class="p"><h2 style="font-size:104pt">Jetzt Du.</h2>
<p class="lead" style="margin:7mm 0 9mm">In fünf Schritten zu Deinen eigenen Themen. Nimm Dir 45 Minuten und jemanden dazu, der täglich mit Kunden spricht.</p>
{st(1,"Für wen machst Du das?","Denk an Deinen besten Kunden aus dem letzten Jahr. Wer war das, und was hat ihn vor dem Auftrag beschäftigt?",ln*2+'<div style="height:7mm"></div>')}
{st(2,"Was fragen Deine Kunden immer wieder?","Am Telefon, an der Theke, vor der Unterschrift. Schreib es so auf, wie sie es sagen.",ln*4+'<div style="height:7mm"></div>')}
{st(3,"Was sieht bei Dir sonst niemand?","Geh eine normale Woche durch: Anlieferung, Probe, Aufbau, Reklamation, Feierabend.",ln*3)}</div>
<div class="p r">{st(4,"Kreuze Themen mit Formaten","Nimm eine Frage aus Schritt 2 oder eine Szene aus Schritt 3 und such Dir dazu ein Format von Seite 12.")}
<table style="margin:4mm 0 8mm"><tr><th style="width:42%">Frage oder Szene</th><th style="width:27%">Format</th><th>Wer ist zu sehen?</th></tr>{"<tr><td></td><td></td><td></td></tr>"*6}</table>
{st(5,"Vier Wochen testen, dann aussortieren","Zwei Beiträge pro Woche reichen für den Test. Danach machst Du von den zwei besten mehr und streichst die zwei schwächsten.")}
<div class="bsp lila" style="border-radius:4mm;padding:7mm 8mm;margin-top:9mm"><h3 style="font-size:28pt;margin-bottom:4mm">So sieht das bei einer Schreinerei aus</h3>
<p style="font-size:10.4pt;margin-bottom:4mm">Erfundenes Beispiel. Bester Kunde: ein Paar Mitte 40, das eine Küche nach Maß will und Angst vor den Kosten hat.</p>
<table style="background:#fff"><tr><th style="width:46%">Frage oder Szene</th><th style="width:27%">Format</th><th>Zu sehen</th></tr>
<tr><td>„Warum kostet Maß mehr als Möbelhaus?“</td><td>Die Kundenfrage</td><td>Chefin</td></tr><tr><td>Eine Schublade wird eingepasst</td><td>Der Handgriff</td><td>Geselle</td></tr><tr><td>Die Küche am Tag der Übergabe</td><td>Der Kunde erzählt</td><td>Das Paar</td></tr></table></div></div>
{foot(14,"Werkstatt")}</section>'''

weg=[("Erst ohne Geld testen","Poste Deine Videos ganz normal. Nach zwei bis vier Wochen siehst Du, welche die Leute zu Ende schauen."),
("Die besten als Anzeige schalten","Nimm zwei oder drei davon. Leg das Gebiet fest, aus dem Deine Kunden kommen, und als Ziel Anfragen statt Aufrufe."),
("Den Weg kurz halten","Ein Klick, eine Seite, ein kurzes Formular. Frag nur ab, was Du für den Rückruf brauchst."),
("In Ruhe messen","Jede größere Änderung startet die Lernphase der Anzeige bei Meta neu. Lass sie deshalb mindestens eine Woche laufen, bevor Du eingreifst.")]
P=f'''<section class="s"><div class="p blau"><h2 style="font-size:104pt">Werbung,<br>die sich<br>rechnet.</h2>
<p class="lead" style="margin:9mm 0 9mm;width:160mm">Performance Marketing heißt: Du bezahlst Anzeigen und weißt hinterher, was eine Anfrage gekostet hat. Eine Anzeige macht ein gutes Video größer. Ein schlechtes macht sie nur teurer.</p>
{"".join(f'<div class="st" style="border-color:#fff;padding:4.5mm 0 5mm"><b style="color:#fff">{i+1}</b><div><h4>{a}</h4><p>{b}</p></div></div>' for i,(a,b) in enumerate(weg))}</div>
<div class="p r"><h3 style="font-size:40pt;margin-bottom:4mm">Was darf eine Anfrage kosten?</h3><p style="font-size:11pt;margin-bottom:6mm">Das solltest Du wissen, bevor Du den ersten Euro ausgibst. Neben dem Rechenbeispiel ist Platz für Deine Zahlen.</p>
<table style="font-size:11pt"><tr><th style="width:43%"></th><th style="width:31%">Beispiel</th><th>Bei Dir</th></tr>
<tr><td>Gewinn pro Auftrag</td><td>800 €</td><td></td></tr><tr><td>Zum Auftrag wird im Schnitt</td><td>jede fünfte</td><td></td></tr><tr><td><b>Obergrenze pro Anfrage</b></td><td><b>800 € ÷ 5 = 160 €</b></td><td></td></tr><tr><td><b>Dein Ziel: ein Drittel davon</b></td><td><b>rund 53 €</b></td><td></td></tr></table>
<p style="font-size:11pt;margin:6mm 0 9mm">Bei 160 Euro pro Anfrage bleibt in diesem Beispiel nichts übrig. Bei 53 Euro behältst Du zwei Drittel vom Gewinn. Rechne eine Betreuung durch eine Agentur ehrlich mit ein.</p>
<div class="lila" style="border-radius:4mm;padding:8mm 9mm"><h3 style="font-size:30pt;margin-bottom:5mm">Drei teure Fehler</h3>
<p style="font-size:12.5pt"><b>„Beitrag bewerben“ ohne Ziel.</b> Der Knopf ist bequem, bringt aber oft nur Aufrufe und Likes. Stell im Werbeanzeigenmanager ein, dass Du Anfragen willst.</p>
<p style="font-size:12.5pt;margin-top:4.5mm"><b>Nach drei Tagen abschalten.</b> So früh sagen die Zahlen wenig, weil die Anzeige noch lernt.</p>
<p style="font-size:12.5pt;margin-top:4.5mm"><b>Zu spät zurückrufen.</b> Wer heute anfragt, fragt meist auch woanders. Ruf am selben Tag an, sonst zahlst Du für die Kunden der Konkurrenz.</p></div></div>
{foot(16,"Performance Marketing","color:#fff")}</section>'''
