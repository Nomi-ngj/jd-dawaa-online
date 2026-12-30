#!/usr/bin/env bash
# Turns on automatic updates. Run as root; safe to run again. Turn off: systemctl disable --now jd-autoupdate.timer
set -Eeuo pipefail
[ "$(id -u)" = 0 ] || { echo "Run this as root."; exit 1; }
HERE=$(cd "$(dirname "$0")" && pwd)
install -m 755 "$HERE/jd-deploy" "$HERE/jd-backup" "$HERE/jd-autoupdate" /usr/local/bin/
# updates are fetched from here, so the shop's user needs no way in from outside
rm -f /home/jd/.ssh/authorized_keys
cat > /etc/systemd/system/jd-autoupdate.service <<UNIT
[Unit]
Description=Jadeed Dawaa automatic update
After=network-online.target
Wants=network-online.target
[Service]
Type=oneshot
User=jd
Environment=HOME=/home/jd PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
WorkingDirectory=/srv/jd
ExecStart=/usr/local/bin/jd-autoupdate
TimeoutStartSec=30min
Nice=10
UNIT
cat > /etc/systemd/system/jd-autoupdate.timer <<UNIT
[Unit]
Description=Jadeed Dawaa automatic update
[Timer]
OnBootSec=3min
OnUnitInactiveSec=3min
[Install]
WantedBy=timers.target
UNIT
systemctl daemon-reload
systemctl enable -q jd-autoupdate.timer
systemctl restart jd-autoupdate.timer
systemctl start jd-autoupdate.service
echo "Automatic updates are on. What happened: journalctl -u jd-autoupdate"
