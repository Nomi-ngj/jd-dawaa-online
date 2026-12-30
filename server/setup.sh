#!/usr/bin/env bash
# One-time setup of a fresh Ubuntu server for the shop. Run as root, safe to run again:
#   bash setup.sh yourdomain.com            the shop's real address
#   bash setup.sh otherdomain.com temporary  a stand-in address, kept out of Google
# To move the shop to another address later, point that domain here and run it again with the new name.
set -Eeuo pipefail
DOMAIN="${1:-}"
[ "$(id -u)" = 0 ] || { echo "Run this as root."; exit 1; }
[[ "$DOMAIN" =~ ^([a-z0-9-]+\.)+[a-z]{2,}$ ]] || { echo "Usage: bash setup.sh yourdomain.com"; exit 1; }
case "${2:-}" in
  "") HIDE="" ;;
  temporary) HIDE='header X-Robots-Tag "noindex, nofollow"' ;;
  *) echo "The second word can only be: temporary"; exit 1 ;;
esac
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT=/srv/jd
export DEBIAN_FRONTEND=noninteractive

echo "1/7 Programs"
apt-get update -q
apt-get install -y -q git curl ca-certificates xz-utils python3 sudo ufw fail2ban unattended-upgrades caddy

echo "2/7 Node.js 22"
if [[ "$(/usr/local/bin/node -v 2>/dev/null || true)" != v22.* ]]; then
  arch=$(dpkg --print-architecture); [ "$arch" = amd64 ] && arch=x64
  t=$(mktemp -d)
  curl -fsSL https://nodejs.org/dist/latest-v22.x/SHASUMS256.txt -o "$t/sums"
  f=$(awk '{print $2}' "$t/sums" | grep "linux-$arch.tar.xz$")
  curl -fsSL "https://nodejs.org/dist/latest-v22.x/$f" -o "$t/$f"
  (cd "$t" && grep " $f$" sums | sha256sum -c -)
  tar -xJf "$t/$f" -C /usr/local --strip-components=1 --no-same-owner
  rm -rf "$t"
fi
node -v

echo "3/7 Spare memory for building"
if [ -z "$(swapon --show)" ]; then
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile >/dev/null && swapon /swapfile
  grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

echo "4/7 User and folders"
id jd >/dev/null 2>&1 || useradd --create-home --home-dir /home/jd --shell /bin/bash jd
install -d -o jd -g jd -m 750 $ROOT $ROOT/releases $ROOT/shared
install -d -o jd -g jd -m 700 $ROOT/shared/data $ROOT/shared/data/uploads $ROOT/shared/data/payment-proofs $ROOT/backups /home/jd/.ssh
tmp=$(mktemp)
if [ ! -f $ROOT/shared/.env ]; then
  echo "DATABASE_URL=file:./data/jd.db" > "$tmp"
  install -o jd -g jd -m 600 "$tmp" $ROOT/shared/.env
fi
install -m 755 "$HERE/jd-deploy" "$HERE/jd-backup" /usr/local/bin/
echo "jd ALL=(root) NOPASSWD: /usr/bin/systemctl restart jd.service" > "$tmp"
visudo -cqf "$tmp"
install -m 440 "$tmp" /etc/sudoers.d/jd
rm -f "$tmp"

echo "5/7 Services"
cat > /etc/systemd/system/jd.service <<UNIT
[Unit]
Description=JD Dawaa shop
After=network-online.target
Wants=network-online.target
[Service]
User=jd
WorkingDirectory=$ROOT/current
Environment=NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
# "localhost", not 127.0.0.1: Next compares this name with its own address when it answers "not found"
ExecStart=/usr/local/bin/node node_modules/next/dist/bin/next start -H localhost -p 3000
Restart=always
RestartSec=3
UMask=0077
NoNewPrivileges=yes
PrivateTmp=yes
ProtectSystem=strict
ProtectHome=yes
ReadWritePaths=$ROOT
[Install]
WantedBy=multi-user.target
UNIT
cat > /etc/systemd/system/jd-backup.service <<UNIT
[Unit]
Description=JD Dawaa daily backup
[Service]
Type=oneshot
User=jd
ExecStart=/usr/local/bin/jd-backup daily
UNIT
cat > /etc/systemd/system/jd-backup.timer <<UNIT
[Unit]
Description=JD Dawaa daily backup
[Timer]
OnCalendar=*-*-* 22:30:00 UTC
Persistent=true
[Install]
WantedBy=timers.target
UNIT
systemctl daemon-reload
systemctl enable -q jd.service jd-backup.timer
systemctl start jd-backup.timer
if [ -e $ROOT/current ]; then systemctl restart jd.service; fi

echo "6/7 Web address and https"
mkdir -p /etc/caddy/sites
# HTTP/3 is off: on some home and mobile connections in Pakistan its large packets get lost, and pages hang after the first one
cat > /etc/caddy/Caddyfile <<CADDY
{
	servers {
		protocols h1 h2
	}
}
import sites/*.caddy
CADDY
cat > /etc/caddy/sites/jd.caddy <<CADDY
$DOMAIN {
	encode zstd gzip
	header Alt-Svc clear
	$HIDE
	request_body {
		max_size 12MB
	}
	reverse_proxy localhost:3000
}
www.$DOMAIN {
	redir https://$DOMAIN{uri} permanent
}
CADDY
caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null
systemctl enable -q caddy
systemctl restart caddy

echo "7/7 Firewall and updates"
ufw allow OpenSSH >/dev/null
ufw allow 80/tcp >/dev/null
ufw allow 443/tcp >/dev/null
ufw --force enable >/dev/null
systemctl enable -q --now fail2ban
printf 'APT::Periodic::Update-Package-Lists "1";\nAPT::Periodic::Unattended-Upgrade "1";\n' > /etc/apt/apt.conf.d/20auto-upgrades
echo "Done. Next: the first update (sudo -u jd -H jd-deploy main), then setup-autoupdate.sh."
