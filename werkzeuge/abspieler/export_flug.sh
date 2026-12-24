#!/bin/zsh
# Bringt den Flug B6 in die Seite (Plan docs/plaene/2026-12-23-stadt-in-src.md, Aufgabe 1):
# - src/flug/flug.json (Halte, Ausschnitt, Ecken der Overlay-Flaechen) ueber export_flug.py
# - public/flug/{vor,rueck,vor-1280,rueck-1280}.mp4 aus den Render-Bildern (nicht versioniert, ADR 0011)
# - public/flug/halt/<halt>.webp aus den Haltbildern des Mocks (versioniert)
# Schluesselbild alle 60 Bilder (GOP 60), damit Spruenge und Rueckwaertsfahrt schnell anlaufen (wie videos.sh).
# Aufruf: zsh werkzeuge/abspieler/export_flug.sh
setopt err_exit
PF=/Users/matthias/claude-ecosystem/projects/portfolio
F=$PF/werkzeuge/stadt/ausgabe/flug_b6
Z=$PF/public/flug
HALTBILDER=$PF/docs/mocks/2026-12-21-flug-b6
mkdir -p $Z/halt

python3 -I ${0:A:h}/export_flug.py

# Haltbilder: Name im Mock nach Quellbild (f_0029.webp), hier nach Halt (quiz-poker.webp)
python3 -I -c "import json; [print(s['id'], s['frame']) for s in json.load(open('$F/fahrt.json'))['stops'] if not s['id'].startswith('ch-')]" |
  while read id frame; do cp $HALTBILDER/f_$(printf '%04d' $frame).webp $Z/halt/$id.webp; done
echo "Haltbilder: $(ls $Z/halt | wc -l | tr -d ' ')"

N=$(ls $F | grep -c '^f_.*png$')
# -crf: 20 fuer 1600 px, 24 fuer die 1280er-Videos am Handy (Ladezeit, gemessen am 2026-12-24, Tool-Notiz Cloudflare Workers)
X=(-c:v libx264 -profile:v high -preset slow -g 60 -keyint_min 60 -sc_threshold 0 -pix_fmt yuv420p -movflags +faststart -an)
# Rueckwaerts: Bildfolge per Symlink umgekehrt nummerieren. Der fruehere Weg ueber concat mit gerundeten Dauern
# ergab 1995 statt 1993 Bilder (zwei doppelte am Anfang), das Video lag dann 2 Bilder neben der Rechnung.
R=$F/_rueck; rm -rf $R; mkdir $R
for i in $(seq 1 $N); do ln -s $F/f_$(printf '%05d' $((N + 1 - i))).png $R/f_$(printf '%05d' $i).png; done
ffmpeg -y -loglevel error -framerate 60 -i $F/f_%05d.png $X -crf 20 $Z/vor.mp4
ffmpeg -y -loglevel error -framerate 60 -i $F/f_%05d.png -vf scale=1280:720:flags=lanczos $X -crf 24 $Z/vor-1280.mp4
ffmpeg -y -loglevel error -framerate 60 -i $R/f_%05d.png $X -crf 20 $Z/rueck.mp4
ffmpeg -y -loglevel error -framerate 60 -i $R/f_%05d.png -vf scale=1280:720:flags=lanczos $X -crf 24 $Z/rueck-1280.mp4
for v in vor vor-1280 rueck rueck-1280; do
  B=$(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 $Z/$v.mp4)
  echo "$v: $B Bilder, $(du -h $Z/$v.mp4 | cut -f1)"
  [ "$B" -eq "$N" ] || { echo "FEHLER: $v hat $B statt $N Bilder"; exit 1; }
done
