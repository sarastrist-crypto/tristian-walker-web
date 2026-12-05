#!/usr/bin/env python3
"""Commercial v2 narration: Chris (ElevenLabs stock voice), eleven_v3, lively settings.
His name is spelled "Tristan" in the spoken text so it is said "Tris-tan", his own
pronunciation (December 5, 2026); the captions keep the real spelling. Every take is
transcribed back and must match the spoken text.   python3 v2/record.py [i ...]"""
import json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
LINES = json.load(open(os.path.join(HERE, 'lines.json')))
VOICE = 'iP95p4xoKVk53GoZ742B'
norm = lambda s: re.sub(r'[^a-z0-9 ]', '', re.sub(r'\[[^\]]*\]', '', s).lower().replace('-', ' ')).split()
def curl(a): return subprocess.run(['curl', '-s', '--max-time', '120', '-H', 'xi-api-key: proxy-injected'] + a, capture_output=True, check=True).stdout
bad = 0
for i in [int(a) for a in sys.argv[1:]] or range(len(LINES)):
    say = LINES[i]['say']; f = os.path.join(HERE, 'vo', f'{i:02d}.mp3')
    for attempt in range(3):
        body = json.dumps({'text': say, 'model_id': 'eleven_v3', 'voice_settings': {'stability': 0.3, 'similarity_boost': 0.8}})
        open(f, 'wb').write(curl(['-X', 'POST', f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_192', '-H', 'Content-Type: application/json', '-d', body]))
        heard = json.loads(curl(['-X', 'POST', 'https://api.elevenlabs.io/v1/speech-to-text', '-F', 'model_id=scribe_v1', '-F', f'file=@{f}']))['text']
        h = norm(heard.replace('5:00', 'five').replace('tristanwalker.com', 'tristan walker dot com'))
        if h == norm(say): break
    ok = h == norm(say); bad += not ok
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
    print('OK  ' if ok else 'DIFF', i, f'{d:.2f}s', '|', heard)
sys.exit(1 if bad else 0)
