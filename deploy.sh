#!/usr/bin/env bash
# Install on an existing, owner-provisioned Sprites 2 instance. Keeps URL visibility unchanged.
set -euo pipefail
cd "$(dirname "$0")"
org=${1:?Usage: bash deploy.sh ORGANIZATION SPRITE}
name=${2:?Supply a dedicated fresh Sprite}
command -v fly >/dev/null
node --test demon.test.mjs
options=(-o "$org" -s "$name")
bundle=$(mktemp)
trap 'rm -f "$bundle"' EXIT
tar -cf "$bundle" public server.mjs package.json demon.test.mjs
chmod 0644 "$bundle"  # Only public release files. Fly preserves this mode on the root-owned copy.
fly sprites file push "${options[@]}" "$bundle" /tmp/deadline-demon.tar
fly sprites exec "${options[@]}" -- sh -lc '
  set -eu
  target=/home/sprite/deadline-demon
  if [ -e "$target" ]; then echo "Target exists. Use a clean Sprite or review the existing deployment first."; exit 1; fi
  node -e "if(parseInt(process.versions.node)<20)process.exit(1)"
  staging=$(mktemp -d /home/sprite/.deadline-demon-XXXXXXXX)
  tar -xf /tmp/deadline-demon.tar -C "$staging"
  cd "$staging"
  node --test demon.test.mjs
  node --input-type=module -e "import {triage} from \"./server.mjs\"; const r=await triage(); console.log(r.repo, r.tasks.length, \"issues via the Sprite connector\")"
  mv -T "$staging" "$target"
'
fly sprites services register "${options[@]}" http --port 8080 --cwd /home/sprite/deadline-demon --env PORT=8080 --env SPRITE_MODE=1 -- node /home/sprite/deadline-demon/server.mjs
fly sprites info -o "$org" "$name"
echo 'Verify the private URL and import source before sharing anything.'
