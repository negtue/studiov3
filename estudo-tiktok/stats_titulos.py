import csv, re, statistics as st, sys
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
rows = list(csv.DictReader(open("metadados.csv", encoding="utf-8-sig")))
dur = {r["titulo"]: float(r["dur_s"].replace(",", ".")) for r in rows}
nesta = [t for t in dur if t.startswith("@aprendendocomvitinho1 Nesta cidade")]
outros = [t for t in dur if t not in nesta]
print("n", len(dur), "| Nesta cidade:", len(nesta), "| outros:", len(outros))
for nome, grupo in (("Nesta cidade", nesta), ("outros", outros)):
    d = [dur[t] for t in grupo]
    print(f"{nome}: mediana {st.median(d):.0f}s | min {min(d):.0f} | max {max(d):.0f} | <=100s {sum(1 for x in d if x<=100)}")
com_emoji = sum(1 for t in dur if re.search(r"[\U0001F000-\U0001FAFF\u2600-\u27BF]", t))
print("títulos com emoji:", com_emoji, "de", len(dur))
print("títulos com interrogação:", sum(1 for t in dur if "?" in t))
print("títulos com 'você':", sum(1 for t in dur if "você" in t.lower()))
print("títulos com número:", sum(1 for t in dur if re.search(r"\d", t)))
