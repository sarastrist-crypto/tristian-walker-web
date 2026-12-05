#!/usr/bin/env python3
"""Record Grace reading the "Update your phone" steps for this edition.

Uses the same recorder and voice settings as the CobbledWorks phone guides
(cobbled-works scripts/game-intros/build-intro-voice.py, Grace, Shortcut Climb's
calmer settings), so the new lines sound like every other step. Writes the mp3s
to scripts/games/overrides/phone/voice/ (laid over play/ by sync.mjs) and the
line-to-file map to scripts/games/additions/update-voice.json.

    python3 scripts/games/record-update-voice.py [path to cobbled-works]
"""
import importlib.util, json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
CW = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', '..', 'cobbled-works'))
spec = importlib.util.spec_from_file_location('iv', os.path.join(CW, 'scripts', 'game-intros', 'build-intro-voice.py'))
iv = importlib.util.module_from_spec(spec); spec.loader.exec_module(iv)
GRACE = 'NHRgOEwqx5WZNClv5sat'
ST = iv.GAME_SETTINGS['shortcuts']
lines = json.loads(subprocess.run(['node', '-e', "import('" + os.path.join(HERE, 'additions', 'update-move.mjs') + "').then(m => console.log(JSON.stringify(m.LINES)))"], capture_output=True, text=True, check=True).stdout)
folder = os.path.join(HERE, 'overrides', 'phone', 'voice'); os.makedirs(folder, exist_ok=True)
out, bad = {}, 0
for t in lines:
    _, _, f, how = iv.record(folder, GRACE, t, ST)
    if f: out[t] = os.path.basename(f); print(how, os.path.basename(f), '|', t)
    else: bad += 1; print('FAILED', how, '|', t)
for f in os.listdir(folder):  # drop recordings no step uses any more
    if f.endswith('.mp3') and f not in set(out.values()): os.remove(os.path.join(folder, f))
json.dump(out, open(os.path.join(HERE, 'additions', 'update-voice.json'), 'w'), indent=0, ensure_ascii=False, sort_keys=True)
print(len(out), 'recorded,', bad, 'failed')
sys.exit(1 if bad else 0)
