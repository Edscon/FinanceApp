# corre.py nom [nom…] | tot — fa els dibuixos que es demanen. Cada fig_*.py diu a NOMS quins dibuixos sap fer i amb quina variant.
import sys, glob, re, importlib, os
AQUI = os.path.dirname(os.path.abspath(__file__))
def mapa():
    M = {}
    for f in sorted(glob.glob(AQUI + '/fig_*.py')):
        m = re.search(r'^NOMS = (\{.*?\})', open(f).read(), re.M | re.S)
        if m:
            for k, v in eval(m[1]).items(): M[k] = (os.path.basename(f)[:-3], v)
    return M
def figura(n, M):
    # «rata_a» és la rata amb la postura d'atac de postures.py; «roc_f», el Roc quan rep un cop
    if n not in M and n[-2:] in ('_a', '_f'):
        p = importlib.import_module('postures'); f = (p.POSES if n[-1] == 'a' else p.FERITS)[n[:-2]]
        if not f.__code__.co_argcount: return f()
        m, v = M[n[:-2]]; g = importlib.import_module(m).fes(v); f(g); return g
    m, v = M[n]; return importlib.import_module(m).fes(v)
if __name__ == '__main__':
    M = mapa(); L = sys.argv[1:]
    if L == ['llista']: print(' '.join(M)); sys.exit()
    for n in (list(M) if L == ['tot'] else L): figura(n, M).fes(n)
