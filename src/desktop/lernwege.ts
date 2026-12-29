import type { Projekt } from "../projekte";

export type Art =
  "entscheidung" | "verworfen" | "stolperstein" | "durchbruch" | "aktuell";
/** `datei` liegt unter `public/desktop/`. `titel` steht unter dem Bild. */
export type Bild = {
  datei: string;
  alt: string;
  titel: string;
  breite: number;
  hoehe: number;
};
export type Station = {
  art: Art;
  datum: string;
  titel: string;
  text: string;
  gelernt?: string;
  bilder: Bild[];
};
export type Lernweg = { stationen: Station[] };

/** Die Lernwege aller Projekte. Jede Station nennt als Kommentar, woraus sie stammt. */
export const LERNWEGE: Record<Projekt["id"], Lernweg> = {
  portfolio: {
    stationen: [
      // Quelle: portfolio/docs/journal/Lernjournal Phase 0 - Projektstart.md (Wie es anfing); Bild docs/mocks/2026-12-01-insel-variante-a.png
      {
        art: "entscheidung",
        datum: "1. Dez. 2026",
        titel: "Erst zu sachlich, dann eine Insel",
        text: "Mein erster Entwurf war mir zu sachlich. Im zweiten habe ich drei verspielte Ideen verglichen: Insel, Retro-Konsole und Schreibtisch. Gewählt habe ich die Insel, begehbar wie ein gemütliches Farmspiel.",
        bilder: [
          {
            datei: "lernweg/portfolio-insel-gewaehlt.webp",
            alt: "Früher Entwurf: gezeichnete Insel mit Projekthäusern und geöffneter Projektkarte",
            titel: "Insel, gewählt",
            breite: 900,
            hoehe: 562,
          },
        ],
      },
      // Quelle: Lernjournal Phase 1 - Durchstich.md; Lernjournal Phase 2 - Ganze Welt.md (Fehler „Baustelle“); ADR 0006 (ersetzt durch ADR 0007); Bilder docs/mocks/2026-12-01-hausinneres-1280.png, 2026-12-06-begruessung-1280.png
      {
        art: "verworfen",
        datum: "2. bis 5. Dez. 2026",
        titel: "Vier Inseln und ein Raum je Projekt",
        text: "Die Pixelwelt ging online: eine Startinsel, drei Themeninseln, in jedem Haus ein Raum mit fünf Stationen und einem Buch. Ein Etikett blieb nach dem Inselwechsel stehen, weil zwei Baustellen dieselbe Kennung hatten. Die ganze Welt habe ich später wieder entfernt.",
        bilder: [
          {
            datei: "lernweg/portfolio-startinsel.webp",
            alt: "Pixel-Insel mit Wegweisern und einer Begrüßungskarte rechts",
            titel: "Startinsel",
            breite: 900,
            hoehe: 562,
          },
          {
            datei: "lernweg/portfolio-hausinneres.webp",
            alt: "Pixel-Raum mit Möbeln als Stationen und einem aufgeschlagenen Buch",
            titel: "Hausinneres",
            breite: 900,
            hoehe: 505,
          },
        ],
      },
      // Quelle: Lernjournal Phase 3 - Auftritt und Grafik.md (Entscheidungen); ADR 0006, Nachtrag 2026-12-06; Bilder docs/mocks/2026-12-06-textliste-a-1280.png, -b-1280.png
      {
        art: "entscheidung",
        datum: "6. Dez. 2026",
        titel: "Eine Seite für alle, die nicht spielen wollen",
        text: "Wer die Insel nicht begeht, sucht nach Personen und Ergebnissen, nicht nach Themen. Aus drei Varianten der Textliste habe ich die Fallstudien gewählt.",
        bilder: [
          {
            datei: "lernweg/portfolio-a-kartenraster.webp",
            alt: "Textliste A: Kartenraster mit Vorzeigeprojekten",
            titel: "A Kartenraster, verworfen",
            breite: 900,
            hoehe: 562,
          },
          {
            datei: "lernweg/portfolio-b-fallstudien-gewaehlt.webp",
            alt: "Textliste B: Fallstudien untereinander",
            titel: "B Fallstudien, gewählt",
            breite: 900,
            hoehe: 562,
          },
        ],
      },
      // Quelle: ADR 0007 (Kontext, Alternativen); Lernjournal Phase 3 - Auftritt und Grafik.md (elf Grafik-Mocks, „Weg von Pixelgrafik“)
      {
        art: "verworfen",
        datum: "8. Dez. 2026",
        titel: "Die Pixelgrafik",
        text: "Für Bewerbungen wirkte die Pixelwelt zu verspielt. Nach elf Grafik-Mocks stand fest: eine Stadt statt Inseln. Offen blieb, aus welcher Perspektive man sie sieht.",
        bilder: [],
      },
      // Quelle: ADR 0008 (Kontext, Alternativen); Lernjournal Phase 3 - Stadt im Flug.md; Bilder docs/mocks/2026-12-13-stil-b5-s2-quiz.jpg, 2026-12-21-stil-b6-v2-totale.jpg
      {
        art: "durchbruch",
        datum: "13. bis 21. Dez. 2026",
        titel: "Drei Anläufe zum Fotorealismus, dann ein Modell",
        text: "Zwei Fassungen wirkten auf mich viel zu KI-generiert, eine Probe mit echten 3D-Modellen war nicht realistisch genug. Die Lösung war, es nicht mehr zu versuchen: Die Stadt sieht aus wie ein fotografiertes Architekturmodell. Bis zum fertigen Stil brauchte es noch die Runden B2 bis B6.",
        bilder: [
          {
            datei: "lernweg/portfolio-runde-b5.webp",
            alt: "Runde B5: Miniaturstadt mit breiten, schrägen Lichtsäulen am Projekthaus",
            titel: "Runde B5",
            breite: 900,
            hoehe: 562,
          },
          {
            datei: "lernweg/portfolio-runde-b6-gewaehlt.webp",
            alt: "Runde B6: Blick über die ganze Miniaturstadt",
            titel: "Runde B6, gewählt",
            breite: 900,
            hoehe: 562,
          },
        ],
      },
      // Quelle: Lernjournal Phase 3 - Stadt im Flug.md (Fehler „Scratchpad geleert“, „HALT Akku 49%“; 1993 Bilder)
      {
        art: "stolperstein",
        datum: "21. Dez. 2026",
        titel: "Alle Szene-Skripte weg",
        text: "Die Skripte der Stadt lagen nur in einem temporären Ordner, und das System hat ihn geleert. Ich habe sie aus den Sitzungsprotokollen wiederhergestellt. Danach liefen 1993 Einzelbilder durch, einmal unterbrochen, weil der Mac ohne Netzteil lief.",
        gelernt: "In temporäre Ordner gehören nur Wegwerfdateien.",
        bilder: [],
      },
      // Quelle: ADR 0011 (Kontext, Entscheidung, Nachtrag 2026-12-24); Lernjournal Phase 3 - Stadt in src.md
      {
        art: "stolperstein",
        datum: "24. Dez. 2026",
        titel: "Das Video springt nicht",
        text: "Mein Hosting liefert Videos immer als ganze Datei, deshalb blieb der Flug beim Springen auf Sekunde 0 stehen. Die Seite lädt die Videos seitdem erst vollständig. Die Stadt ging so live, am Handy dauerte es im Test mit 4G-Tempo aber 18,6 Sekunden, bis der Flug bereit war.",
        bilder: [],
      },
      // Quelle: Entscheidungen des Entwicklers im Gespräch vom 2026-12-26 (Mock-Auftrag); docs/mocks/2026-12-26-darstellung-varianten.html und Screenshots -b-, -c-, -d-, -e-1280.png
      {
        art: "aktuell",
        datum: "26. Dez. 2026",
        titel: "Noch einmal neu: dieser Desktop",
        text: "An der Stadt störten mich der Stil, der lange Weg bis zum Inhalt, der Aufwand für jede Änderung und zu wenig Projektinhalt. Ich habe fünf Richtungen verglichen und zwei davon verbunden: den Desktop zum Durchklicken und den Lernweg, jetzt einen für jedes Projekt.",
        bilder: [
          {
            datei: "lernweg/portfolio-b-projektkarten.webp",
            alt: "Richtung B: Projektkarten im Raster",
            titel: "B Projektkarten, verworfen",
            breite: 900,
            hoehe: 562,
          },
          {
            datei: "lernweg/portfolio-e-3d-vitrine.webp",
            alt: "Richtung E: drehbare 3D-Vitrine",
            titel: "E 3D-Vitrine, verworfen",
            breite: 900,
            hoehe: 562,
          },
          {
            datei: "lernweg/portfolio-c-lernweg-uebernommen.webp",
            alt: "Richtung C: Lernweg als Zeitstrahl",
            titel: "C Lernweg, übernommen",
            breite: 900,
            hoehe: 562,
          },
          {
            datei: "lernweg/portfolio-d-werkbank-uebernommen.webp",
            alt: "Richtung D: Werkbank als Desktop",
            titel: "D Werkbank, übernommen",
            breite: 900,
            hoehe: 562,
          },
        ],
      },
    ],
  },
  "quiz-poker": {
    stationen: [
      // Quelle: quiz-poker/docs/journal/Lernjournal Phase 0 - Projektvision und CI.md (sechs Fragerunden, „Fachbegriffe zuerst klären“)
      {
        art: "entscheidung",
        datum: "3. Nov. 2026",
        titel: "Erst die Wörter klären, dann die Regeln",
        text: "In sechs Fragerunden habe ich die Idee geschärft. Dabei meinte „Runde“ einmal eine Frage und einmal ein ganzes Spiel. Seitdem legt ein Glossar je ein Wort fest: Runde, Partie, Spielraum, Quiz-Sammlung.",
        bilder: [],
      },
      // Quelle: Lernjournal Phase 1 - Regelkern.md („Grüne Tests sichern nicht alles ab“, 55 Tests)
      {
        art: "stolperstein",
        datum: "3. Nov. 2026",
        titel: "55 grüne Tests und trotzdem Lücken",
        text: "Ein Prüf-Agent hat 54 Fehler in eine Kopie des Regelkerns eingebaut, 13 davon bemerkten meine Tests nicht. Danach habe ich Tests ergänzt.",
        gelernt: "Grüne Tests sichern nicht alles ab.",
        bilder: [],
      },
      // Quelle: Lernjournal Phase 2 - Spielraum online.md (Mock mit drei Stilen, Stil C gewählt); Bilder: Ausschnitte aus quiz-poker/docs/mocks/2026-11-03-spielraum.html
      {
        art: "entscheidung",
        datum: "3. Nov. 2026",
        titel: "Drei Stile für den Spielraum",
        text: "Pokertisch, hell und ruhig oder dunkles Casino: Ich habe alle drei als Entwurf gesehen, bevor Code entstand, und das dunkle Casino gewählt.",
        bilder: [
          {
            datei: "lernweg/quiz-poker-a-pokertisch.webp",
            alt: "Entwurf A: grüner Pokertisch",
            titel: "A Pokertisch, verworfen",
            breite: 900,
            hoehe: 562,
          },
          {
            datei: "lernweg/quiz-poker-b-hell-und-ruhig.webp",
            alt: "Entwurf B: heller, ruhiger Stil",
            titel: "B Hell und ruhig, verworfen",
            breite: 900,
            hoehe: 562,
          },
          {
            datei: "lernweg/quiz-poker-c-dunkles-casino-gewaehlt.webp",
            alt: "Entwurf C: dunkles Casino",
            titel: "C Dunkles Casino, gewählt",
            breite: 900,
            hoehe: 562,
          },
        ],
      },
      // Quelle: Lernjournal Phase 2 - Spielraum online.md, Zeile 80–82 (6 von 40 Läufen, geteilter Speicher, gefälschter Zufall) und „Prüfungen selbst prüfen“
      {
        art: "stolperstein",
        datum: "3. Nov. 2026",
        titel: "Ein Test, der nur manchmal scheitert",
        text: "Bei 6 von 40 Läufen wurden die Tests rot. Zwei Tests teilten sich den Speicher, und einer erzeugte mit gefälschtem Zufall genau den Raum, den der andere als unbekannt annahm. Einen Teil der Fehlschläge erklärt das, bei einem ist die Ursache nur vermutet.",
        bilder: [],
      },
      // Quelle: ADR 0005 (Entscheidung); Lernjournal Phase 3 - Editor und Einmal-Quiz.md („E-Mail braucht praktisch eine Domain“); vorheriger Plan: Phase 0 - Projektvision und CI („Login mit bestätigter E-Mail-Adresse“)
      {
        art: "verworfen",
        datum: "4. Nov. 2026",
        titel: "Anmeldung mit bestätigter E-Mail",
        text: "So war es geplant, aber ohne eigene Domain kommen Mails kaum zuverlässig an. Stattdessen gibt es Einladungscodes, und wer sein Passwort vergisst, bekommt von mir einen einmaligen Link. Mitspielen geht ganz ohne Konto.",
        bilder: [],
      },
      // Quelle: Lernjournal Phase 4 - Betrieb und Handy.md (Variante A, Abnahme am iPhone); Bild: Ausschnitt aus quiz-poker/docs/mocks/2026-11-09-handy.html
      {
        art: "entscheidung",
        datum: "9. bis 15. Nov. 2026",
        titel: "Das Handy bekommt einen eigenen Aufbau",
        text: "Die Oberfläche war zuerst nur für den PC gebaut. Fürs Handy wandert die Rangliste in eine aufklappbare Leiste oben, der Hauptknopf bleibt immer sichtbar. Geprüft habe ich das am eigenen iPhone.",
        bilder: [
          {
            datei: "lernweg/quiz-poker-a-leiste-oben-gewaehlt.webp",
            alt: "Handy-Entwurf mit Rangliste als Leiste oben",
            titel: "A Leiste oben, gewählt",
            breite: 900,
            hoehe: 562,
          },
        ],
      },
      // Quelle: Lernjournal Phase 4 - Startseite als Spieltisch.md („zu langweilig“, Variante D); Bilder: Ausschnitte aus quiz-poker/docs/mocks/2026-11-04-editor.html und 2026-11-17-startseite.html
      {
        art: "aktuell",
        datum: "17. Nov. 2026",
        titel: "Zu langweilig, also doch ein Spieltisch",
        text: "Texte und Reihenfolge der Startseite passten, nur das Aussehen war mir zu langweilig. Aus drei neuen Varianten wurde eine Mischung: der Tisch im Kopf, ein Chip für jeden Weg. Der Pokertisch aus den ersten Entwürfen ist damit zurück.",
        bilder: [
          {
            datei: "lernweg/quiz-poker-vorher.webp",
            alt: "Startseite vorher: dunkel, nur Text und Knöpfe",
            titel: "Vorher",
            breite: 900,
            hoehe: 380,
          },
          {
            datei: "lernweg/quiz-poker-nachher.webp",
            alt: "Startseite nachher: grüner Spieltisch mit Chips",
            titel: "Nachher",
            breite: 900,
            hoehe: 562,
          },
        ],
      },
    ],
  },
  "musik-app": {
    stationen: [
      // Quelle: musik-app/docs/journal/Lernjournal Phase 1 - Spiel auf einem Gerät.md (keine Musik, 25 Songs, Rad nachgerüstet)
      {
        art: "entscheidung",
        datum: "19. Okt. 2026",
        titel: "Musik-Bingo, erst einmal ohne Musik",
        text: "Die erste Fassung lief auf einem Gerät, mit 25 festen Songs und ohne Ton. So konnte ich zuerst die Regeln prüfen. Das Rad kam nach dem ersten Spiel im Browser dazu.",
        bilder: [],
      },
      // Quelle: ADR 0005 (ersetzt) und ADR 0006; Lernjournal Phase 3 - Raum und Beitritt.md („Limits fremder Dienste nachschlagen“)
      {
        art: "stolperstein",
        datum: "22. Okt. 2026",
        titel: "In Runde 2 ließ sich kein Feld abhaken",
        text: "Alle Tests waren grün, mit echten Handys flog der Tisch aus dem Raum. Der Echtzeit-Dienst erlaubt je Gerät nur 5 dieser Statusänderungen in 30 Sekunden. In meiner Entscheidung stand „weit unter dem Limit“, nachgesehen hatte ich nicht. Am selben Tag habe ich den Spielstand umgebaut.",
        gelernt:
          "Grenzen fremder Dienste nachschlagen, bevor eine Entscheidung darauf baut.",
        bilder: [],
      },
      // Quelle: Lernjournal Phase 4 - Design Spielshow.md (Birnenkranz, Bungee, Rückmeldung „zu verspielt, Rad zu klein“); Bild musik-app/docs/bilder/tisch.png (Stand nach der Überarbeitung)
      {
        art: "verworfen",
        datum: "22. Okt. 2026",
        titel: "Die Spielshow mit Glühbirnen",
        text: "Nachtblau, Glühbirnen-Gelb und ein Lichterkranz ums Rad: noch am selben Tag war mir das zu verspielt und das Rad zu klein. Die Überarbeitung wurde ruhiger, in Anthrazit und Messing, mit einem Rad von rund 540 statt 370 Pixeln.",
        bilder: [
          {
            datei: "lernweg/musik-app-nach-der-ueberarbeitung.webp",
            alt: "Tisch mit großem Rad in Anthrazit und Messing",
            titel: "Nach der Überarbeitung",
            breite: 900,
            hoehe: 422,
          },
        ],
      },
      // Quelle: Lernjournal Phase 4 - Restpunkte und Dependabot.md (gelungener Spieleabend, Online-Modus); ADR 0008 (Kontext: Durchstich)
      {
        art: "durchbruch",
        datum: "26. Okt. 2026",
        titel: "Vom Wohnzimmer ins Netz",
        text: "Nach einem gelungenen Spieleabend kam der Wunsch, auch online zu spielen. Ein kurzer Versuch zeigte, dass der Ton vom DJ direkt in andere Browser übertragen werden kann, mit etwa einer Sekunde Verzögerung. Daraus wurde der Online-Modus.",
        bilder: [],
      },
      // Quelle: Lernjournal Phase 4 - Schnelleres Vorbereiten.md (bis 15 min, 89 Songs 177 s → 15 s, nach Review 10 s)
      {
        art: "durchbruch",
        datum: "30. Nov. 2026",
        titel: "Bis zu 15 Minuten warten",
        text: "Große Playlists brauchten so lange, weil die App jedes Erscheinungsjahr einzeln abfragte. Jetzt fragt sie bis zu 25 Songs auf einmal ab: 89 Songs dauern 10 statt 177 Sekunden. Vorher habe ich geprüft, dass beide Wege dieselben Jahre liefern.",
        bilder: [],
      },
      // Quelle: ADR 0014 (vier Mock-Runden) und ADR 0015 (Kontext: gefiel nach dem Merge überhaupt nicht); Bild: Ausschnitt aus musik-app/docs/plaene/2026-12-21-redesign-plattenseite/mock-final.html
      {
        art: "verworfen",
        datum: "21. Dez. 2026",
        titel: "Die Plattenseite",
        text: "Vier Runden Entwürfe, dann stand die App als Schallplattenhülle. Kaum war sie eingebaut, gefiel sie mir überhaupt nicht mehr.",
        bilder: [
          {
            datei: "lernweg/musik-app-plattenseite-gebaut-und-abgeloest.webp",
            alt: "Entwurf Plattenseite in Schwarz und Mint",
            titel: "Plattenseite, gebaut und abgelöst",
            breite: 890,
            hoehe: 556,
          },
        ],
      },
      // Quelle: ADR 0015 (Kontext, Entscheidung, Alternativen); Lernjournal Phase 4 - Moduswahl und Aktionsspalte.md; Bild: Ausschnitt aus musik-app/docs/plaene/2026-12-22-redesign-aktionsspalte/mock.html?v=b3
      {
        art: "entscheidung",
        datum: "22. und 23. Dez. 2026",
        titel: "Wo muss ich klicken?",
        text: "Diesmal stand eine Frage am Anfang statt eines Stils. Nach drei weiteren Runden hat jeder Bildschirm genau einen Hauptknopf und links die Spalte „Was jetzt?“.",
        bilder: [
          {
            datei: "lernweg/musik-app-aktionsspalte-gewaehlt.webp",
            alt: "Entwurf Aktionsspalte mit weißem Hauptknopf links",
            titel: "Aktionsspalte, gewählt",
            breite: 765,
            hoehe: 478,
          },
        ],
      },
      // Quelle: Lernjournal Phase 4 - Themenliste mit lokalem Agenten.md; ADR 0017 (Alternativen: Messung 2026-12-25)
      {
        art: "aktuell",
        datum: "26. Dez. 2026",
        titel: "Playlists nach Thema",
        text: "Ich wollte ein lokales Sprachmodell Songs vorschlagen lassen. Bei „Deutschpop der 90er“ ließ sich aus seinem Wissen nur ein Song bestätigen, 26 fielen durch. Jetzt sucht es in einem Katalog mit 34.083 Songs, statt sie sich auszudenken.",
        bilder: [],
      },
    ],
  },
  "claude-ecosystem": {
    stationen: [
      // Quelle: claude-ecosystem/docs/journal/Lernjournal 2026-10-18 - Ecosystem aufbauen.md (Stufen 1 und 2)
      {
        art: "entscheidung",
        datum: "18. Okt. 2026",
        titel: "Regeln für alle Projekte",
        text: "Meine Regeln und Abläufe für die Arbeit mit KI steckten zuerst in einem einzigen Projekt, Sport-Fantasy. Bevor das nächste begann, habe ich sie herausgelöst: Was überall gilt, liegt seitdem in einem eigenen Repo.",
        bilder: [],
      },
      // Quelle: claude-ecosystem/docs/adr/0009 (Kontext, Entscheidung)
      {
        art: "verworfen",
        datum: "19. Okt. 2026",
        titel: "Alles Wissen an einem Ort",
        text: "In der ersten Fassung lag das Wissen zentral, und die Projekte hätten nur darauf verwiesen. Jetzt ist jedes Projekt für sich vollständig, und die Werkstatt liefert Werkzeuge, Regeln und eine Vorlage für den Start.",
        bilder: [],
      },
      // Quelle: claude-ecosystem/docs/adr/0012 (Kontext, Entscheidung)
      {
        art: "stolperstein",
        datum: "20. Okt. 2026",
        titel: "Eine Regel allein reicht nicht",
        text: "Ein KI-Agent hatte bei einem Test meine E-Mail-Adresse in eine Anfrage an einen fremden Dienst geschrieben. Gesendet wurde sie nur deshalb nicht, weil die Verbindung an einem Zertifikat scheiterte. Seitdem prüft ein Skript Aufrufe nach außen und fragt bei einem Treffer nach.",
        gelernt:
          "Was nie passieren darf, gehört in ein Skript, nicht nur in eine Anweisung.",
        bilder: [],
      },
      // Quelle: claude-ecosystem/docs/adr/0013 (Test 1, Entscheidung)
      {
        art: "verworfen",
        datum: "20. Okt. 2026",
        titel: "Ein eigener Agent für Code-Reviews",
        text: "Geplant war ein selbst gebauter Prüfer. Vorher habe ich getestet, ob die eingebaute Prüfung reicht: Sie fand 9 Probleme im neuen Datenschutz-Skript, darunter einen schweren Fehler. Den eigenen Agenten habe ich nie gebaut.",
        bilder: [],
      },
      // Quelle: claude-ecosystem/docs/adr/0045 (Kontext, Entscheidung)
      {
        art: "entscheidung",
        datum: "18. Dez. 2026",
        titel: "Reviews nur nach Risiko",
        text: "Eine KI-Prüfung vor jedem Merge kostete zu viel: Rund 62.000 Tokens gingen für eine Änderung von 40 Zeilen drauf, gefunden wurde nichts. Jetzt entscheidet das Risiko der Änderung, ob und wie gründlich geprüft wird.",
        bilder: [],
      },
      // Quelle: claude-ecosystem/docs/adr/0048 (Kontext)
      {
        art: "stolperstein",
        datum: "21. Dez. 2026",
        titel: "Regeln geladen, trotzdem nicht befolgt",
        text: "Neben Claude Code sollte auch Codex nach meinen Regeln arbeiten. Die Prüfung war grün, alle Regeln waren geladen. In einer echten Sitzung kündigte Codex dann Arbeit an, ohne sie zu tun, und änderte Code ohne Plan.",
        gelernt:
          "Dass eine Regel geladen ist, sagt nichts darüber, ob sie wirkt.",
        bilder: [],
      },
      // Quelle: claude-ecosystem/docs/adr/0051 (Entscheidung); Lernjournal 2026-12-27 - Codex-Abnahme abgeschlossen.md (Kerntest 21 von 21, rund 3.700 Zeilen weniger)
      {
        art: "aktuell",
        datum: "27. Dez. 2026",
        titel: "Ein kleiner Kern statt vieler Nachbauten",
        text: "Statt jede Funktion für jedes Werkzeug nachzubauen, zählt nur noch ein Kern: Regeln, Skills, Schutz-Skripte und der Projektstand. Er besteht 21 von 21 Prüfungen in drei KI-Werkzeugen. Beim Aufräumen fielen rund 3.700 Zeilen weg.",
        bilder: [],
      },
    ],
  },
  "tages-dashboard": {
    stationen: [
      // Quelle: tages-dashboard/docs/adr/0003 (Kontext, Entscheidung)
      {
        art: "entscheidung",
        datum: "2. Nov. 2026",
        titel: "Eine Oberfläche für alle Geräte",
        text: "Auf dem Mac sollte sich das Dashboard wie eine richtige App anfühlen, angesehen wird es aber vor allem auf dem iPhone. Deshalb gibt es die Oberfläche nur einmal, als Web-App. Die Mac-App ist eine Hülle, die sie in einem eigenen Fenster zeigt.",
        bilder: [],
      },
      // Quelle: tages-dashboard/docs/adr/0009 (Kontext: Messung vom 2026-11-08)
      {
        art: "stolperstein",
        datum: "8. Nov. 2026",
        titel: "Tore, die nicht ankommen",
        text: "Über drei Stunden nach dem Anstoß hatte die geplante Datenquelle noch kein einziges Tor, denn dort tragen Freiwillige die Ergebnisse ein. Eine andere Quelle zeigte zur selben Zeit Endstand und Torschützen. Ich habe gewechselt, die alte bleibt der Ausweg.",
        bilder: [],
      },
      // Quelle: tages-dashboard/docs/adr/0010 (Entscheidung, Nachtrag 2026-11-15: Ergebnis der Evaluation)
      {
        art: "entscheidung",
        datum: "13. bis 15. Nov. 2026",
        titel: "Das Sprachmodell läuft auf meinem Mac",
        text: "Der Mac fasst neue Artikel zusammen und legt sie ab, die Website liest nur. So kostet kein Aufruf Geld. Zwei Modelle habe ich an 15 echten Meldungen verglichen: Beide trafen alle 15, also gewann das fast dreimal so schnelle.",
        gelernt:
          "Bestehen alle Kandidaten, war der Test zu leicht, um sie zu unterscheiden.",
        bilder: [],
      },
      // Quelle: tages-dashboard/docs/adr/0013 (Nachtrag 2026-11-17: Evaluation)
      {
        art: "durchbruch",
        datum: "17. Nov. 2026",
        titel: "Von 0 auf 9 von 10 Spielberichten",
        text: "Dasselbe Modell scheiterte an Spielberichten: Keiner von 10 bestand die Prüfung, Spieler standen im falschen Team. Geholfen haben ein größeres Modell und weniger Text, nur Tore, Karten, Halbzeit und Ende statt des ganzen Livetickers. Danach bestanden 9 von 10.",
        bilder: [],
      },
      // Quelle: tages-dashboard/docs/adr/0013 (Nachtrag 2026-11-23: Mac im Ruhezustand)
      {
        art: "stolperstein",
        datum: "23. Nov. 2026",
        titel: "Der Mac schläft, der Bericht auch",
        text: "Ein Bericht zum Freitagsspiel kam rund 10 Stunden nach Abpfiff. Der Mac hatte geschlafen und war nur alle 15 Minuten für etwa 20 Sekunden wach. Ich habe das bewusst so gelassen: Ist er wieder wach, holt er Fehlendes zum laufenden Spieltag nach.",
        bilder: [],
      },
      // Quelle: tages-dashboard/docs/adr/0015 (Kontext, Entscheidung, Alternativen); Bilder: Ausschnitte aus tages-dashboard/assets/mocks/2026-11-17-aussehen-g.html und 2026-11-27-aussehen-h.html (Beispieldaten)
      {
        art: "entscheidung",
        datum: "27. bis 30. Nov. 2026",
        titel: "Zu voll",
        text: "Fünf Wettbewerbe untereinander, jeder mit Spieltag und Tabelle: Das war mir zu viel auf einmal, vor allem am Mac. Aus drei Entwürfen habe ich die Mischung gewählt. Laufende Spiele stehen groß oben, im Sport ist immer nur ein Wettbewerb offen.",
        bilder: [
          {
            datei: "lernweg/tages-dashboard-vorher.webp",
            alt: "Entwurf vorher: drei Wettbewerbe nebeneinander mit allen Partien",
            titel: "Vorher",
            breite: 900,
            hoehe: 562,
          },
          {
            datei: "lernweg/tages-dashboard-h1-sport-verworfen.webp",
            alt: "Entwurf H1: schwarzer Grund, Wettbewerbe in zwei Spalten",
            titel: "H1 Sport, verworfen",
            breite: 900,
            hoehe: 562,
          },
          {
            datei: "lernweg/tages-dashboard-h2-wetter-verworfen.webp",
            alt: "Entwurf H2: violetter Verlauf mit durchscheinenden Kacheln",
            titel: "H2 Wetter, verworfen",
            breite: 900,
            hoehe: 562,
          },
          {
            datei: "lernweg/tages-dashboard-h3-mischung-gewaehlt.webp",
            alt: "Entwurf H3: laufende Spiele als große Kacheln, darunter ruhige Listen",
            titel: "H3 Mischung, gewählt",
            breite: 900,
            hoehe: 562,
          },
        ],
      },
      // Quelle: tages-dashboard/docs/adr/0016 (Kontext, Nachtrag 2026-12-03)
      {
        art: "verworfen",
        datum: "1. bis 3. Dez. 2026",
        titel: "Schritte vom Handgelenk",
        text: "Geplant war ein Kurzbefehl auf dem iPhone, aber meine Uhr legt ihre Schritte gar nicht in Apple Health ab. Der Weg über Google verlangt eine eigene Domain, und die wollte ich dafür nicht mieten. Die Kachel ist auf später verschoben.",
        bilder: [],
      },
      // Quelle: tages-dashboard/docs/adr/0017 (Kontext, Entscheidung)
      {
        art: "aktuell",
        datum: "28. Dez. 2026",
        titel: "Gelesen ist gelesen",
        text: "„Neu“ hing bisher nur am Alter einer Meldung, auch wenn ich sie längst kannte. Jetzt merkt sich das Dashboard auf allen Geräten, was ich gelesen habe. Gelesenes wird blasser und verschwindet aus der Übersicht.",
        bilder: [],
      },
    ],
  },
  "sport-fantasy": {
    stationen: [
      // Quelle: sport-fantasy/docs/adr/0001 (Kontext, Alternativen)
      {
        art: "entscheidung",
        datum: "13. Okt. 2026",
        titel: "Bundesliga vor Formel 1",
        text: "Formel 1 wäre mit kleineren Datenmengen leichter gewesen. Angefangen habe ich trotzdem mit Fußball, weil ich ihn zuerst nutzen will.",
        bilder: [],
      },
      // Quelle: sport-fantasy/docs/journal/Lernjournal Phase 0 - Arbeitsweise und Journal-Skill.md (Gedächtnis, Journal-Skill); Lernjournal Phase 0 - Repo und Claude Code.md („Das Repo ist die Wahrheit“)
      {
        art: "entscheidung",
        datum: "14. Okt. 2026",
        titel: "Das Gedächtnis liegt im Repo",
        text: "Ein neuer Chat mit der KI weiß nichts vom letzten. Deshalb stehen Regeln, Entscheidungen und ein Lernjournal als Dateien im Projekt. Aus dieser Arbeitsweise ist später die KI-Werkstatt entstanden.",
        bilder: [],
      },
      // Quelle: sport-fantasy/docs/adr/0003; Lernjournal Phase 2 - Erste API.md (3 Tests, Gegenprobe)
      {
        art: "durchbruch",
        datum: "16. Okt. 2026",
        titel: "Die erste Schnittstelle liefert Daten",
        text: "Das SQL dafür schreibe ich selbst, statt es erzeugen zu lassen. Drei Tests sichern die Abfrage ab. Zur Gegenprobe habe ich den Schutz kurz ausgebaut, und der Test wurde rot.",
        gelernt: "Ein Test ist erst etwas wert, wenn er auch rot werden kann.",
        bilder: [],
      },
      // Quelle: sport-fantasy/docs/journal/Lernjournal Phase 3 - Dashboards und Agents.md (TRUNCATE); Lernjournal Phase 3 - CI und Tabellenrechte.md (6 Tests erst rot); ADR 0005
      {
        art: "stolperstein",
        datum: "16. und 17. Okt. 2026",
        titel: "Besucher hätten Tabellen leeren dürfen",
        text: "Ein Prüf-Agent fiel über die Rechte in meiner Datenbank: Die Vorlage gibt nicht angemeldeten Besuchern mehr, als ich vergeben hatte, auch das Leeren ganzer Tabellen. Online war noch nichts. Sechs Tests zeigten das Problem, danach durften Besucher nur noch lesen.",
        bilder: [],
      },
      // Quelle: sport-fantasy/docs/adr/0004 (Nachtrag 2026-11-08); Lernjournal Phase 3 - Dashboard als Website.md (PR #68 offen, am 2026-12-29 geprüft)
      {
        art: "aktuell",
        datum: "18. Dez. 2026",
        titel: "Erst der Projektstand, dann das Spiel",
        text: "Online ist bisher nur eine Seite, die den Stand des Projekts zeigt. Damit übe ich das Veröffentlichen, bevor echte Spieldaten dazukommen. Dass jede Änderung von selbst online geht, ist gebaut, aber noch nicht eingeschaltet.",
        bilder: [],
      },
    ],
  },
  "karten-app": {
    stationen: [
      // Quelle: karten-app/docs/adr/0001 (Entscheidung, Alternativen)
      {
        art: "entscheidung",
        datum: "25. Okt. 2026",
        titel: "Godot als Engine",
        text: "Kostenlos, stark in 2D, und Szenen sind Textdateien, die auch ein KI-Agent lesen und ändern kann. Mit Web-Technik hätte ich Animationen und Szenen selbst bauen müssen.",
        bilder: [],
      },
      // Quelle: karten-app/docs/adr/0002 (Entscheidung, Alternativen)
      {
        art: "verworfen",
        datum: "26. Okt. 2026",
        titel: "Lange Ketten von Reaktionen",
        text: "Zauber auf Zauber auf Zauber: Das macht Partien langsam und den Computergegner schwer zu bauen. Bei mir darf man im Zug des Gegners blocken oder einmal antworten, dann ist Schluss. Eine Partie soll nur 10 bis 15 Minuten dauern.",
        bilder: [],
      },
      // Quelle: karten-app/docs/journal/Lernjournal Phase 0 - Projektvision geschärft.md („Glossar gegen Doppeldeutigkeit“)
      {
        art: "stolperstein",
        datum: "29. Okt. 2026",
        titel: "Ein Wort, zwei Bedeutungen",
        text: "„Angriff“ hätte den Wert einer Kreatur und die Handlung gemeint, „Leben“ die Kreatur und den Spieler. Aufgefallen ist das beim Schreiben des Glossars, bevor die Wörter im Code standen.",
        bilder: [],
      },
      // Quelle: karten-app/docs/Projektvision.md (Startwerte, Roadmap); src/ enthält am 2026-12-29 nur das Gerüst
      {
        art: "aktuell",
        datum: "29. Okt. 2026",
        titel: "Die Regeln stehen, das Spiel noch nicht",
        text: "20 Lebenspunkte, 30 Karten im Deck, 4 auf der Starthand: Die Grundregeln sind festgelegt, gebaut ist bisher nur das Gerüst. Als Nächstes kommen die Regeln als Code, noch ganz ohne Grafik.",
        bilder: [],
      },
    ],
  },
  launcher: {
    stationen: [
      // Quelle: launcher/docs/adr/0002 (Kontext, Entscheidung, Alternativen)
      {
        art: "entscheidung",
        datum: "4. Nov. 2026",
        titel: "Nur meine Spiele",
        text: "Zuerst sollte der Launcher alle meine Projekte zeigen, nur für mich. Am selben Tag wurde daraus ein Launcher nur für meine Spiele, den später auch Freunde herunterladen können.",
        bilder: [],
      },
      // Quelle: launcher/docs/adr/0003 (Entscheidung, Alternativen, Konsequenzen)
      {
        art: "entscheidung",
        datum: "5. Nov. 2026",
        titel: "Die Spieleliste liegt in Rust",
        text: "In TypeScript wäre es weniger Code gewesen, aber die Adressen stünden doppelt. So kann die Oberfläche nur Spiele starten, die in der Liste stehen.",
        bilder: [],
      },
      // Quelle: launcher/docs/journal/Lernjournal Phase 1 - Startfläche.md (Fehler „Tab erreicht die Kacheln nicht“)
      {
        art: "stolperstein",
        datum: "5. Nov. 2026",
        titel: "Die Tab-Taste tut nichts",
        text: "In der fertigen App ließen sich die Kacheln nicht mit der Tastatur erreichen, ganz ohne Fehlermeldung. Der Grund war kein Fehler im Code: Auf dem Mac muss die Tastaturnavigation erst in den Systemeinstellungen eingeschaltet werden.",
        bilder: [],
      },
      // Quelle: launcher/docs/adr/0004 (Entscheidung: 19 statt 55 Crates); Lernjournal Phase 2 - Komfort.md
      {
        art: "entscheidung",
        datum: "6. Nov. 2026",
        titel: "19 statt 55 fremde Pakete",
        text: "Um zu zeigen, ob ein Spiel online ist, braucht der Launcher eine Bibliothek für Netzabfragen. Mit den Standardeinstellungen hätte sie 55 weitere Pakete mitgebracht. Ich habe nur eingeschaltet, was er braucht, damit sind es 19.",
        bilder: [],
      },
      // Quelle: launcher/docs/adr/0005 (Kontext, Entscheidung); ADR 0002 (Phase 3 wartet auf die Karten-App)
      {
        art: "aktuell",
        datum: "8. Nov. 2026",
        titel: "Doch Platzhalter für kommende Spiele",
        text: "Anfangs hatte ich sie ausgeschlossen. Jetzt zeigt die Startfläche auch, was noch kommt. Das Installieren von Spielen folgt, wenn das Sammelkartenspiel so weit ist, bis dahin ruht der Launcher.",
        bilder: [],
      },
    ],
  },
  "football-sim-27": {
    stationen: [
      // Quelle: football-sim-27/docs/adr/0001 (Entscheidung, Alternativen); Lernjournal Phase 0 - Projektstart.md (Aus dem Chat)
      {
        art: "entscheidung",
        datum: "15. Nov. 2026",
        titel: "3D, obwohl 2D einfacher wäre",
        text: "Empfohlen war mir eine 2D-Ansicht, schneller gebaut und Godots Stärke. Ich wollte trotzdem 3D. Einfache Formen mit wenigen Flächen halten den Aufwand klein.",
        bilder: [],
      },
      // Quelle: football-sim-27/docs/adr/0003 (Kontext, Entscheidung)
      {
        art: "verworfen",
        datum: "15. Nov. 2026",
        titel: "Schicht für Schicht bauen",
        text: "So hätte sich erst nach Phase 3 gezeigt, ob das Spiel Spaß macht. Jetzt entsteht zuerst eine winzige, aber vollständige Fassung: drei Gebäude, ein Club und eine Liga mit acht Vereinen.",
        bilder: [],
      },
      // Quelle: football-sim-27/docs/adr/0002 (Entscheidung, Alternativen)
      {
        art: "entscheidung",
        datum: "15. Nov. 2026",
        titel: "Die Zeit läuft weiter",
        text: "Das Gelände lebt ständig, mit Pause und Tempostufen. Runden von Spieltag zu Spieltag wären leichter zu testen gewesen, hätten aber nach Tabellenarbeit ausgesehen.",
        bilder: [],
      },
      // Quelle: football-sim-27/docs/journal/Lernjournal Phase 0 - Projektstart.md („Ohne Filter landet alles im Spiel“, 511 Dateien)
      {
        art: "stolperstein",
        datum: "15. Nov. 2026",
        titel: "511 Dateien zu viel",
        text: "Ohne Filter packt Godot auch Tests und alte Berichte mit ins fertige Spiel. Eine Prüfung fand 511 Dateien, die dort nichts zu suchen haben. Sie läuft seitdem bei jedem Bau mit.",
        gelernt: "Eine neue Prüfung ist erst belegt, wenn sie einmal rot war.",
        bilder: [],
      },
      // Quelle: football-sim-27/docs/journal/Lernjournal Phase 0 - Projektstart.md (Builds für Mac und Windows, Phase 0 abgeschlossen); src/ enthält am 2026-12-29 nur die Hauptszene mit Titel
      {
        art: "aktuell",
        datum: "15. Nov. 2026",
        titel: "Startet auf Mac und Windows",
        text: "Noch ist nur ein Titel zu sehen, aber der Weg bis zum fertigen Programm steht: Jede übernommene Änderung wird automatisch für beide Systeme gebaut. Als Nächstes kommt die erste spielbare Fassung.",
        bilder: [],
      },
    ],
  },
};
