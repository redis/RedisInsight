#!/usr/bin/env bash
# Fails if any given RPM ships symlinks under /usr/lib/.build-id.
# Those links collide with other Electron RPMs that bundle identical binaries.
# Usage: scripts/verify-rpm-no-build-id.sh <file.rpm>...

set -u

if [ $# -eq 0 ]; then
  echo "Usage: $0 <file.rpm>..." >&2
  exit 2
fi

list_files() {
  if command -v rpm >/dev/null 2>&1; then
    rpm -qplv "$1"
  else
    bsdtar -tvf "$1"
  fi
}

failed=0
for rpm_file in "$@"; do
  if ! listing=$(list_files "$rpm_file"); then
    echo "FAIL: could not list the contents of $rpm_file" >&2
    failed=1
    continue
  fi
  links=$(echo "$listing" | grep '^l.*/usr/lib/\.build-id/' || true)
  if [ -n "$links" ]; then
    echo "FAIL: $rpm_file ships $(echo "$links" | wc -l | tr -d ' ') /usr/lib/.build-id links:"
    echo "$links" | head -20
    failed=1
  else
    echo "OK: $rpm_file ships no /usr/lib/.build-id links"
  fi
done

exit $failed
