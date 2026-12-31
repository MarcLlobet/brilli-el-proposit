#!/usr/bin/env bash
# Comprova els missatges dels commits d'un push. A les pull requests ja ho fa l'Action de semantic-git.
# Entorn: ABANS i ARA, els commits d'abans i de després del push.
set -euo pipefail

# En una branca nova o reescrita, ABANS no hi és: només es comprova l'últim commit.
if ! git cat-file -e "${ABANS:-}^{commit}" 2>/dev/null; then
  ABANS="$ARA~1"
fi

npx git-semantic check "$ABANS..$ARA"
