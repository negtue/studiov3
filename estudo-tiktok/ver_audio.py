import json,sys
sys.stdout.reconfigure(encoding="utf-8",errors="replace")
d=json.load(open(r"C:\Users\adeni\Desktop\studiov3\estudo-tiktok\analise\metricas_visual.json",encoding="utf-8"))
for k,v in d.items():
    if v.get("lufs") is not None:
        print(f"{v['duracao_s']:6.1f}s  lufs={v['lufs']:6.1f}  piso={v.get('piso_db_p5')}  musica={v.get('musica_continua')}  pausas={v.get('pausas_025')}  {k[26:70]}")
