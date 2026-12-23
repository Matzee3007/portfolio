#!/bin/zsh
# Rendert den ganzen Flug B6 in Abschnitten: erst ERSTER Bilder als Speichertest, dann je SCHRITT Bilder.
# Jeder Abschnitt ist ein frischer Blender-Prozess (render.sh), nacheinander, vorhandene Bilder werden uebersprungen.
# Ohne Netzteil und mit Akku unter 50 % wartet das Skript, bis der Strom wieder reicht.
#   zsh flug_lauf.sh            (fortsetzbar: einfach erneut starten)
W=${0:A:h}; D=$W/ausgabe/flug_b6; LOG=$W/ausgabe/flug_b6_lauf.log
N=${N:-1993}; ERSTER=${ERSTER:-120}; SCHRITT=${SCHRITT:-250}
mkdir -p $D
echo "START $(date '+%F %T') N=$N" >> $LOG
fehlt() { for i in $(seq $1 $2); do [ -s $D/$(printf f_%05d.png $i) ] || return 0; done; return 1; }
a=1
while [ $a -le $N ]; do
  [ $a -eq 1 ] && b=$ERSTER || b=$((a + SCHRITT - 1)); [ $b -gt $N ] && b=$N
  if fehlt $a $b; then
    until zsh $W/strom.sh > /dev/null; do echo "PAUSE Strom $(date +%H:%M) vor $a" >> $LOG; python3 -c 'import time; time.sleep(300)'; done
    for versuch in 1 2; do
      t=$(date +%s)
      zsh $W/render.sh ganz render $a $b > /dev/null 2>&1
      L=$W/ausgabe/flug_b6_render_$a.log
      grep -qi "out of memory" $L && echo "SPEICHER Abschnitt $a-$b Versuch $versuch: out of memory" >> $LOG
      cp $L $W/ausgabe/flug_b6_render_${a}_v$versuch.log
      echo "Abschnitt $a-$b Versuch $versuch: $(( $(date +%s) - t )) s, $(grep -h 'ABSCHNITT\|HALT Akku\|Traceback' $L | tr '\n' ' ') $(date '+%H:%M')" >> $LOG
      fehlt $a $b || break
    done
    fehlt $a $b && { echo "STOPP Abschnitt $a-$b unvollstaendig" >> $LOG; exit 4; }
  fi
  a=$((b + 1))
done
echo "FERTIG $(date '+%F %T')" >> $LOG
