#!/bin/bash
# Installs the built APK on the running emulator and drives it with Maestro.
set -euo pipefail

flows=$PWD/tests/e2e/flows
results=$PWD/e2e-results
mkdir -p "$results"
# Packed, because flow names may contain characters that GitHub refuses in file names.
trap 'adb logcat -d -t 5000 > "$results/logcat.txt" || true; tar czf "$results.tar.gz" -C "$results" .' EXIT

# Carries on after a failure, so one run shows everything that is wrong.
failed=()
run() {
  local flow=$1; shift
  (cd "$results" && maestro test --debug-output "$results/debug/$flow" --flatten-debug-output "$@" "$flows/$flow.yaml") ||
    failed+=("$flow $*")
}
set_clock() { adb shell "su 0 date $1 && su 0 am broadcast -a android.intent.action.TIME_SET" > /dev/null; }

# A slow emulator's own "isn't responding" dialogs would cover the app.
adb shell settings put global hide_error_dialogs 1
adb shell settings put global auto_time 0
adb shell settings put system time_12_24 24
adb install -r till-*.apk

set_clock 030920002026.00 # 9 March 2026, 20:00
run 1-spend
run 2-count

run 3-before-payday
set_clock 031009002026.00
run 4-payday

run 5-reminder-on
adb shell input keyevent KEYCODE_HOME
set_clock 031021292026.40
adb shell cmd statusbar expand-notifications
run 6-reminder-tap

adb shell cmd uimode night yes
run looks -e LOOK=dark
adb shell cmd uimode night no
adb shell settings put system font_scale 1.8
run looks -e LOOK=large-text
adb shell settings put system font_scale 1.0
adb shell wm size 720x1280
adb shell wm density 320
run looks -e LOOK=small-phone
adb shell wm size reset
adb shell wm density reset
sleep 5

run pull

# A film of the animations, to look at by eye.
adb shell screenrecord --bit-rate 8000000 --time-limit 180 /sdcard/motion.mp4 &
run motion
adb shell pkill -INT screenrecord || true
wait || true
adb pull /sdcard/motion.mp4 "$results/motion.mp4"

# Starting cold, over and over, with Android's memory checker asked to run every time.
adb shell "su 0 setprop libc.debug.gwp_asan.process_sampling.app_default 1"
adb shell "su 0 setprop libc.debug.gwp_asan.sample_rate.app_default 1"
adb logcat -c
for start in $(seq 20); do
  adb shell am force-stop com.xlizer1.till
  adb shell am start -W -n com.xlizer1.till/.MainActivity > /dev/null
  sleep 3
  adb shell pidof com.xlizer1.till > /dev/null || failed+=("cold start $start")
done

if (( ${#failed[@]} )); then
  printf 'Failed: %s\n' "${failed[@]}"
  exit 1
fi
