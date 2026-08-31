#!/usr/bin/env bash
# Push main the moment a signature is actually obtainable.
#
# The previous version polled `ssh-add -l` against the DEFAULT agent
# ($SSH_AUTH_SOCK = /run/user/1000/openssh_agent), which has no identities and
# never will — so it could never have fired. The keys live in the 1Password
# agent, and GitHub accepts ncor_git from it; the only thing missing is a
# signature, which 1Password withholds while the vault is locked.
#
# So: stop inspecting agents and just attempt the push. It costs one failed
# handshake every few minutes and succeeds the instant the vault is unlocked.
set -uo pipefail
REPO=/home/ncorriveau/dev/enrichment
LOG="$REPO/.coldframe/push.log"
SOCK=/home/ncorriveau/.1password/agent.sock
cd "$REPO" || exit 1
say(){ printf '[%s] %s\n' "$(date +%H:%M:%S)" "$*" >>"$LOG"; }

say "armed — will retry the push every 3m for 7 days"
for _ in $(seq 1 3360); do
  ahead=$(git rev-list --count origin/main..main 2>/dev/null || echo 0)
  if [ "$ahead" -gt 0 ] && [ -z "$(git status --porcelain)" ]; then
    if GIT_SSH_COMMAND="ssh -o IdentityAgent=$SOCK -o IdentitiesOnly=no -o BatchMode=yes" \
       timeout 120 git push origin main >>"$LOG" 2>&1; then
      say "PUSHED $ahead commit(s) -> origin/main @ $(git rev-parse --short main)"
      exit 0
    fi
  elif [ "$ahead" -eq 0 ]; then
    say "nothing to push"; exit 0
  fi
  sleep 180
done
say "gave up after 7 days"
