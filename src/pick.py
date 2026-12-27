import json,re,random
exec(open('build.py').read().split("data='const W=")[0])
random.seed(7)
easy=tier[10]
def base_ok(b): return not (b.endswith('s') or b.endswith('ed') or b.endswith('er') or b.endswith('ly'))
skip=set('the and for are but not you all any can her was one our out his has him how its who did yes per via etc'.split())
cands=[b for b in bases if base_ok(b) and b in easy]
random.shuffle(cands)
P=[];used=set()
for b in cands:
    subs=[w for w in sorted(easy) if w!=b and fits(w,b) and w not in skip and not (w.endswith('s') and w[:-1] in alls)]
    if len(subs)<5 or b in used: continue
    subs.sort(key=lambda w:(w not in used,random.random()))  # reuse words to keep the clue list short
    pick=subs[:5]; P.append([b]+sorted(pick,key=len)); used|=set(pick)|{b}
    if len(P)==60: break
print(len(P),len(used))
json.dump(P,open('puzzles.json','w'))
print(' '.join(sorted(used)))
