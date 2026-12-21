import json,glob,os
ORDER=["header","footer","common","theme","sections","forms","errors","product_card","cart","package","shop","product_page","checkout"]
files={os.path.basename(f)[:-5]:json.load(open(f)) for f in glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)),"ui","*.json"))}
order=[k for k in ORDER if k in files]+sorted(k for k in files if k not in ORDER)
seen={}
for g in order:
    for k in files[g]["texts"]:
        if k in seen and seen[k][1]!=files[g]["texts"][k]: raise SystemExit(f"clash {k} in {g} and {seen[k][0]}")
        seen[k]=(g,files[g]["texts"][k])
out=['/** Words in the design, by group. Keys are English in snake_case; values are the English text.',' *  Translations are kept per language in the database (Admin → Translations). Generated from the page files. */','export const UI_GROUPS: { id: string; label: string; texts: Record<string, string> }[] = [']
used=set()
for g in order:
    texts={k:v for k,v in files[g]["texts"].items() if k not in used}
    used.update(texts)
    out.append(f'  {{ id: {json.dumps(g)}, label: {json.dumps(files[g]["label"])}, texts: {json.dumps(texts, ensure_ascii=False, indent=4)} }},')
out.append('];')
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","src","lib","i18n","ui.ts"),"w").write("\n".join(out)+"\n")
print(len(seen),"keys in",len(order),"groups")
