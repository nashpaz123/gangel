#!/bin/bash
# Switch the Caddy document root to a retained Guardian Angel release.
set -euo pipefail
base=/srv/guardian-angel-demo
if [[ ${1:-} == list && $# == 1 ]]; then
    printf 'Active: %s\n' "$(basename "$(readlink -f "$base/current")")"
    find "$base/releases" -mindepth 1 -maxdepth 1 -type d -printf '%f\n' | sort -V
    exit
fi
if [[ $# != 2 || "$1" != switch || ! "$2" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
    printf 'Usage: %s list | switch vMAJOR.MINOR.PATCH\n' "$0" >&2
    exit 2
fi
release="$base/releases/$2"
for asset in index.html app.js style.css; do
    test -s "$release/$asset"
done
exec 9>"$base/.switch.lock"
flock 9
staging=$(mktemp -d "$base/.switch.XXXXXXXX")
trap 'rmdir "$staging"' EXIT
ln -s "$release" "$staging/current"
mv -Tf "$staging/current" "$base/current"
printf 'Serving %s\n' "$2"
