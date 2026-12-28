#!/usr/bin/env bash
# Lets the shop send its own emails (order confirmations, sign-in codes) without an outside service. Run as root:
#   bash setup-mail.sh yourdomain.com
# It only SENDS: nothing outside this server can connect to it. It prints the DNS records the domain needs.
# Safe to run again; the signing key is kept.
set -Eeuo pipefail
DOMAIN="${1:-}"
[[ "$DOMAIN" =~ ^[a-z0-9.-]+\.[a-z]{2,}$ ]] || { echo "Usage: bash setup-mail.sh yourdomain.com"; exit 1; }
[ "$(id -u)" = 0 ] || { echo "Run this as root"; exit 1; }
SELECTOR=shop
KEYS="/etc/opendkim/keys/$DOMAIN"
export DEBIAN_FRONTEND=noninteractive

echo "postfix postfix/main_mailer_type select Internet Site
postfix postfix/mailname string $DOMAIN" | debconf-set-selections
apt-get update -q
apt-get install -y -q postfix opendkim opendkim-tools

# signs every email, so Gmail and others can check that it really comes from the shop
install -d -o opendkim -g opendkim -m 750 /etc/opendkim /etc/opendkim/keys "$KEYS"
[ -f "$KEYS/$SELECTOR.private" ] || opendkim-genkey -b 2048 -d "$DOMAIN" -s "$SELECTOR" -D "$KEYS"
chown -R opendkim:opendkim /etc/opendkim
chmod 600 "$KEYS/$SELECTOR.private"
cat > /etc/opendkim.conf <<CONF
Syslog yes
UserID opendkim
UMask 007
Mode s
Canonicalization relaxed/simple
OversignHeaders From
Domain $DOMAIN
Selector $SELECTOR
KeyFile $KEYS/$SELECTOR.private
Socket inet:8891@127.0.0.1
PidFile /run/opendkim/opendkim.pid
InternalHosts 127.0.0.1
CONF
systemctl enable -q opendkim
systemctl restart opendkim

postconf -e "myhostname = mail.$DOMAIN" "myorigin = $DOMAIN" "mydestination =" \
  "inet_interfaces = 127.0.0.1" "inet_protocols = ipv4" "mynetworks = 127.0.0.0/8" \
  "smtpd_relay_restrictions = permit_mynetworks, reject" "local_transport = error:this server does not receive mail" \
  "smtp_tls_security_level = may" "smtp_tls_CApath = /etc/ssl/certs" \
  "smtpd_milters = inet:127.0.0.1:8891" "non_smtpd_milters = inet:127.0.0.1:8891" "milter_default_action = tempfail" \
  "maximal_queue_lifetime = 1d" "bounce_queue_lifetime = 1h" "message_size_limit = 2000000" "disable_vrfy_command = yes"
systemctl enable -q postfix
systemctl restart postfix

IP=$(curl -4 -sf -m 10 https://api.ipify.org || hostname -I | awk '{print $1}')
echo
echo "Add these DNS records to $DOMAIN:"
echo "A    mail                      $IP"
echo "TXT  @                         v=spf1 ip4:$IP -all"
echo "TXT  $SELECTOR._domainkey           $(grep -o '"[^"]*"' "$KEYS/$SELECTOR.txt" | tr -d '"\n')"
echo "PTR of $IP (hosting panel):    mail.$DOMAIN"
