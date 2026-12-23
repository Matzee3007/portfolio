#!/bin/zsh
# Videos vor/rueck (1600 und 1280) und Haltbilder fuer die Abspieler-Seite des Flugs B6.
# Schluesselbild alle 60 Bilder (GOP 60), damit Spruenge und Rueckwaertsfahrt schnell anlaufen.
setopt err_exit
PF=/Users/matthias/claude-ecosystem/projects/portfolio; F=$PF/werkzeuge/stadt/ausgabe/flug_b6; M=$PF/docs/mocks; NAME=2026-12-21-flug-b6
N=$(ls $F | grep -c '^f_.*png$'); echo "Bilder $N"
X=(-c:v libx264 -profile:v high -crf 20 -preset slow -g 60 -keyint_min 60 -sc_threshold 0 -pix_fmt yuv420p -movflags +faststart -an)
L=$F/_rueck.txt; : > $L; for i in $(seq $N -1 1); do printf "file 'f_%05d.png'\nduration 0.0166667\n" $i >> $L; done
ffmpeg -y -loglevel error -framerate 60 -i $F/f_%05d.png $X $M/$NAME-vor.mp4
ffmpeg -y -loglevel error -framerate 60 -i $F/f_%05d.png -vf scale=1280:720:flags=lanczos $X $M/$NAME-vor-1280.mp4
ffmpeg -y -loglevel error -f concat -safe 0 -i $L -r 60 -fps_mode cfr $X $M/$NAME-rueck.mp4
ffmpeg -y -loglevel error -f concat -safe 0 -i $L -r 60 -fps_mode cfr -vf scale=1280:720:flags=lanczos $X $M/$NAME-rueck-1280.mp4
for v in vor vor-1280 rueck rueck-1280; do echo "$v $(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 $M/$NAME-$v.mp4) Bilder, $(du -h $M/$NAME-$v.mp4 | cut -f1)"; done
Q=$(python3 -I -c "import json;print(' '.join(str(s['frame']) for s in json.load(open('$F/fahrt.json'))['stops'] if not s['id'].startswith('ch-')))")
blender -b --factory-startup --python ${0:A:h}/haltbilder.py -- $F $M/$NAME 8 ${=Q} 2>&1 | grep -c HALTBILD
