#!/usr/bin/env bash
# Prépare une illustration de sport (fond blanc) pour le fond du site :
# rognage, fond blanc -> transparence progressive, redimension, webp.
#
# Usage : scripts/sport-illustration.sh <image-source> <nom>
#   ex.   scripts/sport-illustration.sh ~/Téléchargements/rugby.png rugby
# Sortie : public/images/sports/<nom>.webp
# Ensuite : ajouter "<nom>.webp" dans SPORTS (src/app/components/SportsBackdrop.tsx).
#
# Requiert ImageMagick 7 (commande `magick`).

set -euo pipefail

if [ $# -ne 2 ]; then
  echo "Usage : $0 <image-source> <nom>" >&2
  exit 1
fi

src="$1"
name="$2"
root="$(cd "$(dirname "$0")/.." && pwd)"
out="$root/public/images/sports/$name.webp"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

# 1. rognage du blanc autour + petite marge
magick "$src" -alpha off -fuzz 4% -trim +repage \
  -bordercolor white -border 20 "$tmp/base.png"

# 2. opacité = "non-blancheur" du pixel : 1 - min(R,G,B), seuil 3 % contre le bruit du fond
magick "$tmp/base.png" -fx 'min(min(u.r,u.g),u.b)' -colorspace Gray \
  -negate -level 3%,100% "$tmp/alpha.png"

# 3. couleur "dé-blanchie" pour que le rendu sur fond clair reste identique : c' = 1 - (1-c)/a
magick "$tmp/base.png" "$tmp/alpha.png" -fx '1-(1-u)/max(v,0.004)' -clamp "$tmp/color.png"

# 4. assemblage + redimension + webp
magick "$tmp/color.png" "$tmp/alpha.png" -alpha off -compose CopyOpacity -composite \
  -resize 700x700\> -quality 78 -define webp:alpha-quality=80 "$out"

magick identify -format "OK : %f  %wx%h  %b\n" "$out"
echo "Ajoute \"$name.webp\" dans SPORTS (src/app/components/SportsBackdrop.tsx)."
