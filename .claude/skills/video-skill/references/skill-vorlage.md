# Vorlage für den neuen Skill

Name: kurz, klein, mit Bindestrichen, nach der Aufgabe benannt und nicht nach dem Video. `angebots-kalkulation` statt `preise-video-mueller`.

Die `description` entscheidet, ob der Skill anspringt. Sie nennt, was er tut, wann er greift (mit Sätzen, die Menschen wirklich sagen) und wovon er sich abgrenzt. Unter 1024 Zeichen, keine spitzen Klammern.

```markdown
---
name: <name>
description: <Was er tut. Nutze diesen Skill, wenn ... Auch bei "...", "...". Nicht für ...>
---

# <Titel>

<Ein bis zwei Sätze: welches Ergebnis entsteht und warum die Methode wirkt.>

## Eingaben
<Was gebraucht wird und welche Annahme gilt, wenn etwas fehlt.>

## Ablauf
1. <Schritt, den Claude ausführt, mit Grund, falls nicht offensichtlich>
2. **Mensch:** <Schritt, der Handarbeit oder Freigabe braucht>

## Entscheidungsregeln
<Wenn X, dann Y.>

## Ausgabe
<Festes Format>

## Qualitätscheck
<Prüfbare Kriterien, an denen ein schwaches Ergebnis auffällt>

## Beispiel
<Eingabe und Ergebnis, selbst geschrieben>

## Quelle
<Titel, Kanal, Link, Videodatum, ausgewertet am, nur Ton oder auch Bild>
- Laut Video, ungeprüft: <...>
- Ergänzt, nicht aus dem Video: <...>
```

Lass Abschnitte weg, die nichts beitragen. Meist reichen 60 bis 150 Zeilen. Lange Beispielsammlungen gehören in `references/`.

## Endkontrolle

- Könnte jemand die Aufgabe damit lösen, ohne das Video zu kennen?
- Steht irgendwo "sei kreativ" oder "achte auf Qualität" ohne Kriterium? Konkret machen oder streichen.
- Ist jede Zahl belegt oder als "laut Video" markiert?
- Sind Ergänzungen als solche erkennbar?
