import json, os, sys
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
base=os.path.join(os.getcwd(),"analise","whisper")
for f in sorted(os.listdir(base)):
    d=json.load(open(os.path.join(base,f),encoding="utf-8"))
    print("###", f[25:-9])
    print("  ABRE:", " ".join(x[2] for x in d[:2]))
    print("  FECHA:", " ".join(x[2] for x in d[-2:]))
