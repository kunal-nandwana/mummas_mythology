#!/bin/bash
# bash channel-art/shoot.sh  -> thumbnail-en.png, profile.png, banner.png
D="$(cd "$(dirname "$0")" && pwd)"; node "$D/build.js"
CH=/inner_container/opt/playwright/chromium_headless_shell-1232/chrome-headless-shell-linux64/chrome-headless-shell
shot(){ timeout 100 $CH --no-sandbox --disable-gpu --disable-dev-shm-usage --disable-crash-reporter --user-data-dir=/tmp/chp --hide-scrollbars --window-size=$2,$3 --virtual-time-budget=8000 --screenshot=$D/$4 "file://$D/compose.html?m=$1" 2>&1 | tail -1; }
shot thumb 1920 1080 thumbnail-en-full.png
shot profile 800 800 profile.png
shot banner 2560 1440 banner.png
