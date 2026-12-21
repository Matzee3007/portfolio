#!/bin/zsh
# Strom-Pruefung vor jedem Render: am Netzteil oder Akku >= 50 %, sonst Exit 1.
b=$(pmset -g batt); p=$(echo "$b" | grep -o '[0-9]*%' | head -1 | tr -d %)
if echo "$b" | grep -q "AC Power" || [ "$p" -ge 50 ]; then echo "STROM ok: $(echo "$b" | sed -n 1p | cut -c1-40) $p%"; exit 0; fi
echo "STROM zu wenig: Akku $p% ohne Netzteil, nicht rendern"; exit 1
