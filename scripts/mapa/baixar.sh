#!/usr/bin/env bash
# Baixa do OpenStreetMap (licença ODbL, creditada no mapa) o que o desenho usa. Uso: baixar.sh <pasta>
set -euo pipefail
cd "$1"
BB='(-30.28,-51.32,-29.92,-51.00)'
A='area["name"="Porto Alegre"]["admin_level"="8"]["boundary"="administrative"]->.a;'
baixar() {
  curl -sf -m 100 -A 'map-build-script/1.0' -o "$1.json" --data-urlencode "data=[out:json][timeout:90];$2" https://overpass-api.de/api/interpreter
}
baixar bairros "$A rel(area.a)[\"boundary\"=\"administrative\"][\"admin_level\"=\"10\"];out geom;" & p1=$!
baixar ruas "$A way(area.a)[\"highway\"~\"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified|living_street|pedestrian|(motorway|trunk|primary|secondary|tertiary)_link)\$\"];out tags geom qt;" & p2=$!
wait $p1; wait $p2
baixar verde "(wr[\"leisure\"~\"^(park|nature_reserve|garden|golf_course)\$\"]$BB;wr[\"landuse\"~\"^(forest|grass|meadow|cemetery|recreation_ground)\$\"]$BB;wr[\"natural\"~\"^(wood|scrub|wetland|grassland)\$\"]$BB;);out geom qt;" & p1=$!
baixar agua "(wr[\"natural\"=\"water\"]$BB;way[\"waterway\"~\"^(river|canal|stream)\$\"]$BB;wr[\"aeroway\"~\"^(aerodrome|runway)\$\"]$BB;);out geom qt;" & p2=$!
wait $p1; wait $p2
