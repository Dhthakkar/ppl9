#!/bin/bash
set -e
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
cd "/Users/dhruvthakkar/Desktop/PPL/ppl9"

echo "=== 1. Checking GitHub login ==="
gh auth status

echo "=== 2. Creating public repo ppl9 and pushing code ==="
if ! git remote get-url origin >/dev/null 2>&1; then
  gh repo create ppl9 --public --source=. --remote=origin --push --description "Parker Premier League Season 9 (PPL 09)"
else
  git push -u origin main
fi

echo "=== 3. Enabling GitHub Pages (GitHub Actions) ==="
gh api -X POST repos/Dhthakkar/ppl9/pages -f build_type=workflow || gh api -X PUT repos/Dhthakkar/ppl9/pages -f build_type=workflow || true

echo "=== 4. Triggering GitHub Pages deploy ==="
gh workflow run deploy.yml || true

echo ""
echo "=== All done! Live site will be ready in ~60 seconds ==="
gh api repos/Dhthakkar/ppl9/pages --jq '.html_url' || true
read -p "Press Enter to close..."
