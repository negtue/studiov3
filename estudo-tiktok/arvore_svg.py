import sys, xml.etree.ElementTree as ET
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
NS="{http://www.w3.org/2000/svg}"
for nome in ["guto-v5.svg","pai-guto-v5.svg","vo-dalva-v5.svg"]:
    print("###",nome)
    t=ET.parse(r"C:\studio ia\\"+nome).getroot()
    def walk(e,n=0):
        tag=e.tag.replace(NS,"") if isinstance(e.tag,str) else "?"
        if tag=="g":
            print("  "*n+f"g[{len(list(e))}] {e.get('transform','')}")
            for k in list(e): walk(k,n+1)
        elif tag in ("path","ellipse","circle","rect","defs"):
            print("  "*n+f"{tag} fill={e.get('fill','')}")
            for k in list(e): walk(k,n+1)
    for k in list(t): walk(k,1)
