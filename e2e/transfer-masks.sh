#!/bin/bash
# Transfer masked areas from old base images onto newly generated ones.
#
# When you regenerate base images with prepareBaseImage=true, the new screenshots
# capture the full page as-is. The old base images have pure-red (#FF0000) areas
# painted over dynamic content (dates, user names, etc.). This script copies exactly
# those pixels onto the new images so ResembleHelper's ignoreAreasColoredWith
# continues to work. All other pixels of the new images stay untouched.
#
# Images whose dimensions changed are left unmasked, because the old positions can
# no longer be trusted. They are listed at the end and the script exits with 1.
#
# With --check, no image is modified. The script compares the masked areas of the old
# and new images instead and exits with 1 if any of them differ.
#
# Usage: bash e2e/transfer-masks.sh [--check] [path-to-old-base-images]
# See e2e/BASE_IMAGES.md for the backup and the other steps.

set -euo pipefail

NEW_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/output/base"
CHECK=false
if [ "${1:-}" = "--check" ]; then
  CHECK=true
  shift
fi
OLD_DIR="${1:-/tmp/old-base-images}"
RED='#FF0000'

if [ ! -d "$OLD_DIR" ]; then
  echo "ERROR: Old base images directory not found: $OLD_DIR"
  echo "Usage: $0 [--check] [path-to-old-base-images]"
  exit 1
fi

# ImageMagick 7 ships "magick", ImageMagick 6 only "convert"
if command -v magick > /dev/null; then IM=magick; else IM=convert; fi

tmp_dir=$(mktemp -d)
trap 'rm -rf "$tmp_dir"' EXIT

# Writes an image that is white where $1 is exactly red and black everywhere else
write_mask() {
  "$IM" "$1" -alpha off -fill black +opaque "$RED" -fill white -opaque "$RED" "$2"
}

size_of() {
  "$IM" "$1" -format '%wx%h' info:
}

# Prints how many pixels are white in $1 but not in $2
count_only_in_first() {
  "$IM" "$1" \( "$2" -negate \) -compose multiply -composite -precision 12 -format '%[fx:round(mean*w*h)]' info:
}

if $CHECK; then
  same=0
  different=()
  for new_img in "$NEW_DIR"/*.png; do
    name=$(basename "$new_img")
    old_img="$OLD_DIR/$name"

    if [ ! -f "$old_img" ]; then
      echo "  SKIP  $name (no old image found)"
      continue
    fi

    old_size=$(size_of "$old_img")
    new_size=$(size_of "$new_img")
    if [ "$old_size" != "$new_size" ]; then
      echo "  SIZE  $name ($old_size -> $new_size, not compared)"
      different+=("$name")
      continue
    fi

    write_mask "$old_img" "$tmp_dir/old.png"
    write_mask "$new_img" "$tmp_dir/new.png"
    added=$(count_only_in_first "$tmp_dir/new.png" "$tmp_dir/old.png")
    removed=$(count_only_in_first "$tmp_dir/old.png" "$tmp_dir/new.png")
    if [ "$added" = "0" ] && [ "$removed" = "0" ]; then
      same=$((same + 1))
    else
      echo "  DIFF  $name ($added pixels added, $removed removed)"
      different+=("$name")
    fi
  done

  echo ""
  echo "Done: $same with identical masked areas, ${#different[@]} different."
  if [ "$same" -eq 0 ] && [ "${#different[@]}" -eq 0 ]; then
    echo "ERROR: nothing to compare, check the path: $OLD_DIR"
    exit 1
  fi
  [ "${#different[@]}" -eq 0 ] || exit 1
  exit 0
fi

masked=0
without_mask=0
unchanged=0
mismatched=()

for new_img in "$NEW_DIR"/*.png; do
  name=$(basename "$new_img")
  old_img="$OLD_DIR/$name"

  if [ ! -f "$old_img" ]; then
    echo "  SKIP  $name (no old image found)"
    continue
  fi

  mask="$tmp_dir/mask.png"
  write_mask "$old_img" "$mask"

  if [ "$("$IM" "$mask" -format '%[fx:maxima]' info:)" = "0" ]; then
    echo "  OK    $name (no masked area)"
    without_mask=$((without_mask + 1))
    continue
  fi

  # Not regenerated, so the masked area is already there
  if cmp -s "$old_img" "$new_img"; then
    echo "  SAME  $name (not regenerated)"
    unchanged=$((unchanged + 1))
    continue
  fi

  old_size=$(size_of "$old_img")
  new_size=$(size_of "$new_img")
  if [ "$old_size" != "$new_size" ]; then
    echo "  SIZE  $name ($old_size -> $new_size, not masked)"
    mismatched+=("$name")
    continue
  fi

  # Without -colorspace sRGB, the red would turn grey on a greyscale image
  "$IM" "$new_img" -colorspace sRGB \( -size "$new_size" "xc:$RED" \) "$mask" -composite "$tmp_dir/result.png"
  cp "$tmp_dir/result.png" "$new_img"
  echo "  MASK  $name"
  masked=$((masked + 1))
done

echo ""
echo "Done: $masked masked, $without_mask without a masked area, $unchanged masked but not regenerated, ${#mismatched[@]} left unmasked (changed dimensions)."

if [ "${#mismatched[@]}" -gt 0 ]; then
  echo "ERROR: mask these images by hand: ${mismatched[*]}"
  exit 1
fi
