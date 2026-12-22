# Video auslesen

Nimm den ersten Weg, der funktioniert.

## 1. Transkript über Firecrawl (Standard)

`alexandria_library_read` mit:

```json
{"provider": "youtube-com", "capability": "videos/video_transcript", "options": {"url": "<link>"}}
```

- Liefert Titel, Kanal, Datum, Länge, `full_text` und `segments` mit `start_ms`. Kostete im Test 5 Credits (Dezember 2026).
- Ab etwa 20 Minuten seitenweise lesen: `"per_page": 400, "page": 1`, dann weiter bis `next_page` leer ist.
- `kind: "asr"` heißt automatische Untertitel. Rechne mit Hörfehlern.
- Lass die Sprache weg, dann kommt die Originalspur.
- `has_transcript: false` heißt, es gibt keine Untertitel. Weiter mit Weg 2 oder 3.
- Playlist: `videos/playlist_videos` beim selben Anbieter. Lies vorher den Vertrag mit `alexandria_library_search` (`cat /library/social/youtube-com/videos/playlist_videos.md`).

Ersatz bei Fehlern: `firecrawl_scrape` auf die Videoseite. Enthält oft den gesprochenen Text, aber ohne Zeitmarken. Titel und Beschreibung allein sind kein Transkript.

## 2. Bild über Higgsfield (kostet Credits, vorher fragen)

`video_analysis_create` mit `youtube_url` und einer gezielten Frage als `prompt`, zum Beispiel: "Welche Menüs und Einstellungen werden zwischen 3:10 und 5:40 gezeigt?"

- `mode: "glance"` für einfache Fragen, `"deep"` für eine Zeitleiste mit Schnitten und Szenen.
- Danach alle 30 bis 60 Sekunden `video_analysis_status` abfragen, meist 3 bis 5 Minuten.
- Je länger das Video, desto ungenauer das Ergebnis.

## 3. Eigenes Material

Klappt nichts davon, bitte um das Transkript (YouTube: Beschreibung aufklappen, "Transkript anzeigen", kopieren) oder um Screenshots der wichtigen Stellen.

## Was in der Cloud nicht geht

Download mit `yt-dlp` blockt YouTube in Cloud-Umgebungen mit einer Bot-Abfrage. Versuch nicht, sie zu umgehen, und bitte nicht um Browser-Cookies: Das sind Zugangsdaten.

Kein Weg offen? Dann sag das und hör auf. Bau keinen Skill aus Titel, Beschreibung oder Erinnerung.
