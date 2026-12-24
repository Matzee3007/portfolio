import { stadtStarten } from "./flug/abspieler";

// Die Textliste steht schon in index.html (src/liste-vorab.ts), der Flug kommt hier dazu.
stadtStarten(document.body);

// Der Browser springt beim Laden zum Anker, bevor der Flug seine Höhe hat. Deshalb einen Takt später noch einmal.
if (location.hash.startsWith("#liste"))
  setTimeout(
    () => document.getElementById(location.hash.slice(1))?.scrollIntoView(),
    0,
  );
