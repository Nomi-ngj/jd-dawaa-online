import json, os, sys
ROOT="/home/claude/jd/"
def conv(path, group, label, keys, pairs, add_imports=()):
    """Apply exact replacements to a file and record its English texts under a group."""
    p=ROOT+path; s=open(p).read()
    for a,b in pairs:
        if a not in s:
            raise SystemExit(f"NOT FOUND in {path}:\n{a[:200]}")
        s=s.replace(a,b,1)
    for imp_old, imp_new in add_imports:
        if imp_old not in s: raise SystemExit(f"IMPORT anchor missing in {path}: {imp_old}")
        s=s.replace(imp_old, imp_new,1)
    open(p,'w').write(s)
    f=f"/tmp/ui/{group}.json"
    d=json.load(open(f)) if os.path.exists(f) else {"label":label,"texts":{}}
    for k,v in keys.items():
        if k in d["texts"] and d["texts"][k]!=v: raise SystemExit(f"key clash {k}")
        d["texts"][k]=v
    json.dump(d,open(f,"w"),ensure_ascii=False,indent=1)
    print("ok", path, len(keys))

import re as _re
def ttext(path, group, label, mapping, pairs=(), pre=()):
    """mapping: english -> key. Replaces JSX text, attributes and JS strings with t("key")."""
    p=ROOT+path; s=open(p).read()
    for a,b in pre:
        if a not in s: raise SystemExit(f"PRE NOT FOUND in {path}: {a[:120]}")
        s=s.replace(a,b,1)
    keys={}
    for eng,key in mapping.items():
        jsx=eng.replace("'","&apos;")
        done=False
        for c in (jsx,eng):
            esc=_re.escape(c)
            # attribute="text"
            s2,n=_re.subn(r'(\s[a-zA-Z-]+)="'+esc+'"', lambda m: m.group(1)+'={t("'+key+'")}', s)
            if n: s=s2; done=True
            # >text<   (allow whitespace/newlines)
            s2,n=_re.subn(r'>(\s*)'+esc+r'(\s*)<', lambda m: '>'+m.group(1)+'{t("'+key+'")}'+m.group(2)+'<', s)
            if n: s=s2; done=True
            # "text" in JS
            s2,n=_re.subn(r'"'+esc+'"', 't("'+key+'")', s)
            if n: s=s2; done=True
            # JSX text followed by an element e.g. "> Text <Icon" or "/> Text</"
            s2,n=_re.subn(r'(/?>\s*)'+esc+r'(\s*</)', lambda m: m.group(1)+'{t("'+key+'")}'+m.group(2), s)
            if n: s=s2; done=True
        if not done: raise SystemExit(f"TEXT NOT FOUND in {path}: {eng[:100]}")
        keys[key]=eng
    for a,b in pairs:
        if a not in s: raise SystemExit(f"NOT FOUND in {path}: {a[:150]}")
        s=s.replace(a,b,1)
    open(p,'w').write(s)
    f=f"/tmp/ui/{group}.json"
    d=json.load(open(f)) if os.path.exists(f) else {"label":label,"texts":{}}
    for k,v in keys.items():
        if k in d["texts"] and d["texts"][k]!=v: raise SystemExit(f"key clash {k}: {d['texts'][k]!r} vs {v!r}")
        d["texts"][k]=v
    json.dump(d,open(f,"w"),ensure_ascii=False,indent=1)
    print("ok",path,len(keys))
