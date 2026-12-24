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
X=(-c:v libx264 -profile:v high -crf 20 -preset slow -g 60 -keyint_min 60 -sc_threshold 0 -pix_fmt yuv420p -movflags +faststart -an)
L=$F/_rueck.txt; : > $L
for i in $(seq $N -1 1); do printf "file 'f_%05d.png'\nduration 0.0166667\n" $i >> $L; done
ffmpeg -y -loglevel error -framerate 60 -i $F/f_%05d.png $X $Z/vor.mp4
ffmpeg -y -loglevel error -framerate 60 -i $F/f_%05d.png -vf scale=1280:720:flags=lanczos $X $Z/vor-1280.mp4
ffmpeg -y -loglevel error -f concat -safe 0 -i $L -r 60 -fps_mode cfr $X $Z/rueck.mp4
ffmpeg -y -loglevel error -f concat -safe 0 -i $L -r 60 -fps_mode cfr -vf scale=1280:720:flags=lanczos $X $Z/rueck-1280.mp4
for v in vor vor-1280 rueck rueck-1280; do
  echo "$v: $(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 $Z/$v.mp4) Bilder, $(du -h $Z/$v.mp4 | cut -f1)"
done
