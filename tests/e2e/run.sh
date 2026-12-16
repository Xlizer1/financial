#!/bin/bash
# Installs the built APK on the running emulator and drives it with Maestro.
set -euo pipefail

results=$PWD/e2e-results
mkdir -p "$results"
trap 'adb logcat -d -t 3000 > "$results/logcat.txt" || true' EXIT

# A slow emulator's own "isn't responding" dialogs would cover the app.
adb shell settings put global hide_error_dialogs 1
adb install -r till-*.apk
cd "$results"
maestro test --debug-output "$results/debug" --flatten-debug-output ../tests/e2e/flows
