---
titel: "ADR 0008: Stil B6 – Miniatur-Stadt mit Lichtsäulen an den Projekthäusern"
status: ersetzt durch ADR 0012
erstellt: 2026-12-23
tags: [adr, architektur, grafik]
---

# ADR (Architecture Decision Record) 0008: Stil B6 – Miniatur-Stadt mit Lichtsäulen an den Projekthäusern

## Kontext

Die Stadt aus [[projects/portfolio/docs/adr/0007-vorgerenderter-flug-durch-3d-stadt|ADR 0007]] braucht einen Stil.
Vorbild ist eine Großstadt wie New York oder Singapur, mit einem Platz wie dem Times Square und einer Arena. Drei
Anläufe in Richtung Fotorealismus wurden abgelehnt: Look 2 und Look 3 wirkten „viel zu sehr KI-generiert“ (Gebäude
wie Klötze, zu sauber, Werbetafeln und Komposition), und auch eine Probe mit echten, frei lizenzierten 3D-Modellen
war nicht realistisch genug. Hochwertige freie Hochhaus-Modelle sind zudem meist echte Wahrzeichen, die nach
Architekturprinzip 3 ausscheiden.

## Entscheidung

- **Stil B Miniatur:** Die Stadt sieht aus wie ein Architekturmodell, fotografiert mit Tilt-Shift. Die Unschärfe
  entsteht echt aus dem Maßstab (etwa 1:500 aus 1,2 m Abstand). Sie darf künstlich wirken, soll aber eine möglichst
  realistische Stadt bleiben.
- **Projekthäuser hervorgehoben, aber nicht verspielt:** Bronze-Lamellen an der Fassade statt Signalfarbe (Orange
  war „zu verspielt“). Dazu je Projekthaus **zwei senkrechte, schmale Lichtsäulen**, die von unten wie Scheinwerfer
  nach oben strahlen. Die Gebäude selbst leuchten nicht.
- **Alles prozedural im Skript:** keine fremden Modelle, keine echten Gebäude, Marken oder Figuren aus Spielen.
  Einzige fremde Datei ist die Schrift Inter, die Blender mitliefert (SIL Open Font License).
- Renderweg: Cycles auf der GPU, 16 Samples, Entrauschen mit OpenImageDenoise, Einzelheiten in
  `werkzeuge/stadt/README.md`.

## Alternativen

- **Fotorealismus mit eigenen Gebäuden (Look 2, Look 3):** als KI-generiert abgelehnt.
- **Echte 3D-Modelle aus CC0- und CC-BY-Quellen:** Probe-Straßenzug abgelehnt, die guten Modelle sind meist echte
  Wahrzeichen. Hätte außerdem eine Seite mit Namensnennungen gebraucht.
- **Projekthäuser in kräftigem Orange (Stil B, erste Fassung):** zu verspielt.
- **Gebäude anstrahlen oder selbst leuchten lassen (H1):** gewünscht waren Scheinwerfer, die nach oben zeigen.
- **Drei oder schräge Lichtsäulen:** „weniger und senkrecht“ gewählt.

## Konsequenzen

- Ohne fremde Modelle entfällt vorerst eine Seite mit Namensnennungen für 3D-Modelle. Kommt ein CC-BY-Modell dazu,
  braucht es Lizenz und Quelle in `docs/` und auf der Seite (Projektvision, Abschnitt „Auftritt“).
- Die Lichtsäulen sind nur für die Kamera sichtbar und werden nah an der Kamera ausgeblendet (unter 25 m
  unsichtbar, ab 80 m voll), sonst ziehen sie in Übergängen als breite weiße Schleier durchs Bild.
- Mocks der Stilrunden liegen in `docs/mocks/` (`2026-12-13-look2` bis `2026-12-21-stil-b6`).
