import os
import re
import sys

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

root = r"c:\Users\webmaster\Videos\RueRap"
songs_dir = os.path.join(root, "assets", "songs")
media_files = [
    f for f in os.listdir(songs_dir)
    if f.lower().endswith((".mp3", ".m4a", ".mp4"))
]

text = open(os.path.join(root, "data", "songs.js"), encoding="utf-8").read()
srcs = re.findall(r'src:\s*"([^"]+)"', text)
media_srcs = [os.path.basename(s) for s in srcs]
missing = [f for f in media_files if f not in media_srcs]

print("files:", len(media_files))
print("srcs:", len(srcs))
print("missing count:", len(missing))
for m in sorted(missing):
    print(m)
