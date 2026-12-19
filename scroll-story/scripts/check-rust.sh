#!/usr/bin/env bash
# cargo check every main.rs the story shows, against anvil-ui.
# Usage: scripts/check-rust.sh            (anvil-ui from git)
#        ANVIL_PATH=../anvil-ui scripts/check-rust.sh   (a local clone)
# Needs Rust 1.98 or newer: gpui-macros 0.3 uses str::trim_prefix, which 1.97 stable rejects.
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
work="$(mktemp -d)"
NODE_NO_WARNINGS=1 node --experimental-strip-types "$here/scripts/dump-steps.ts" "$work/steps" >/dev/null
mkdir -p "$work/forge/src"
if [ -n "${ANVIL_PATH:-}" ]; then
  # pwd -W gives C:/... in Git Bash, where cargo can't read /c/...; elsewhere it fails and pwd is right.
  dep="anvil-ui = { path = \"$(cd "$ANVIL_PATH" && (pwd -W 2>/dev/null || pwd))\" }"
else dep='anvil-ui = { git = "https://github.com/anvil-gpui/anvil-ui" }'; fi
cat > "$work/forge/Cargo.toml" <<EOF
[package]
name = "forge"
version = "0.1.0"
edition = "2024"

[dependencies]
$dep
gpui = "0.3"
gpui_platform = "0.3"
EOF
fail=0
for f in "$work"/steps/*.rs; do
  cp "$f" "$work/forge/src/main.rs"
  if (cd "$work/forge" && cargo check --quiet 2>"$work/err.txt"); then
    echo "ok    $(basename "$f")"
  else
    echo "FAIL  $(basename "$f")"; grep -m5 '^error' "$work/err.txt" || true; fail=1
  fi
done
echo "temp crate: $work/forge"
exit $fail
