p="ESTUDO.md"
d=open(p,encoding="utf-8").read()
d=d.replace('32 títulos começam com "Nesta cidade"','31 títulos começam com "Nesta cidade"')
d=d.replace('"Nesta cidade, [regra absurda]" em 32/64','"Nesta cidade, [regra absurda]" em 31/64')
open(p,"w",encoding="utf-8").write(d)
print("ok")
