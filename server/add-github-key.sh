#!/usr/bin/env bash
# Makes the key GitHub uses to update the shop. It can only start jd-deploy: no shell, no files, no other command.
# Running it again replaces the old key, so the old one stops working at once.
set -Eeuo pipefail
[ "$(id -u)" = 0 ] || { echo "Run this as root."; exit 1; }
t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
ssh-keygen -q -t ed25519 -N "" -C "github-updates" -f "$t/key"
install -d -o jd -g jd -m 700 /home/jd/.ssh
printf 'command="/usr/local/bin/jd-deploy",restrict %s\n' "$(cat "$t/key.pub")" > "$t/allowed"
install -o jd -g jd -m 600 "$t/allowed" /home/jd/.ssh/authorized_keys
echo "GitHub > Settings > Secrets and variables > Actions > New repository secret"
echo; echo "DEPLOY_KEY  (copy everything between the lines, then clear the screen)"
echo "--------"; cat "$t/key"; echo "--------"
echo; echo "DEPLOY_KNOWN_HOST"
echo "$(hostname -I | awk '{print $1}') $(cut -d' ' -f1,2 /etc/ssh/ssh_host_ed25519_key.pub)"
