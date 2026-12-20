#!/bin/sh
set -eu
mkdir -p .cache/voices public/audio
i=0
while IFS= read -r line; do
  i=$((i + 1))
  say -v Sinji -r "$((181 + 7 * (i % 5)))" -o ".cache/voices/$i.aiff" "$line"
  ffmpeg -y -nostdin -loglevel error -i ".cache/voices/$i.aiff" -af "highpass=f=116,lowpass=f=5700" -ar 24000 -ac 1 -c:a libopus -b:a 36k "public/audio/voice-$i.opus"
done <<'LINES'
唔該，一碗雲吞麵，多啲蔥，少啲油。
早晨呀，今日落雨，記得帶把遮呀。
兩碗魚蛋粉，仲有一碟菜心，唔該晒。
阿姐，坐低先啦，飲杯涼茶啦。
細路仔，慢慢行呀，地下好跣㗎。
聽日幾點開門呀？七點半呀，唔該。
等陣上天台收衫啦，好似就嚟落雨。
碰！三萬。到你啦，快啲出牌啦。
LINES
