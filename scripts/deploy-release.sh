#!/usr/bin/env bash
# Install a release of the site (from .github/workflows/release.yml) in the
# folder Apache serves for oer.dmd.psu.edu. Run it on the server.
#
#   ./deploy-release.sh /path/to/OER                         the latest release
#   ./deploy-release.sh /path/to/OER site-2026-12-15-163012  a given one (to go back)
#
# Get it once on the server:
#   curl -fsSLo ~/deploy-release.sh https://raw.githubusercontent.com/michael-collins/learning-materials-hax/main/scripts/deploy-release.sh && chmod +x ~/deploy-release.sh
#
# Needs curl and tar (and sha256sum or shasum); uses rsync if it's there.
# The folder's old files are replaced, so it only installs into a folder that
# is empty or already holds this site (its .oer-deploy file): never one with
# something else in it.
set -euo pipefail

REPO="michael-collins/learning-materials-hax"
DEST="${1:?usage: deploy-release.sh /path/to/OER [release-tag]}"
TAG="${2:-}"
DEST="${DEST%/}"

if [ -n "${OER_RELEASE_URL:-}" ]; then URL="$OER_RELEASE_URL"  # for testing
elif [ -n "$TAG" ]; then URL="https://github.com/$REPO/releases/download/$TAG"
else URL="https://github.com/$REPO/releases/latest/download"; fi

[ -d "$DEST" ] || { echo "no folder $DEST" >&2; exit 1; }
if [ ! -e "$DEST/.oer-deploy" ] && [ -n "$(ls -A "$DEST")" ]; then
  echo "$DEST has files this script didn't put there, so it won't install into it:" >&2
  echo "check the path; if it's right, empty the folder first." >&2
  exit 1
fi

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

echo "downloading ${TAG:-the latest release}"
curl -fSL --progress-bar -o "$WORK/oer-site.tar.gz" "$URL/oer-site.tar.gz"
curl -fsSL -o "$WORK/oer-site.tar.gz.sha256" "$URL/oer-site.tar.gz.sha256"
if command -v sha256sum >/dev/null; then (cd "$WORK" && sha256sum -c --quiet oer-site.tar.gz.sha256)
else (cd "$WORK" && shasum -a 256 -c --quiet oer-site.tar.gz.sha256); fi

mkdir "$WORK/site"
tar -xzf "$WORK/oer-site.tar.gz" -C "$WORK/site"
[ -f "$WORK/site/index.html" ] && [ -f "$WORK/site/.oer-deploy" ] || { echo "the download isn't a site release" >&2; exit 1; }
DOMAIN="$(sed -n 1p "$WORK/site/.oer-deploy")"
RELEASE="$(sed -n 2p "$WORK/site/.oer-deploy")"
WAS="$( [ -f "$DEST/.oer-deploy" ] && sed -n 2p "$DEST/.oer-deploy" || echo nothing)"

echo "installing $RELEASE in $DEST (was: $WAS)"
chmod -R u=rwX,go=rX "$WORK/site"
if command -v rsync >/dev/null; then
  rsync -rlc --delete "$WORK/site/" "$DEST/"
else
  find "$DEST" -mindepth 1 -delete
  cp -R "$WORK/site/." "$DEST/"
fi

# the home page alone says nothing (an empty folder's listing answers 200):
# the site.json the address serves must be the one just installed
status() { curl -s -o /dev/null -w '%{http_code}' --max-time 20 "$DOMAIN" || true; }
served() { curl -fsS --max-time 30 "${DOMAIN}site.json" 2>/dev/null | cmp -s - "$WORK/site/site.json"; }
CODE="$(status)"
if [ "$CODE" = 500 ] && [ -f "$DEST/.htaccess" ]; then
  echo "the home page answers 500: Apache doesn't allow this .htaccess here, so it comes off"
  rm "$DEST/.htaccess"
  CODE="$(status)"
fi
if [ "$CODE" = 200 ] && served; then echo "live at $DOMAIN ($RELEASE)"
elif [ "$CODE" = 200 ]; then
  echo "installed in $DEST, but $DOMAIN doesn't serve it (it still shows something else):" >&2
  echo "$DEST isn't the folder Apache serves for that address, or a cache is in the way." >&2
  exit 1
else echo "installed in $DEST, but $DOMAIN answers ${CODE:-nothing}: check the server" >&2; exit 1; fi
