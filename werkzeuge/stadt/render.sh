#!/bin/zsh
# Rendert die Stadt-Szene mit einer Stilschicht. Ein Lauf = ein frischer Blender-Prozess.
#
#   zsh render.sh bilder              Standbilder (STILLS) mit Stil STIL
#   zsh render.sh flug AB BIS         Flugstueck-Bilder AB..BIS (von 120 bis zum Halt Quiz-Poker)
#   zsh render.sh ganz kontrolle      ganzer Flug B6: ein Bild je Halt und Uebergang, Strahlpruefung
#   zsh render.sh ganz render VON BIS ganzer Flug B6: Videobilder VON..BIS nach ausgabe/flug_b6/ (fortsetzbar)
#
# Umgebung (mit Vorgaben):
#   STIL=stil_b5.py     Stilschicht (stil_b5.py = B5, stil_b6.py = B6)
#   SSTUFE=2            Scheinwerfer-Stufe in stil_b5.py (1 dezent, 2 deutlich) | STRAHLEN=2|3 in stil_b6.py
#   NAME=S2             Prefix der Ausgabedateien
#   ODIR=bilder         Unterordner in ausgabe/
#   STILLS=totale:@totale,quiz:@quiz-poker,tor:@intro
#   PROZ=100            Aufloesung in Prozent von 1600x900
setopt err_exit
W=${0:A:h}; A=$W/ausgabe; mkdir -p $A
T=$W/teile
cat $T/1_kopf.py $T/2_knoten.py $T/3_material.py $T/4_geometrie.py $T/5_szene.py $T/6_stadt.py $W/kamera.py $T/8_render.py > $A/city.py
python3 -I -c "import ast,sys;ast.parse(open(sys.argv[1]).read())" $A/city.py
zsh $W/strom.sh
cd $A
ODIR=${ODIR:-bilder}; NAME=${NAME:-S2}; STIL=${STIL:-stil_b5.py}
export PERSIST=1 AUFWAERMEN=1 HERV=S STUFE=0 SSTUFE=${SSTUFE:-2} OUTDIR=$ODIR NFR=2400 GLATT=1 ENGINE=CYCLES SAMPLES=16 ADAPT=0.08 EXTRA=$W/$STIL
export VARIANTEN=$NAME:16:0.08:echt:${PROZ:-100}
if [[ $1 == ganz ]]; then
  # Ganzer Flug B6: Stil + flug.py, Text-Weg A, 8 Unterschritte je Quellbild, Randstrecken gekuerzt
  STIL=${STIL_FLUG:-stil_b6.py}   # der ganze Flug laeuft mit B6 (nicht mit der allgemeinen Vorgabe stil_b5.py)
  cat $W/$STIL $W/flug.py > $A/_stil_flug.py
  echo "STIL $STIL"
  export EXTRA=$A/_stil_flug.py STRAHLEN=${STRAHLEN:-2} TEXTWEG=A NFR=300 VM=8 RAND0=${RAND0:-28} RANDN=${RANDN:-40} VARIANTEN= STILLS=
  export FLUGMODUS=${2:-kontrolle} VON=${3:-1} BIS=${4:-1}
  LOG=$A/flug_b6_${FLUGMODUS}_${3:-0}.log
elif [[ $1 == flug ]]; then
  export FLUG=120 FLUG_AB=${2:-1} FLUG_BIS=${3:-120} STILLS=x:@totale VARIANTEN= AUFWAERMEN=1
  LOG=$A/${ODIR}_flug_${2:-1}.log
else
  export STILLS=${STILLS:-totale:@totale,quiz:@quiz-poker,tor:@intro}
  LOG=$A/${ODIR}_$NAME.log
fi
t0=$(date +%s)
caffeinate -i blender -b --factory-startup -P city.py -- info > $LOG 2>&1 || true
echo "LAUF $(( $(date +%s) - t0 ))s  Log: $LOG"
grep -h "STILL\|AUFBAU\|FLUG GESAMT\|RAND vorher\|HALT\|FAHRT\|STRAHL\|KEGEL\|KONTROLLE\|ABSCHNITT\|Traceback\|Error" $LOG | grep -v "Not freed" | head -45
pmset -g batt | sed -n 1,2p
