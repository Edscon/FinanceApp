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
if __name__ == '__main__':
    M = mapa(); L = sys.argv[1:]
    if L == ['llista']: print(' '.join(M)); sys.exit()
    for n in (list(M) if L == ['tot'] else L): m, v = M[n]; importlib.import_module(m).fes(v).fes(n)
