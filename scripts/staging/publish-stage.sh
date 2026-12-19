#!/usr/bin/env bash
set -euo pipefail
artifact="$1"
branch="collaudo-gioco-assets"
repo='marcoteghini1988-ai/test7'
: "${GITHUB_TOKEN:?}"
: "${GITHUB_SHA:?}"
if [[ "${GITHUB_REPOSITORY:-}" != "$repo" || "${GITHUB_REF:-}" != refs/heads/main ]]; then exit 1; fi
if [[ ! -s "$artifact/asset-map.json" || ! -s "$artifact/index.html" ]]; then exit 1; fi
stage="$(mktemp -d)"
trap 'rm -rf -- "$stage"' EXIT
cd "$stage"
git init -q
git config user.name 'Eclissi Stellare'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
remote="https://github.com/${repo}.git"
git remote add origin "$remote"
# Push a single fast-forward update. Never change main and never force-push.
previous="$(git ls-remote origin "refs/heads/$branch" | cut -f1)"
if [[ -n "$previous" ]]; then
    git fetch -q --depth=1 origin "refs/heads/$branch"
    git checkout -q --detach FETCH_HEAD
else
    git checkout -q --orphan "$branch"
fi
mkdir -p dist-stage
rsync -a --delete "$artifact/" dist-stage/
git add -f -A dist-stage
if ! git diff --cached --quiet; then git commit -qm "Collaudo Eclissi Stellare ${GITHUB_SHA:0:12}"; fi
sha="$(git rev-parse HEAD)"
auth="$(printf 'x-access-token:%s' "$GITHUB_TOKEN" | base64 -w0)"
echo "::add-mask::$auth"
git -c "http.extraHeader=Authorization: Basic $auth" push -q origin "HEAD:refs/heads/$branch"
actual="$(git ls-remote origin "refs/heads/$branch" | cut -f1)"
[[ "$actual" == "$sha" ]]
printf 'sha=%s\n' "$sha" >> "$GITHUB_OUTPUT"
