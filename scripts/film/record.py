#!/usr/bin/env python3
"""Record the commercial's narration (Grace, the Starter Kit's own voice), one clip a line,
then transcribe each take back with Scribe and refuse any that does not match the script.
    python3 scripts/film/record.py [index ...]
"""
import json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'vo'); os.makedirs(OUT, exist_ok=True)
LINES = json.load(open(os.path.join(HERE, 'lines.json')))
VOICE = 'NHRgOEwqx5WZNClv5sat'
SET = {'stability': 0.5, 'similarity_boost': 0.8, 'style': 0.2, 'use_speaker_boost': True, 'speed': 1.0}
norm = lambda s: re.sub(r'[^a-z0-9 ]', '', s.lower().replace('-', ' ').replace('.com', ' com')).split()
def curl(args):
    return subprocess.run(['curl', '-s', '--max-time', '120', '-H', 'xi-api-key: proxy-injected'] + args, capture_output=True, check=True).stdout
which = [int(a) for a in sys.argv[1:]] or range(len(LINES))
bad = 0
for i in which:
    text = LINES[i]; f = os.path.join(OUT, f'{i:02d}.mp3')
    say = text.replace('tristianwalker.com', 'Tristian Walker dot com')
    body = json.dumps({'text': say, 'model_id': 'eleven_multilingual_v2', 'voice_settings': SET})
    audio = curl(['-X', 'POST', f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_192', '-H', 'Content-Type: application/json', '-d', body])
    if audio[:1] == b'{': print('ERROR', i, audio[:200]); bad += 1; continue
    open(f, 'wb').write(audio)
    heard = json.loads(curl(['-X', 'POST', 'https://api.elevenlabs.io/v1/speech-to-text', '-F', 'model_id=scribe_v1', '-F', f'file=@{f}']))['text']
    a, b = norm(say), norm(heard)
    ok = a == b
    if not ok: bad += 1
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
    print(('OK  ' if ok else 'DIFF'), i, f'{dur:.2f}s', '|', heard)
sys.exit(1 if bad else 0)
