#!/usr/bin/env bash
# Release a new version of clawd-friends.
#
#   ./scripts/release.sh "What changed"          # bumps 0.1.4 -> 0.1.5
#   ./scripts/release.sh "What changed" minor    # bumps 0.1.4 -> 0.2.0
#
# It bumps the version in .claude-plugin/plugin.json (Claude Code only offers an
# update when the version goes up), checks the mod, commits, pushes to GitHub,
# and updates the copy installed on this computer.
set -euo pipefail
cd "$(dirname "$0")/.."

msg="${1:?Usage: ./scripts/release.sh \"What changed\" [patch|minor|major]}"
part="${2:-patch}"

old=$(python3 -c "import json;print(json.load(open('.claude-plugin/plugin.json'))['version'])")
new=$(python3 - "$old" "$part" <<'PY'
import sys
major, minor, patch = map(int, sys.argv[1].split('.'))
part = sys.argv[2]
if part == 'major': major, minor, patch = major + 1, 0, 0
elif part == 'minor': minor, patch = minor + 1, 0
elif part == 'patch': patch += 1
else: sys.exit(f"unknown part: {part} (use patch, minor or major)")
print(f"{major}.{minor}.{patch}")
PY
)

python3 - "$new" <<'PY'
import json, sys
p = '.claude-plugin/plugin.json'
d = json.load(open(p)); d['version'] = sys.argv[1]
open(p, 'w').write(json.dumps(d, indent=2) + '\n')
PY
sed -i '' "s/^const VERSION = '.*'/const VERSION = '$new'/" hooks/register.tsx


claude plugin validate . | tail -1
git add -A
git commit -m "$msg (v$new)"
git push

# Update this computer's install from GitHub.
claude plugin marketplace update will-mods
claude plugin update clawd-friends@will-mods

echo "Released v$new. Restart Claude Code to see it."
