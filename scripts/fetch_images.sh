#!/bin/bash
cd /home/z/my-project/scripts/img
fetch() {
  local name="$1"; local query="$2"; local count="$3"
  for attempt in 1 2 3; do
    z-ai image-search -q "$query" -c "$count" --gl us --no-rank > raw.out 2>/dev/null
    if grep -q '"success": true' raw.out 2>/dev/null; then
      awk 'p{print} /^\{/{print; p=1}' raw.out > "$name.json"
      echo "ok: $name"; return
    fi
    echo "retry $attempt: $name"; sleep 15
  done
  echo "FAILED: $name"
}
fetch steak "gourmet grilled steak plated fine dining dark" 4; sleep 6
fetch sushi "elegant sushi and sashimi platter premium" 4; sleep 6
fetch pasta "truffle pasta fine dining restaurant plating" 4; sleep 6
fetch dessert "chocolate dessert cake elegant dark moody plating" 4; sleep 6
fetch interior "luxury dark moody restaurant interior candlelight fine dining" 8; sleep 6
fetch tables "elegant table setting wine glasses candlelight restaurant" 5; sleep 6
fetch chef "professional chef plating dish dark kitchen" 4; sleep 6
fetch cocktail "signature cocktail dark moody bar drink" 3; sleep 6
fetch salmon "pan seared salmon asparagus fine dining plate" 3; sleep 6
fetch biryani "kacchi biryani rice dish garnished" 3; sleep 6
fetch appetizer "gourmet appetizer bruschetta starters plated fine" 4; sleep 6
fetch creme "creme brulee vanilla dessert elegant" 3; sleep 6
fetch lobster "grilled lobster seafood fine dining" 3; sleep 6
fetch burger "gourmet burger dark background restaurant" 3; sleep 6
fetch tandoori "tandoori chicken skewers grilled charcoal" 3; sleep 6
fetch salad "caesar salad gourmet plating" 3
echo "ALL DONE"
