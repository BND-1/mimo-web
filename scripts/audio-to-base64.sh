#!/bin/bash
# 将音频文件转换为 base64 data URL 格式，用于 MiMo TTS voiceclone
# 用法: ./scripts/audio-to-base64.sh <音频文件路径>
# 支持格式: wav, mp3
# 输出: 可直接用于 audio.voice 字段的 data URL

if [ -z "$1" ]; then
  echo "用法: $0 <音频文件路径>"
  echo "支持: .wav .mp3"
  echo "输出: data:audio/wav;base64,... 或 data:audio/mpeg;base64,..."
  exit 1
fi

FILE="$1"

if [ ! -f "$FILE" ]; then
  echo "错误: 文件不存在: $FILE"
  exit 1
fi

EXT="${FILE##*.}"
case "$EXT" in
  wav) MIME="audio/wav" ;;
  mp3) MIME="audio/mpeg" ;;
  *) echo "错误: 不支持的格式 .$EXT，仅支持 wav/mp3"; exit 1 ;;
esac

SIZE=$(wc -c < "$FILE" | tr -d ' ')
SIZE_KB=$((SIZE / 1024))

if [ "$SIZE_KB" -gt 10240 ]; then
  echo "警告: 文件大小 ${SIZE_KB}KB 超过 10MB 限制，可能上传失败"
fi

echo "文件: $FILE"
echo "大小: ${SIZE_KB}KB"
echo "格式: $MIME"
echo ""
echo "=== 复制以下内容到 src/api/mimo.js 的 CLONED_VOICES.refAudio ==="
echo ""
B64=$(base64 -i "$FILE" | tr -d '\n')
echo "data:${MIME};base64,${B64}"
