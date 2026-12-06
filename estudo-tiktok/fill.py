p="ESTUDO.md"
doc=open(p,encoding="utf-8").read()
tab=open("tabela.md",encoding="utf-8").read().strip()
doc=doc.replace("<!--TABELA64-->", tab)
open(p,"w",encoding="utf-8").write(doc)
print("ok", len(doc))
