#!/bin/bash
# ============================================================================
# WiggleWaggle placeholder voice generator (macOS only)
# ----------------------------------------------------------------------------
# Reads voice-script.js (THE recording manifest) and renders every line as
# a smooth audio clip in audio/voice/ using the Mac's built-in speech
# engine. Re-run after editing any line:   ./generate-voice-clips.sh
#
# These are PLACEHOLDERS. For the real game voice, record a human (or a
# quality AI voice) reading the same lines and save over the same file
# names - voice-script.js doubles as the recording script.
#
# To change the placeholder voice or pace:
VOICE="Karen"     # try: say -v '?'   (Karen = warm Australian English)
RATE="160"        # words per minute; lower = slower storyteller pace
# ============================================================================
set -e
cd "$(dirname "$0")"

command -v say >/dev/null || { echo "This script needs macOS (the 'say' command)."; exit 1; }

node - <<'EOF' > /tmp/ww-voice-lines.txt
global.window = global;
eval(require('fs').readFileSync('voice-script.js', 'utf8'));
console.log(WW_VOICE_SCRIPT.map(l => l.file + '\t' + l.text.replace(/\s+/g, ' ').trim()).join('\n'));
EOF

count=0
while IFS=$'\t' read -r path text; do
  file=".${path%.*}.m4a"
  mkdir -p "$(dirname "$file")"
  say -v "$VOICE" -r "$RATE" -o "$file" --file-format=m4af --data-format=aac "$text"
  count=$((count + 1))
done < /tmp/ww-voice-lines.txt

echo "Done! $count clips written to audio/voice/."
