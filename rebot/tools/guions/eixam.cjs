// L'Eixam, el mode sense rebots: la porta, la tria, la fornal, la pantalla plena, el viatge (el rellotge, el cap final, el tresor, el portal, el pas
// d'un mapa a l'altre, l'últim combat i el final), la partida desada, el Pantà i la Farga, els graus, el que passa a mitja partida, el tret de cada heroi, els artefactes que s'obren jugant, les proeses, el receptari,
// el mercader, les reaccions (la primera que es veu, la cadena, el que en diuen les cartes i cadascuna de les vint-i-una), i els cofres
// del camp: el primer, la ruleta, les troballes que es porten i l'apartat del receptari. I els altars, la pedra que crida, l'ídol i les coses que cauen.
// I com es veuen els enemics forts a mitja vida, i com entra, com canvia i com cau cada cap final.
//   node tools/play.cjs tools/guions/eixam.cjs "captura=porta" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=modes" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=principal&nou=1" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=ranquing&viatge=4,2&marques=21000,9000&herois=tots&heroi=arlequi" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=ranquing&viatge=2&idioma=es" 360 600 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=ranquing&viatge=4,2&marques=21000,9000&idioma=en&text=2" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=passar&mode=eixam&seed=3&fet=no&mercat=no&cofre=no&indret=no&temps=200&punts=4200&heroi=arlequi&herois=tots&arts=espurna:2,orbes:2,tall:1" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tria&mode=eixam&seed=3" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=mostres&mode=eixam&hp=40&fet=no&mercat=no&arts=orbes:2,tall:3,pedra:3,ganivet:3&reaccions=tots&temps=140&or=900&seed=3" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=mostres&mode=eixam&hp=40&fet=no&mercat=no&arts=orbes:2,tall:3,pedra:3,ganivet:3&reaccions=tots&temps=140&or=900&seed=4&idioma=es" 360 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=mostres&mode=eixam&hp=40&fet=no&mercat=no&arts=orbes:2,tall:3,pedra:3,ganivet:3&reaccions=tots&temps=140&or=900&seed=5&idioma=en&text=2&calma=1" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=pujades&mode=eixam&seed=3&hp=40&fet=no&mercat=no&arts=orbes:2,tall:3,pedra:3,ganivet:3&reaccions=tots&temps=140&or=900" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=pujades&mode=eixam&seed=4&hp=40&fet=no&mercat=no&arts=orbes:2,tall:3,pedra:3,ganivet:3&reaccions=tots&temps=140&or=900&idioma=es" 360 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=pujades&mode=eixam&seed=5&hp=40&fet=no&mercat=no&arts=orbes:2,tall:3,pedra:3,ganivet:3&reaccions=tots&temps=140&or=900&idioma=en&text=2&calma=1" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=fornal&mode=eixam&seed=3&arts=orbes:3,espurna:3,tall:3,pedra:3,oli:2&temps=200&fanals=2" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=plena&mode=eixam&seed=6&fusio=constellacio,volca,vendaval&arts=pic:2,botes:3&temps=262&fanals=4&nivell=26" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=cap&mode=eixam&seed=4&heroi=roc&herois=tots&fanals=4&cap=si&fusio=puny,fil,pluja&arts=martell:2,cor:3&nivell=30" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=rellotge&mode=eixam&seed=4&heroi=roc&herois=tots&temps=237&fanals=3&fusio=puny,fil&arts=orbes:3,cor:3&nivell=24&fet=no&mercat=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=portal&mode=eixam&seed=4&heroi=roc&herois=tots&fanals=4&portal=si&punts=5200&fusio=puny,fil,pluja&arts=martell:2,cor:3&nivell=30&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=portal&mode=eixam&nit=panta&seed=5&cap_a=farga&heroi=arna&herois=tots&fanals=4&portal=si&punts=14200&fusio=fil,constellacio,pluja&arts=cor:3,botes:2&nivell=38&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=portal&mode=eixam&nit=panta&seed=5&fanals=4&portal=si&punts=14200&fusio=fil,constellacio,pluja&arts=cor:3,botes:2&nivell=38&fet=no&idioma=en&text=2&calma=1" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=final&mode=eixam&nit=far&seed=6&heroi=carter&herois=tots&punts=31200&fusio=fil,constellacio,pluja&arts=cor:3,botes:2&troballes=llima:4,candela:3,petard:2,neu:3,corona&nivell=46" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=final&mode=eixam&nit=far&seed=6&heroi=roc&herois=tots&punts=31200&fusio=fil,constellacio,pluja&arts=cor:3,botes:2&troballes=llima:4,candela:3,petard:2,neu:3,corona&nivell=46&idioma=es" 360 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=final&mode=eixam&nit=far&seed=6&heroi=roc&herois=tots&punts=31200&fusio=fil,constellacio,pluja&arts=cor:3,botes:2&troballes=llima:4,candela:3,petard:2,neu:3,corona&nivell=46&idioma=en&text=2" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=portal&mode=eixam&nit=farga&seed=5&heroi=arna&herois=tots&fanals=4&portal=si&punts=28200&fusio=fil,constellacio,pluja&arts=cor:3,botes:2&nivell=44&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=portal&mode=eixam&seed=15&cap_a=vila&heroi=roc&herois=tots&fanals=4&portal=si&punts=5200&fusio=puny,fil,pluja&arts=martell:2,cor:3&nivell=30&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=portal&mode=eixam&nit=vila&seed=5&heroi=arlequi&herois=tots&fanals=4&portal=si&punts=14200&fusio=fil,constellacio,pluja&arts=cor:3,botes:2&nivell=38&fet=no&idioma=es" 360 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=portal&mode=eixam&seed=14&cap_a=geoda&heroi=vibria&herois=tots&fanals=4&portal=si&punts=5200&fusio=puny,fil,pluja&arts=martell:2,cor:3&nivell=30&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=portal&mode=eixam&nit=geoda&seed=5&heroi=carter&herois=tots&fanals=4&portal=si&punts=14200&fusio=fil,constellacio,pluja&arts=cor:3,botes:2&nivell=38&fet=no&idioma=en&text=2" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=far&mode=eixam&nit=far&seed=6&heroi=roc&herois=tots&punts=31200&fusio=fil,constellacio,pluja&arts=cor:3,botes:2&troballes=llima:4,candela:3,petard:2,neu:3,corona&nivell=46" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=far&mode=eixam&nit=far&seed=6&heroi=roc&herois=tots&punts=31200&fusio=fil,constellacio,pluja&arts=cor:3,botes:2&troballes=llima:4,candela:3,petard:2,neu:3,corona&nivell=46&idioma=es" 360 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=far&mode=eixam&nit=far&seed=6&heroi=roc&herois=tots&punts=31200&fusio=fil,constellacio,pluja&arts=cor:3,botes:2&troballes=llima:4,candela:3,petard:2,neu:3,corona&nivell=46&idioma=en&text=2&calma=1&daltonic=1" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=fardesat" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=caps&mode=eixam&nit=cementiri&seed=5&cap=si&fanals=4&heroi=roc&herois=tots&reaccions=tots&fet=no&mercat=no&indret=no&arts=orbes:2,tall:2" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=caps&mode=eixam&nit=panta&seed=5&cap=si&fanals=4&heroi=arlequi&herois=tots&reaccions=tots&fet=no&mercat=no&indret=no&arts=orbes:2,tall:2" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=caps&mode=eixam&nit=farga&seed=5&cap=si&fanals=4&heroi=escuder&herois=tots&reaccions=tots&fet=no&mercat=no&indret=no&arts=orbes:2,tall:2" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=caps&mode=eixam&nit=vila&seed=5&cap=si&fanals=4&heroi=arna&herois=tots&reaccions=tots&fet=no&mercat=no&indret=no&arts=orbes:2,tall:2" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=caps&mode=eixam&nit=geoda&seed=5&cap=si&fanals=4&heroi=carter&herois=tots&reaccions=tots&fet=no&mercat=no&indret=no&arts=orbes:2,tall:2" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=caps&mode=eixam&nit=far&seed=5&heroi=vibria&herois=tots&reaccions=tots&arts=orbes:2,tall:2" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=caps&mode=eixam&nit=farga&seed=6&cap=si&fanals=4&heroi=roc&herois=tots&reaccions=tots&fet=no&mercat=no&indret=no&arts=orbes:2&idioma=es" 360 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=caps&mode=eixam&nit=vila&seed=6&cap=si&fanals=4&heroi=roc&herois=tots&reaccions=tots&fet=no&mercat=no&indret=no&arts=orbes:2&idioma=en&text=2&calma=1" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=caps&mode=eixam&nit=far&seed=6&heroi=roc&herois=tots&reaccions=tots&arts=orbes:2&idioma=en&text=2&calma=1" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=dit" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=represa" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=sencer&mode=eixam&seed=2&heroi=arna&herois=tots&millores=max&nivell=10" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=textos&mode=eixam&idioma=es&seed=6&arts=orbes:3,tall:3,espurna:2,cor:1&fusio=fil&temps=200&fanals=2" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=textos&mode=eixam&idioma=en&seed=6&arts=orbes:3,tall:3,espurna:2,cor:1&fusio=fil&temps=200&fanals=2" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=textos&mode=eixam&seed=6&arts=orbes:3,tall:3,espurna:2,cor:1&fusio=fil&temps=200&fanals=2&text=2&daltonic=1&calma=1" 360 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tornar&mode=eixam&seed=5&fet=no&primera=no&temps=150&fanals=2&nivell=8&arts=orbes:2,cor:1" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tornar&mode=eixam&seed=5&fet=no&primera=no&temps=150&fanals=2&nivell=8&arts=orbes:2,cor:1&idioma=es&text=2" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=viatge" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=mapes&dia=20000&granats=214&safirs=95&torxes=5&mapes=cementiri:4,panta:2,farga:1&cobrats=cementiri:3" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=mapes&mapes=cementiri:4,panta:2,farga:1&cobrats=cementiri:3&idioma=es" 360 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=mapes&mapes=cementiri:4,panta:2,farga:1&cobrats=cementiri:3&idioma=en&text=2" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=sol&dia=20000&mapes=vila:1" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=abisme&dia=20000&granats=214&safirs=95&mapes=cementiri:4,panta:4&cobrats=cementiri:4&abisme=cementiri:3" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=abisme&mapes=cementiri:4,panta:4&cobrats=cementiri:4&abisme=cementiri:3&idioma=es" 360 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=abisme&mapes=cementiri:4,panta:4&cobrats=cementiri:4&abisme=cementiri:3&idioma=en&text=2" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tranquil&mode=eixam&un=si&nit=cementiri&tranquil=si&mercat=no&fet=no&seed=3&arts=orbes:2,tall:2" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tranquil&mode=eixam&un=si&nit=geoda&tranquil=si&mercat=no&fet=no&seed=3&arts=orbes:2,tall:2&idioma=es" 360 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=viatge&viatge=1" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=panta&mode=eixam&nit=panta&seed=3&temps=250&fanals=4&morts=540&nivell=12&arts=orbes:3,tall:3,espurna:2" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=flor&mode=eixam&nit=panta&seed=6&heroi=arna&herois=tots&fanals=4&morts=3300&cap=si&fusio=fil,constellacio,pluja&arts=cor:3,botes:2&nivell=30" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=textos&mode=eixam&nit=panta&idioma=es&seed=6&arts=orbes:3,tall:3,espurna:2,cor:1&fusio=fil&temps=200&fanals=2" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=textos&mode=eixam&nit=panta&idioma=en&seed=6&arts=orbes:3,tall:3,espurna:2,cor:1&fusio=fil&temps=200&fanals=2" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=viatge&viatge=4,1" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=viatge&viatge=4,4,2&idioma=es" 360 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=viatge&viatge=4,3&idioma=en&text=2" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=lloc&mode=eixam&nit=farga&seed=3&lloc=obrador" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=farga&mode=eixam&nit=farga&seed=3&temps=250&fanals=4&morts=540&nivell=12&arts=orbes:3,tall:3,espurna:2" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=forjador&mode=eixam&nit=farga&seed=6&heroi=arna&herois=tots&fanals=4&morts=3300&cap=si&fusio=fil,constellacio,pluja&arts=cor:3,botes:2&nivell=30" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=textos&mode=eixam&nit=farga&idioma=es&seed=6&arts=orbes:3,tall:3,espurna:2,cor:1&fusio=fil&temps=200&fanals=2" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=textos&mode=eixam&nit=farga&idioma=en&seed=6&arts=orbes:3,tall:3,espurna:2,cor:1&fusio=fil&temps=200&fanals=2" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=vila&mode=eixam&nit=vila&seed=3&temps=250&fanals=2&morts=540&nivell=12&arts=orbes:3,tall:3,espurna:2" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=espantall&mode=eixam&nit=vila&seed=6&heroi=escuder&herois=tots&fanals=4&morts=3300&cap=si&fusio=fil,constellacio,pluja&arts=cor:3,botes:2&nivell=30" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=lloc&mode=eixam&nit=vila&seed=3&lloc=placa" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=lloc&mode=eixam&nit=vila&seed=3&lloc=carrer" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=textos&mode=eixam&nit=vila&idioma=es&seed=6&arts=orbes:3,tall:3,espurna:2,cor:1&fusio=fil&temps=200&fanals=2" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=textos&mode=eixam&nit=vila&idioma=en&seed=6&arts=orbes:3,tall:3,espurna:2,cor:1&fusio=fil&temps=200&fanals=2" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=geoda&mode=eixam&nit=geoda&seed=3&temps=250&fanals=2&morts=540&nivell=12&reaccions=tots&mercat=no&fet=no&arts=orbes:3,tall:3,espurna:2" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=mirallera&mode=eixam&nit=geoda&seed=6&heroi=arlequi&herois=tots&fanals=4&morts=3300&cap=si&reaccions=tots&fusio=fil,constellacio,pluja&arts=cor:3,botes:2&nivell=30" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=lloc&mode=eixam&nit=geoda&seed=3&lloc=cambra" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=lloc&mode=eixam&nit=geoda&seed=3&lloc=mina" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=lloc&mode=eixam&nit=geoda&seed=3&lloc=bassa" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=textos&mode=eixam&nit=geoda&idioma=es&seed=6&arts=orbes:3,tall:3,espurna:2,cor:1&fusio=fil&temps=200&fanals=2" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=textos&mode=eixam&nit=geoda&idioma=en&seed=6&arts=orbes:3,tall:3,espurna:2,cor:1&fusio=fil&temps=200&fanals=2" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=graus&viatge=4,4,1" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=fet&fet=cofre&nit=cementiri&mode=eixam&seed=3&arts=orbes:3,tall:3,espurna:3,pedra:2&temps=150&fanals=1&nivell=9" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=fet&fet=cuques&nit=panta&mode=eixam&seed=3&arts=orbes:3,tall:3,espurna:3,pedra:2&temps=150&fanals=1&nivell=9" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=fet&fet=lluna&nit=cementiri&mode=eixam&seed=3&arts=orbes:3,tall:3,espurna:3,pedra:2&temps=150&fanals=1&nivell=9" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=fet&fet=setge&nit=farga&mode=eixam&seed=3&arts=orbes:3,tall:3,espurna:3,pedra:2&temps=150&fanals=1&nivell=9" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=fet&fet=garsa&nit=cementiri&mode=eixam&seed=3&arts=orbes:3,tall:3,espurna:3,pedra:2&temps=150&fanals=1&nivell=9" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=fet&fet=difunts&nit=cementiri&mode=eixam&seed=3&arts=orbes:3,tall:3,espurna:3,pedra:2&temps=150&fanals=1&nivell=9" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=fet&fet=cor&nit=panta&mode=eixam&seed=3&arts=orbes:3,tall:3,espurna:3,pedra:2&temps=150&fanals=1&nivell=9" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=fet&fet=cendra&nit=farga&mode=eixam&seed=3&arts=orbes:3,tall:3,espurna:3,pedra:2&temps=150&fanals=1&nivell=9" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=fet&fet=banda&nit=vila&mode=eixam&seed=3&arts=orbes:3,tall:3,espurna:3,pedra:2&temps=150&fanals=1&nivell=9" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=fet&fet=veta&nit=geoda&mode=eixam&seed=3&arts=orbes:3,tall:3,espurna:3,pedra:2&temps=150&fanals=1&nivell=9" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=fanaler&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=arlequi&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=arna&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=roc&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=cremallot&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=vibria&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=escuder&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=carter&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=errant&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=soldat&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=lladre&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=timbaler&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=abellaire&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=homuncle&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=cervol&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=arnau&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=mercenaria&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=frare&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=llop&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=nigromant&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=botxi&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=ocellaire&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=gargola&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=astrologa&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=bruixa&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=titellaire&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=metge&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=rei&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=hivernera&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=dalla&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=ofegat&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=tret&mode=eixam&heroi=filadora&herois=tots&seed=3&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=herois&herois=tots" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=herois&herois=tots&idioma=en&heroi=cremallot" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=nou&arts=rusc:3&mode=eixam&seed=3&fet=no&mercat=no&temps=230&fanals=3&nivell=12&oberts=tots" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=nou&arts=oliba:3&mode=eixam&seed=3&fet=no&mercat=no&temps=230&fanals=3&nivell=12&oberts=tots" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=nou&arts=encenser:3&mode=eixam&seed=3&fet=no&mercat=no&temps=230&fanals=3&nivell=12&oberts=tots" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=nou&arts=carambell:3&mode=eixam&seed=3&fet=no&mercat=no&temps=230&fanals=3&nivell=12&oberts=tots" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=nou&arts=rellotge:3,orbes:2,trevol:3&mode=eixam&seed=3&fet=no&mercat=no&temps=230&fanals=3&nivell=12&oberts=tots" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=nou&fusio=reina&mode=eixam&seed=3&fet=no&mercat=no&temps=230&fanals=3&nivell=12&oberts=tots" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=nou&fusio=cacera&mode=eixam&seed=3&fet=no&mercat=no&temps=230&fanals=3&nivell=12&oberts=tots" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=nou&fusio=processo&mode=eixam&seed=3&fet=no&mercat=no&temps=230&fanals=3&nivell=12&oberts=tots" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=nou&fusio=hivern&mode=eixam&seed=3&fet=no&mercat=no&temps=230&fanals=3&nivell=12&oberts=tots" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=mercader&mode=eixam&seed=5&fet=no&arts=orbes:3,tall:2,espurna:2,cor:1,fona:1,oli:1&temps=90&fanals=2&nivell=9&or=100&mercat=si" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=mercader&mode=eixam&seed=5&fet=no&arts=orbes:3,tall:2,espurna:2,cor:1,fona:1,oli:1&temps=90&fanals=2&nivell=9&or=100&mercat=2&idioma=es" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=mercader&mode=eixam&seed=5&fet=no&arts=orbes:3,tall:2,espurna:2,cor:1,fona:1,oli:1&temps=90&fanals=2&nivell=9&or=100&mercat=2&idioma=en" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=mercader&mode=eixam&seed=5&fet=no&arts=orbes:3,tall:2,espurna:2,cor:1,fona:1,oli:1&temps=90&fanals=2&nivell=9&or=100&mercat=si&text=2&daltonic=1&calma=1" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=receptari&viatge=1&receptes=6" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=receptari&receptes=2&idioma=es" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=receptari&receptes=tots&oberts=tots&idioma=en" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=primera&mode=eixam&seed=6&arts=orbes:2,tall:2&temps=70&fanals=1&nivell=6&fet=no&mercat=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=cadena&mode=eixam&seed=6&arts=orbes:3,tall:3,espurna:3,oli:3,cometa:3&temps=220&fanals=3&nivell=18&reaccions=tots&fet=no&mercat=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=cartes&mode=eixam&indret=no&seed=3&reaccions=setdesang,follet,llamproig&fet=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=cartes&mode=eixam&indret=no&seed=3&reaccions=setdesang,follet,llamproig&fet=no&idioma=es" 360 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=cartes&mode=eixam&indret=no&seed=3&reaccions=tots&fet=no&idioma=en&text=2" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=apartat&viatge=1&reaccions=9&receptes=5" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=apartat&reaccions=tots&idioma=es" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=apartat&reaccions=tots&idioma=en&text=2" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=totes&mode=eixam&seed=3&fet=no&mercat=no&reaccions=tots&nivell=8" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=totes&mode=eixam&seed=3&fet=no&mercat=no&reaccions=tots&nivell=8&calma=1&daltonic=1" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=proeses&viatge=1&receptes=3" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=proeses&idioma=es" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=proeses&idioma=en" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=premis&mode=eixam&seed=3&fet=no&mercat=no&arts=orbes:3,tall:2&temps=200&fanals=4&morts=2400&nivell=20" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=premis&mode=eixam&seed=3&fet=no&mercat=no&arts=orbes:3,tall:2&temps=200&fanals=4&morts=2400&nivell=20&idioma=en" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=drapaire&trob=14" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=drapaire&trob=totes&idioma=es" 360 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=drapaire&trob=totes&idioma=en&text=2" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=cofre&mode=eixam&seed=3&fet=no&mercat=no&arts=orbes:2,tall:1&temps=40&nivell=4" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=alvol&mode=eixam&seed=3&fet=no&mercat=no&arts=orbes:3,tall:3&temps=90&nivell=7" 360 720 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=alvol&mode=eixam&seed=3&fet=no&mercat=no&arts=orbes:3,tall:3&temps=90&nivell=7&idioma=ko" 320 568 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=alvol&mode=eixam&seed=3&fet=no&mercat=no&arts=orbes:3,tall:3&temps=90&nivell=7&idioma=en&calma=1" 390 844 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=doble&mode=eixam&seed=3&fet=no&mercat=no&arts=orbes:5,tall:5,espurna:5&temps=300&nivell=14" 360 720 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=doble&mode=eixam&seed=3&fet=no&mercat=no&arts=orbes:5,tall:5,espurna:5&temps=300&nivell=14&idioma=ko" 320 568 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=doble&mode=eixam&seed=3&fet=no&mercat=no&arts=orbes:5,tall:5,espurna:5&temps=300&nivell=14&idioma=es" 320 568 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=ruleta&mode=eixam&seed=3&fet=no&mercat=no&arts=orbes:2,tall:1&troballes=llima:2,capsa&temps=90&fanals=1&nivell=7" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=ruleta&mode=eixam&seed=3&fet=no&mercat=no&arts=orbes:2,tall:1&troballes=llima:2,capsa&temps=90&fanals=1&nivell=7&idioma=es" 360 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=ruleta&mode=eixam&seed=3&fet=no&mercat=no&arts=orbes:2,tall:1&troballes=llima:2,capsa&temps=90&fanals=1&nivell=7&idioma=en&text=2&calma=1" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=troballes&mode=eixam&seed=6&fet=no&mercat=no&arts=orbes:3,tall:3,espurna:2,cor:1&troballes=llima:4,candela:3,petard:2,neu:3,bolet:2,ferradura,capsa:2,mirall,calze&temps=300&fanals=3&nivell=18" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=troballes&mode=eixam&seed=6&fet=no&mercat=no&arts=orbes:3,tall:3,espurna:2,cor:1&troballes=totes&temps=300&fanals=3&nivell=18&idioma=es" 360 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=troballes&mode=eixam&seed=6&fet=no&mercat=no&arts=orbes:3,tall:3,espurna:2,cor:1&troballes=totes&temps=300&fanals=3&nivell=18&idioma=en&text=2" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=llocs&mode=eixam&seed=3&hp=40&primera=no&fet=no&mercat=no&arts=orbes:3,tall:2&reaccions=tots&troballes=llima:2&temps=60&or=900&indret=altar,gran,pedra,idol&deixa=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=llocs&mode=eixam&nit=panta&seed=4&hp=40&primera=no&fet=no&mercat=no&arts=orbes:3,tall:2&reaccions=tots&troballes=llima:2&temps=60&or=9000&indret=altar,gran,pedra,idol&deixa=no&idioma=es" 360 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=llocs&mode=eixam&nit=farga&seed=5&hp=40&primera=no&fet=no&mercat=no&arts=orbes:3,tall:2&reaccions=tots&troballes=llima:2&temps=60&or=9000&indret=altar,gran,pedra,idol&deixa=no&idioma=en&text=2&calma=1" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=cauen&mode=eixam&seed=6&hp=40&primera=no&fet=no&mercat=no&arts=orbes:3,tall:3,polvora:2&reaccions=tots&temps=190&indret=no&deixa=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=cauen&mode=eixam&nit=farga&seed=6&hp=40&primera=no&fet=no&mercat=no&arts=orbes:3,tall:3,polvora:2&reaccions=tots&temps=190&indret=no&deixa=no&idioma=en&text=2&calma=1" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=ferits&mode=eixam&seed=3&hp=30&herois=tots&primera=no&fet=no&mercat=no&indret=no&deixa=no&arts=orbes:1&temps=70" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=cau&mode=eixam&seed=4&hp=30&herois=tots&primera=no&fet=no&mercat=no&indret=no&deixa=no&arts=orbes:3,tall:2&fanals=4&cap=si" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=ritme&mode=eixam&nit=cementiri&seed=3&hp=12&herois=tots&primera=no&fet=no&mercat=no" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=campana&mode=eixam&seed=4&hp=12&herois=tots&primera=no&fet=no&mercat=no&indret=no&deixa=no&cofre=no&arts=orbes:1&fanals=4&cap=si" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=minicaps&mode=eixam&nit=cementiri&seed=3&hp=40&herois=tots&primera=no&fet=no&mercat=no&indret=no&deixa=no&arts=orbes:3,tall:3,pedra:3,cor:3&nivell=14&temps=138" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=minicaps&mode=eixam&nit=panta&seed=4&hp=40&herois=tots&primera=no&fet=no&mercat=no&indret=no&deixa=no&arts=orbes:3,tall:3,pedra:3,cor:3&nivell=14&temps=138" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=minicaps&mode=eixam&nit=farga&seed=5&hp=40&herois=tots&primera=no&fet=no&mercat=no&indret=no&deixa=no&arts=orbes:3,tall:3,pedra:3,cor:3&nivell=14&temps=138" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=minicaps&mode=eixam&nit=cementiri&seed=6&hp=40&herois=tots&primera=no&fet=no&mercat=no&indret=no&deixa=no&arts=orbes:3,tall:3,pedra:3,cor:3&nivell=14&temps=130&grau=2&idioma=es" 360 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=minicaps&mode=eixam&nit=panta&seed=7&hp=40&herois=tots&primera=no&fet=no&mercat=no&indret=no&deixa=no&arts=orbes:3,tall:3,pedra:3,cor:3&nivell=14&temps=138&idioma=en&text=2" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=minicaps&mode=eixam&nit=farga&seed=8&hp=40&herois=tots&primera=no&fet=no&mercat=no&indret=no&deixa=no&arts=orbes:3,tall:3,pedra:3,cor:3&nivell=14&temps=138&calma=1&daltonic=1" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=minicaps&mode=eixam&nit=vila&seed=8&hp=40&herois=tots&primera=no&fet=no&mercat=no&indret=no&deixa=no&arts=orbes:3,tall:3,pedra:3,cor:3&nivell=14&temps=138&calma=1&daltonic=1" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=minicaps&mode=eixam&nit=geoda&seed=8&hp=40&herois=tots&primera=no&fet=no&mercat=no&indret=no&deixa=no&arts=orbes:3,tall:3,pedra:3,cor:3&nivell=14&temps=138" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=molts&mode=eixam&seed=4&hp=12&or=900&herois=tots&oberts=tots&primera=no&fet=no&indret=no&deixa=no&mercat=si&nivell=30&temps=170&troballes=llima:2,ploma:1,corona:1&arts=orbes:3,espurna:3,baldufa:3,polvora:3,tro:3,martell:3,escut:3,tall:3,oli:3,fona:3,cometa:3,ganivet:3,fantasma:3,molla:3,guant:3,espines:3,cor:3,bena:3" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=molts&mode=eixam&seed=4&hp=12&or=900&herois=tots&oberts=tots&primera=no&fet=no&indret=no&deixa=no&mercat=si&nivell=30&temps=170&troballes=llima:2,ploma:1,corona:1&arts=orbes:3,espurna:3,baldufa:3,polvora:3,tro:3,martell:3,escut:3,tall:3,oli:3,fona:3,cometa:3,ganivet:3,fantasma:3,molla:3,guant:3,espines:3,cor:3,bena:3&idioma=en&text=2" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=cau&mode=eixam&nit=panta&seed=6&hp=30&herois=tots&primera=no&fet=no&mercat=no&indret=no&deixa=no&arts=orbes:3,tall:2&fanals=4&cap=si" 360 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=cau&mode=eixam&nit=farga&seed=8&hp=30&herois=tots&primera=no&fet=no&mercat=no&indret=no&deixa=no&arts=orbes:3,tall:2&fanals=4&cap=si&calma=1" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=cau&mode=eixam&nit=vila&seed=8&hp=30&herois=tots&primera=no&fet=no&mercat=no&indret=no&deixa=no&arts=orbes:3,tall:2&fanals=4&cap=si&calma=1" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=cau&mode=eixam&nit=geoda&seed=8&hp=30&herois=tots&primera=no&fet=no&mercat=no&indret=no&deixa=no&arts=orbes:3,tall:2&fanals=4&cap=si" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=cau&mode=eixam&nit=far&seed=8&hp=30&herois=tots&primera=no&fet=no&mercat=no&arts=orbes:3,tall:2" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=ulti&mode=eixam&seed=3&fet=no&mercat=no&cofre=no&indret=no&deixa=no&arts=tall:2,orbes:2&temps=100&ulti=cau" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=ulti&mode=eixam&seed=4&fet=no&mercat=no&cofre=no&indret=no&deixa=no&arts=tall:2,orbes:2&temps=100&ulti=cau&nit=panta&idioma=es" 360 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=ulti&mode=eixam&seed=5&fet=no&mercat=no&cofre=no&indret=no&deixa=no&arts=tall:2,orbes:2&temps=100&ulti=cau&nit=farga&idioma=en&text=2&calma=1" 320 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=ultis&reaccions=tots&mode=eixam&seed=6&fet=no&mercat=no&cofre=no&indret=no&deixa=no&arts=orbes:3,tall:2&temps=225&fanals=3&nivell=18&oberts=tots" 360 760 2
//   node tools/play.cjs tools/guions/eixam.cjs "captura=ultis&reaccions=tots&mode=eixam&nit=farga&seed=7&fet=no&mercat=no&cofre=no&indret=no&deixa=no&arts=orbes:3,tall:2&temps=225&fanals=3&nivell=18&oberts=tots&calma=1&daltonic=1" 360 640 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=ultis&reaccions=tots&mode=eixam&nit=panta&seed=8&herois=tots&fet=no&mercat=no&cofre=no&indret=no&deixa=no&arts=orbes:3,tall:2&fanals=4&cap=si&oberts=tots" 360 760 1
//   node tools/play.cjs tools/guions/eixam.cjs "captura=receptari&viatge=1&receptes=6&fusions=40" 360 760 1
const fs = require('fs');
const path = require('path');
const must = (ok, msg) => {
  if (!ok) throw new Error(msg);
};

const { aInici: delFinal, analisi, surtAnalisi, juga } = require('./comu.cjs');
// El receptari és dins del còdex
const obreReceptari = async (page) => {
  const c = page.locator('.rombe[data-va=codex]');
  if (await c.count()) await c.click();
  await page.click('.sub[data-sub=receptari]');
};

module.exports = async (page, shot) => {
  const R = (fn, ...a) => page.evaluate(fn, ...a);
  const q = new URL(page.url()).searchParams;
  const what = q.get('captura');
  await page.waitForFunction(() => window.rebot && !document.getElementById('carrega'), null, { timeout: 20000 });
  const base = new URL('.', page.url()).href;

  // Després de prémer «Entra»: espera que la nit comenci
  const comenca = async () => {
    await page.waitForFunction(() => window.rebot.EIXAM.estat(), null, { timeout: 8000 });
  };

  // El jugador automàtic de les mesures, dins de la pàgina: porta l'heroi i, si `tot`, també tria
  const pilot = async (tot) => {
    const codi = fs.readFileSync(path.join(__dirname, '..', 'eixam-bot.mjs'), 'utf8').replaceAll("'../web/", `'${base}`);
    await R(async ([codi, tot]) => {
      const url = URL.createObjectURL(new Blob([codi], { type: 'text/javascript' }));
      const m = await import(url);
      const E = (window.E = window.rebot.EIXAM.estat());
      const bot = m.createBot(E.s);
      E.pilot = () => m.think(bot);
      if (tot) E.auto = m.triaArtefacte;
    }, [codi, tot]);
  };
  const obert = () => R(() => !!document.querySelector('.vel.on'));
  // Avança la nit sense esperar, fins que passi una cosa (o s'obri un panell). Retorna si ha passat. La ruleta dels cofres no atura
  // res: es tanca i segueix, si no es demana (`ruleta`) justament per mirar-la.
  const fins = async (secs, cond = 'false', ruleta = false) => {
    let n = Math.round(secs * 60);
    for (;;) {
      const r = await R(([n, c]) => {
        const f = (0, eval)(`(E) => (${c})`);
        let ok = false;
        let fets = 0;
        window.rebot.steps(n, () => (fets++, (ok = !!f(window.rebot.EIXAM.estat()))) || !!document.querySelector('.vel.on'), true);
        window.rebot.EIXAM.tick(0);
        return { ok, queden: n - fets, gira: !!document.querySelector('.vel.on.ruleta') };
      }, [n, cond]);
      if (r.ok || !r.gira || ruleta) return r.ok;
      await surtRuleta();
      if ((n = r.queden) <= 0) return false;
    }
  };
  // Un toc la fa caure i un altre la tanca
  const surtRuleta = async () => {
    for (let i = 0; i < 40 && (await R(() => !!document.querySelector('.vel.on.ruleta'))); i++) {
      await page.waitForTimeout(120);
      await R(() => document.querySelector('.vel.on.ruleta') && window.rebotBack());
    }
  };
  // Cap targeta ni cap botó surt de la pantalla (si el panell es desplaça, només compten els costats), i cap text surt de la seva targeta
  const cap = () =>
    R(() => {
      const fora = [];
      const W = document.getElementById('app').getBoundingClientRect();
      // El marc pintat sobresurt una mica de la targeta, i la rodona del nivell, del seu lloc: es treuen mentre es mesura
      const net = document.head.appendChild(Object.assign(document.createElement('style'), { textContent: '.carta > .marc, .lloc > .mes { display: none }' }));
      for (const e of document.querySelectorAll('.vel.on .carta, .vel.on .boto, .vel.on .lloc, .vel.on .titol')) {
        const r = e.getBoundingClientRect();
        let llarg = false;
        for (let q = e; q && q.id !== 'app'; q = q.parentElement) llarg ||= q.scrollHeight > q.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(q).overflowY);
        if (r.left < W.left - 1 || r.right > W.right + 1 || (!llarg && (r.top < W.top - 1 || r.bottom > W.bottom + 1))) fora.push(`${e.className}: ${Math.round(r.top)}–${Math.round(r.bottom)} de ${Math.round(W.bottom)}`);
        if (e.scrollWidth > e.clientWidth + 2) fora.push(`${e.className}: text ample`);
      }
      net.remove();
      return fora;
    });

  // De l'inici a la tria de mapa, i a la llista dels rebots
  const alsMapes = async () => {
    await page.click('.boto.baixa');
    await page.waitForSelector('.finestra.tria', { timeout: 5000 });
    await page.waitForTimeout(500);
  };
  const cartaDe = (id) => page.locator(`.carta-mapa[data-id=${id}]`);
  // El que diu la tria: per a cada mapa, si és obert, si és el triat, quines dificultats s'hi poden triar i quina hi ha triada
  const cartes = () => page.locator('.carta-mapa').evaluateAll((L) => L.map((e) => ({
    id: e.dataset.id, obert: !e.classList.contains('tancat'), triat: e.classList.contains('triat'), premi: !!e.querySelector('.quadret.cofre.pendent'), text: e.innerText,
    graus: [...e.querySelectorAll('.grau-mapa')].map((g) => (g.classList.contains('tancat') ? '-' : 'o')).join(''), grau: [...e.querySelectorAll('.grau-mapa')].findIndex((g) => g.classList.contains('actiu')),
  })));
  const alsModes = async () => {
    await page.click('.rombe[data-va=modes]');
    await page.waitForSelector('.rotlle.mapes', { timeout: 5000 });
    await page.waitForTimeout(500);
  };
  const aInici = async () => {
    await page.click('.pestanya[data-va=jugar]');
    await page.waitForSelector('.boto.baixa', { timeout: 5000 });
    await page.waitForTimeout(300);
  };
  const traduit = async (on) => {
    const L = (await R(() => window.rebot.I18N.missing())).filter((t) => t !== 'Rebot');
    must(!L.length, `${on}, sense traduir: ${JSON.stringify(L)}`);
  };
  const alLloc = async (on) => {
    const f = await cap();
    must(!f.length, `${on}, fora de lloc: ${f.join(' · ')}`);
  };
  // Una mirada a les regles, i esperar que s'hagi llegit el que s'està dient
  const mira = (codi) => R((c) => (0, eval)(`(E) => (${c})`)(window.rebot.EIXAM.estat()), codi);
  const sensAvisos = () => R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; E.cua.length = 0; window.rebot.EIXAM.tick(0); });
  // Va cap al portal que porta a `a`: s'hi queda a dins o, amb `lluny`, a la vora, a aquesta distància
  const alPortal = (a, lluny = 0) => R(([a, lluny]) => {
    window.rebot.EIXAM.estat().pilot = (s) => {
      const p = s.portal && s.portal.portes.find((q) => q.a === a);
      const [dx, dy] = p ? [p.x - s.hero.x, p.y + lluny - s.hero.y] : [0, 0];
      const d = Math.hypot(dx, dy);
      return d < 5 ? { x: 0, y: 0 } : { x: dx / d, y: dy / d };
    };
  }, [a, lluny]);

  // L'últim mapa. Passa l'Apagallums de la fase f a la següent: queda embolcallat de fosca i amb tots els fanals apagats
  const deFase = async (f) => {
    await R((f) => { const b = window.rebot.EIXAM.estat().s.boss; Object.assign(b, { mantell: 0, daze: 0, st: null, fase: f, hp: b.maxHp * [0.68, 0.37, 0.1][f - 1] }); }, f);
    must(await fins(5, `E.s.boss.fase === ${f + 1} && E.s.boss.st !== "canvi"`), `no passa a la fase ${f + 1}`);
    must(await mira(`E.s.boss.mantell === ${f + 1} && E.s.lamps.every((l) => !l.lit)`), `en canviar de fase, ni mantell ni fosca: ${JSON.stringify(await mira('[E.s.boss.mantell, E.s.lamps.map((l) => l.lit)]'))}`);
  };
  // Una foto amb els cors d'una partida de debò, i no els quatre-cents que porta perquè no caigui a mig recorregut
  const foto = async (nom) => {
    await R(() => { const h = window.rebot.EIXAM.estat().s.hero; window.cors = [h.hp, h.maxHp]; [h.hp, h.maxHp] = [15, 18]; window.rebot.steps(1); });
    await shot(nom);
    await R(() => { const h = window.rebot.EIXAM.estat().s.hero; [h.hp, h.maxHp] = window.cors; });
  };
  // Un pilot que no es mou i que no cau mai
  await R(() => { window.quiet = (s) => { if (s.hero.hp < 10) [s.hero.hp, s.hero.maxHp] = [15, 18]; return { x: 0, y: 0 }; }; });
  // L'heroi s'està al costat d'un fanal, i no se'n mou
  const alFanal = (i) => R((i) => { const E = window.rebot.EIXAM.estat(); const { s } = E; [s.hero.x, s.hero.y] = [s.lamps[i].x * 0.9, s.lamps[i].y * 0.9]; E.pilot = () => ({ x: 0, y: 0 }); }, i);
  // Fins a l'última fosca, amb tres fanals ja encesos: el que falta l'acaba
  const ultimaFosca = async () => {
    must(await fins(12, 'E.s.boss && E.s.boss.st !== "entra"'), 'no surt l’Apagallums');
    await R(() => { window.rebot.EIXAM.estat().pilot = () => ({ x: 0, y: 0 }); });
    await deFase(3);
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.lamps.forEach((l, i) => i < 3 && Object.assign(l, { lit: true, fill: 1, t: s.t })); });
  };

  if (what === 'porta') {
    await page.waitForTimeout(900);
    const diu = await page.locator('.boto.baixa').innerText();
    must(/^Juga$/.test(diu.trim()), `el botó de jugar: ${diu}`);
    await alLloc('inici');
    await shot('289-eixam-porta.jpg');
    return;
  }
  if (what === 'modes') {
    // Els rebots: un sol mode, amb les seves quatre dificultats. «Juga» no canvia mai de mode
    await page.waitForTimeout(500);
    const costats = () => page.locator('.flanc').evaluateAll((L) => L.map((e) => e.className.replace(/flanc|actiu|tancat|pendent|n\d/g, '').trim()).join());
    must((await costats()) === 'masmorres,arena', `al costat de «Juga»: ${await costats()}`);
    await alsModes();
    const ids = await page.locator('.mapa').evaluateAll((L) => L.map((e) => e.dataset.id));
    must(ids.join() === 'baixada', `els rebots: ${ids}`);
    must((await page.locator('.mapa .nivel').count()) === 4 && (await page.locator('.mapa .nivel.actiu').count()) === 1, 'les quatre dificultats dels rebots');
    await alLloc('modes');
    await traduit('modes');
    await shot('436-modes.jpg');
    // Una partida de rebots, i de tornada «Juga» torna a ser l'Eixam
    await page.locator('.mapa[data-id=baixada] .entra').click();
    await page.waitForFunction(() => window.rebot.g.mode === 'run', null, { timeout: 8000 });
    await R(() => window.rebot.camp());
    await page.waitForSelector('.boto.baixa', { timeout: 5000 });
    await page.waitForTimeout(900);
    must(await R(() => { const { save } = window.rebot; return !!window.rebot.RUN.DUNGEONS[save.dungeon].swarm && save.abans === 0; }), 'després dels rebots, «Juga» ja no és l’Eixam');
    await juga(page);
    await comenca();
    must(await mira('E.s.nit === "cementiri" && E.s.un'), '«Juga» no comença l’Eixam');
    return;
  }

  if (what === 'principal') {
    // Qui obre el joc per primer cop: un sol botó de jugar, i comença l'Eixam
    await page.waitForTimeout(900);
    must((await page.locator('.boto.baixa').count()) === 1 && (await page.locator('.camp .pista').count()) === 1, 'no hi ha un sol botó de jugar amb el consell a sobre');
    await shot('eixam-inici.jpg');
    // Un desat de la 0.061 que s'havia quedat als rebots: en obrir-lo, «Juga» també és l'Eixam, i als modes hi ha triat el mapa on s'era
    await R(() => {
      history.replaceState(null, '', location.pathname + '?tutorial=no');
      const d = JSON.parse(localStorage.getItem('rebot.desat.v1'));
      Object.assign(d, { dungeon: 0, level: 0, principal: true });
      delete d.rang;
      delete d.mapa;
      localStorage.setItem('rebot.desat.v1', JSON.stringify(d));
    });
    await page.reload();
    await page.waitForFunction(() => window.rebot && document.querySelector('.camp.on') && !document.getElementById('carrega'), null, { timeout: 20000 });
    await page.waitForTimeout(500);
    must(await R(() => !!window.rebot.RUN.DUNGEONS[window.rebot.save.dungeon].swarm), 'un desat d’abans no passa a l’Eixam');
    // El primer viatge de tots: l'objectiu es queda prou estona per llegir-lo, surt el gest de caminar i no ve ningú fins que es camina
    await page.click('.boto.baixa');
    await page.waitForFunction(() => window.rebot.EIXAM.estat(), null, { timeout: 8000 });
    await R(() => window.rebot.manual(true));
    const mira = () => R(() => { const E = window.rebot.EIXAM.estat(); return { t: E.s.t, foes: E.s.foes.length, avis: E.avis && E.avis.sub, gest: E.gest, pista: E.pista }; });
    await R(() => window.rebot.steps(150));
    const b = await mira();
    must(b.t === 0 && !b.foes && /9 minuts/.test(b.avis || '') && b.gest && /Arrossega/.test(b.pista), `als dos segons i mig: ${JSON.stringify(b)}`);
    await shot('eixam-primera.jpg');
    await R(() => window.rebot.steps(180));
    const c = await mira();
    must(c.t === 0 && !c.foes && !c.avis && c.gest, `als cinc segons i mig, sense tocar res: ${JSON.stringify(c)}`);
    await R(() => { window.rebot.EIXAM.estat().pilot = () => ({ x: 1, y: 0 }); window.rebot.steps(60 * 6, () => !!document.querySelector('.vel.on')); });
    const d = await mira();
    must(d.t > 3 && d.foes > 0 && !d.gest, `un cop camina: ${JSON.stringify(d)}`);
    return;
  }

  if (what === 'ranquing') {
    // La llista del viatge: dotze i tu, de dalt a baix, al lloc que et toca, i el que falta per passar el següent. Els teus millors viatges i els teus números són al compte
    const idioma = q.get('idioma');
    await page.waitForTimeout(500);
    await page.click('.rombe[data-va=rang]');
    await page.waitForSelector('.finestra.de-rang', { timeout: 5000 });
    await page.click('.una-llista[data-llista=viatge]');
    await page.waitForTimeout(500);
    const F = await page.locator('.al-podi, .de-llocs .fila-lloc').evaluateAll((L) => L.map((e) => ({ jo: e.classList.contains('jo'), p: +(e.querySelector('.t') || e.querySelector('span')).textContent.replace(/\D/g, ''), cara: !!e.querySelector('canvas') })));
    const jo = F.findIndex((f) => f.jo);
    const meu = await R(() => window.rebot.save.rang[0].p);
    must(F.length === 13 && F.every((f, i) => f.cara && (!i || f.p <= F[i - 1].p)), `la llista no va de més a menys: ${JSON.stringify(F)}`);
    must(jo >= 0 && F[jo].p === meu, `no surts al teu lloc: ${JSON.stringify(F)}`);
    must(+(await page.locator('.fila-meva .segell b').innerText()) === jo + 1, 'la fila de baix no diu el teu lloc');
    await alLloc('rànquing');
    await traduit('rànquing');
    await shot(idioma ? `rang-${idioma}.jpg` : '437-ranquing.jpg');
    await R(() => window.rebotBack());
    await page.waitForTimeout(300);
    await page.click('.perfil');
    await page.waitForSelector('.finestra.de-compte', { timeout: 5000 });
    const n = await R(() => window.rebot.save.rang.length);
    must((await page.locator('.fila.viatge').count()) === n && n > 0 && n <= 5, 'no hi ha els teus millors viatges');
    await R(() => { const r = document.querySelector('.de-compte .rotlle'); r.scrollTop = r.scrollHeight; });
    await page.waitForTimeout(300);
    await alLloc('compte, a baix de tot');
    await shot(idioma ? `rang-${idioma}-2.jpg` : '438-ranquing-meus.jpg');
    return;
  }

  if (what === 'passar') {
    // Mentre es juga: en passar algú de la taula, es diu; i al resultat, en quin lloc s'ha quedat, qui s'ha passat i què falta per al següent
    await page.waitForTimeout(500);
    await R(() => { window.rebot.manual(true); const E = window.rebot.EIXAM.estat(); E.s.need = 1e9; E.avis = null; E.cua.length = 0; E.s.punts = 3990; E.rang.fins = 3990; E.pilot = window.quiet; window.rebot.steps(2); });
    must(!(await mira('E.avis && E.avis.cara')), 'es diu que s’ha passat algú abans d’hora');
    await R(() => { const E = window.rebot.EIXAM.estat(); E.s.punts = 4100; E.s.hero.hp = E.s.hero.maxHp; window.rebot.steps(45); });
    const a = await mira('E.avis && { cara: E.avis.cara, text: E.avis.text, sub: E.avis.sub }');
    must(a && a.cara === 'titella' && /la Titella/.test(a.text) && /12|11/.test(a.sub), `en passar la Titella: ${JSON.stringify(a)}`);
    await shot('439-rang-passar.jpg');
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; E.cua.length = 0; E.s.punts = 21400; E.s.hero.hp = 0; Object.assign(E.s, { phase: 'mort', tornat: true }); E.fiT = 1.6; window.rebot.steps(2); });
    await page.waitForSelector('.rang-fi', { timeout: 5000 });
    await page.waitForTimeout(1200);
    const f = await page.locator('.rang-fi').innerText();
    must((await page.locator('.rang-fi .lloc').innerText()) === '8' && /la Dispesera/.test(f), `el bloc del final: ${f}`);
    await alLloc('final');
    await traduit('final');
    await shot('440-rang-final.jpg');
    await analisi(page);
    must((await page.locator('.analisi .passats canvas').count()) >= 5, 'l’anàlisi no diu a qui s’ha passat');
    await alLloc('anàlisi');
    await traduit('anàlisi');
    return;
  }

  if (what === 'receptari') {
    // El receptari, des de l'inici: les fusions descobertes i les que falten, i se'n pot marcar una
    const idioma = q.get('idioma');
    await page.waitForTimeout(500);
    await obreReceptari(page);
    await page.waitForTimeout(600);
    const tot = await page.locator('.recepta[data-id]:not(.per-obrir)').count();
    const amagades = await page.locator('.recepta.oculta:not(.per-obrir)').count();
    const fetes = q.get('receptes') === 'tots' ? 16 : +q.get('receptes');
    must(tot === 16 && amagades === 16 - fetes, `${tot} fusions, ${amagades} per descobrir`);
    must(!(await cap()).length, `al receptari hi ha coses fora de lloc: ${JSON.stringify(await cap())}`);
    // En triar un artefacte: què en surt amb cada un dels altres quaranta, i les que ja s'han fet diuen què fan
    must((await page.locator('.tria-art [data-art]').count()) === 41, 'no hi són els quaranta-un artefactes');
    await page.click('.tria-art [data-art=orbes]');
    await page.waitForTimeout(300);
    must((await page.locator('.rajola').count()) === 40 && (await page.locator('.fixa .recepta').count()) === 1, 'no surten les quaranta parelles');
    const fos = await page.locator('.rajola:not(.oculta)').evaluateAll((L) => L.map((e) => e.dataset.id));
    must(fos.length === (await R(async (base) => { const P = await import(`${base}js/proeses.js`); const F = await import(`${base}js/eixam-fosos.js`); const D = await import(`${base}js/eixam-dades.js`); return Object.keys(D.ARTEFACTES).filter((y) => y !== 'orbes' && P.feta(window.rebot.save, F.queSurt('orbes', y))).length; }, base)), `diu que s’han fet ${fos}`);
    await page.locator('.rajola').nth(fos.length ? 0 : 5).click();
    await page.waitForTimeout(300);
    const parella = await page.locator('.fixa .recepta').getAttribute('data-id');
    must(parella && parella !== 'orbes' && (await page.locator('.rajola.actiu').getAttribute('data-id')) === parella, 'tocar una parella no l’ensenya');
    await alLloc('triant un artefacte');
    await traduit('triant un artefacte');
    await shot(idioma ? `eixam-receptari-${idioma}-parelles.jpg` : q.get('fusions') ? '435-eixam-receptari-parelles.jpg' : 'eixam-receptari-parelles.jpg');
    await page.click('.tria-art [data-art=orbes]');
    await page.waitForTimeout(300);
    must((await page.locator('.recepta[data-id]:not(.per-obrir)').count()) === 16, 'en deixar-lo, no tornen les grans fusions');
    // Les ultis: les nou, i de les tancades, com s'obren
    await page.click('.sub[data-sub=ultis]');
    await page.waitForTimeout(400);
    const U = await page.locator('.receptari .carta.ulti').evaluateAll((L) => L.map((e) => [e.dataset.id, e.classList.contains('per-obrir'), e.innerText]));
    const tancades = await R(async (base) => { const P = await import(`${base}js/proeses.js`); const L = await import(`${base}js/eixam-ulti.js`); return L.ULTIS_TANCADES.filter((id) => !P.obert(window.rebot.save, id)).length; }, base);
    must(U.length === 9 && U.filter((u) => u[1]).length === tancades && U.every((u) => !u[1] || /\d/.test(u[2])), `les ultis: ${JSON.stringify(U.map((u) => u.slice(0, 2)))}`);
    await alLloc('ultis');
    await traduit('ultis');
    await shot(idioma ? `eixam-receptari-${idioma}-ultis.jpg` : 'eixam-receptari-ultis.jpg');
    await page.click('.sub[data-sub=fusions]');
    await page.waitForTimeout(300);
    const id = await page.locator('button.recepta[data-id]').nth(1).getAttribute('data-id');
    await page.click(`.recepta[data-id=${id}]`);
    await page.waitForTimeout(300);
    must((await page.locator('.recepta.marcada').count()) === 1, 'no es marca');
    const sense = (await R(() => window.rebot.I18N.missing())).filter((t) => t !== 'Rebot');
    must(!sense.length, `sense traduir: ${JSON.stringify(sense)}`);
    await shot(idioma ? `eixam-receptari-${idioma}.jpg` : '345-eixam-receptari.jpg');
    // A baix de tot, com s'obren els artefactes que encara no surten; i el botó de tornar sempre es veu
    await R(() => { const r = document.querySelector('.receptari .rotlle'); r.scrollTop = r.scrollHeight; });
    await page.waitForTimeout(300);
    await shot(idioma ? `eixam-receptari-${idioma}-2.jpg` : 'eixam-receptari-2.jpg');
    must(await page.locator('.receptari > .boto').isVisible(), 'no es veu el botó de tornar');
    await page.locator('.receptari > .boto').click();
    await page.waitForTimeout(400);
    // En entrar a la nit, la recepta marcada hi compta
    await page.click('.pestanya[data-va=jugar]');
    await juga(page);
    await comenca();
    must((await R(() => window.rebot.EIXAM.estat().s.crida)) === id, 'la nit no sap quina recepta s’ha marcat');
    return;
  }

  if (what === 'apartat') {
    // Les reaccions, al receptari: les vint-i-una, de quina parella surt cada una, i les que encara no s'han vist, sense dir-ne el nom
    const idioma = q.get('idioma');
    await page.waitForTimeout(500);
    await obreReceptari(page);
    await page.waitForTimeout(500);
    await page.click('.sub[data-sub=reaccions]');
    await page.waitForTimeout(400);
    const C = () => page.locator('.de-reaccio').evaluateAll((L) => L.map((e) => [e.dataset.id, e.classList.contains('oculta'), e.innerText]));
    const vistes = await R(() => Object.keys(window.rebot.save.reaccions));
    const t = await C();
    must(t.length === 21 && t.filter((c) => !c[1]).length === vistes.length, `${t.length} reaccions, ${t.filter((c) => !c[1]).length} de vistes`);
    must(t.findIndex((c) => c[1]) === (vistes.length < 21 ? vistes.length : -1), 'les vistes no van primer');
    must((await page.locator('.sub.actiu[data-sub=reaccions]').innerText()).includes(`${vistes.length}/21`), 'la pestanya no diu quantes se n’han vist');
    if (vistes.length < 21) {
      const noms = await R(async (base) => { const D = await import(`${base}js/eixam-dades.js`); return Object.entries(D.REACCIONS).filter(([id]) => !window.rebot.save.reaccions[id]).map(([, r]) => r.name); }, base);
      const text = await page.locator('.cos.receptari').innerText();
      must(!noms.some((n) => text.includes(n)), 'diu el nom d’una reacció que encara no s’ha vist');
    }
    must(!(await cap()).length, `a les reaccions hi ha coses fora de lloc: ${JSON.stringify(await cap())}`);
    // Les vistes, en acció: una finestreta cada una, i les que es veuen es mouen
    const vives = async (n) => {
      const mira = () => page.locator('.vel.on .mostra > canvas').evaluateAll((L) => L.filter((cv) => cv.getBoundingClientRect().top < window.innerHeight * 0.75).map((cv) => {
        const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
        let t = 0;
        for (let i = 0; i < d.length; i += 52) t = (t * 31 + d[i]) % 1000003;
        return t;
      }));
      must((await page.locator('.vel.on .mostra').count()) === n && !(await page.locator('.vel.on .mostra.sense').count()), `no hi ha ${n} finestretes`);
      if (!n) return;
      const a = await mira();
      await page.waitForTimeout(500);
      const b = await mira();
      must(a.length && a.every((k, i) => k && k !== b[i]), `les finestretes no es mouen: ${JSON.stringify([a, b])}`);
    };
    await vives(vistes.length);
    const sense = (await R(() => window.rebot.I18N.missing())).filter((x) => x !== 'Rebot');
    must(!sense.length, `sense traduir: ${JSON.stringify(sense)}`);
    await shot(idioma ? `eixam-reaccions-${idioma}.jpg` : '360-eixam-reaccions.jpg');
    // Una mena sola: les seves sis, i quins artefactes la fan
    await page.click('.tria-mena[data-mena=llamp]');
    await page.waitForTimeout(300);
    must((await C()).length === 6 && (await page.locator('.qui-fa canvas').count()) >= 2, 'el filtre d’una mena no va');
    must(!(await cap()).length, `amb una mena triada hi ha coses fora de lloc: ${JSON.stringify(await cap())}`);
    await shot(idioma ? `eixam-reaccions-${idioma}-2.jpg` : 'eixam-reaccions-mena.jpg');
    await page.click('.tria-mena[data-mena=llamp]');
    must((await C()).length === 21, 'el filtre no es treu');
    // Es recorda on s'era, i de tornada a les fusions tot és al seu lloc
    await page.locator('.receptari > .boto').click();
    await page.waitForTimeout(300);
    await obreReceptari(page);
    await page.waitForTimeout(400);
    must(await page.locator('.sub[data-sub=reaccions].actiu').count(), 'no recorda l’apartat');
    await page.click('.sub[data-sub=fusions]');
    await page.waitForTimeout(300);
    must((await page.locator('.recepta[data-id]:not(.per-obrir):not(.de-reaccio)').count()) === 16, 'les fusions no tornen');
    const fusions = await R(() => Object.values(window.rebot.save.receptes).filter(Boolean).length);
    await vives(fusions);
    if (fusions) {
      // Tocar-ne una per marcar-la no fa tornar a començar les finestretes
      const cv = await page.locator('.vel.on .mostra > canvas').first().elementHandle();
      await page.locator('.recepta.amb-mostra').first().click();
      await page.waitForTimeout(200);
      must((await page.locator('.recepta.marcada').count()) === 1 && (await cv.evaluate((e) => e.isConnected)), 'en marcar-ne una, la finestreta torna a començar');
      if (!idioma) await shot('390-eixam-receptari-viu.jpg');
    }
    return;
  }

  if (what === 'drapaire') {
    // Les troballes, al receptari: les trenta-tres, per raresa, primer les que ja s'han trobat; de les altres no se'n diu ni el nom ni què fan
    const idioma = q.get('idioma');
    await page.waitForTimeout(500);
    await obreReceptari(page);
    await page.waitForTimeout(500);
    await page.click('.sub[data-sub=troballes]');
    await page.waitForTimeout(400);
    const vistes = await R(() => Object.keys(window.rebot.save.trob));
    const t = await page.locator('.de-troballa').evaluateAll((L) => L.map((e) => [e.dataset.id, e.classList.contains('oculta'), e.innerText]));
    must(t.length === 33 && t.filter((c) => !c[1]).length === vistes.length, `${t.length} troballes, ${t.filter((c) => !c[1]).length} de vistes`);
    must((await page.locator('.seccio.de-raresa').count()) === 4, 'no surten les quatre rareses');
    must((await page.locator('.sub.actiu[data-sub=troballes]').innerText()).includes(`${vistes.length}/33`), 'la pestanya no diu quantes se n’han trobat');
    must(t.filter((c) => !c[1]).every((c) => !c[2].includes('{x}')), 'una descripció no diu la seva xifra');
    if (vistes.length < 33) {
      const noms = await R(async (base) => { const D = await import(`${base}js/eixam-troballes.js`); return Object.entries(D.TROBALLES).filter(([id]) => !window.rebot.save.trob[id]).map(([, r]) => r.name); }, base);
      must(!t.some((c) => c[1] && noms.some((n) => c[2].includes(n))), 'diu el nom d’una troballa que encara no ha sortit');
    }
    must(!(await cap()).length, `a les troballes hi ha coses fora de lloc: ${JSON.stringify(await cap())}`);
    const sense = (await R(() => window.rebot.I18N.missing())).filter((x) => x !== 'Rebot');
    must(!sense.length, `sense traduir: ${JSON.stringify(sense)}`);
    await shot(idioma ? `eixam-drapaire-${idioma}.jpg` : '366-eixam-drapaire.jpg');
    await R(() => { const r = document.querySelector('.receptari .rotlle'); r.scrollTop = r.scrollHeight; });
    await page.waitForTimeout(300);
    await shot(idioma ? `eixam-drapaire-${idioma}-2.jpg` : 'eixam-drapaire-2.jpg');
    must(await page.locator('.receptari > .boto').isVisible(), 'no es veu el botó de tornar');
    return;
  }

  if (what === 'proeses') {
    // Les proeses, a «Missions», amb les fites: les que falten primer, amb el que se'n porta fet, i què dona cada una
    const idioma = q.get('idioma');
    await page.waitForTimeout(500);
    await page.click('.pestanya[data-va=missions]');
    await page.waitForTimeout(300);
    await page.click('.apartats [data-sub=fites]');
    await page.waitForTimeout(500);
    const P = await page.locator('.proesa').evaluateAll((L) => L.map((e) => [e.dataset.id, e.classList.contains('cobrada'), !!e.querySelector('.obre'), e.innerText]));
    must(P.length === 35 && P.filter((p) => p[2]).length === 13, `les proeses: ${JSON.stringify(P.map((p) => p.slice(0, 3)))}`);
    const fetes = P.filter((p) => p[1]).map((p) => p[0]);
    must(fetes.join() === (q.get('viatge') ? 'llums,cementiri' : ''), `les fetes: ${fetes}`);
    must(P.findIndex((p) => p[1]) === (fetes.length ? P.length - fetes.length : -1), 'les fetes no van al final');
    must(!P.some((p) => /\{\w+\}/.test(p[3])), 'hi ha un text amb un forat');
    await R(() => document.querySelectorAll('.rotlle .seccio').forEach((e) => /Eixam|Swarm|Enjambre/.test(e.innerText) && e.scrollIntoView()));
    await page.waitForTimeout(300);
    must(!(await cap()).length, `a les proeses hi ha coses fora de lloc: ${JSON.stringify(await cap())}`);
    const sense = (await R(() => window.rebot.I18N.missing())).filter((t) => t !== 'Rebot');
    must(!sense.length, `sense traduir: ${JSON.stringify(sense)}`);
    await shot(idioma ? `eixam-proeses-${idioma}.jpg` : '346-eixam-proeses.jpg');
    return;
  }

  if (what === 'herois') {
    // La fitxa de cada heroi diu què fa a l'Eixam: els cors amb què hi entra, el seu efecte i amb què surt
    await page.waitForTimeout(500);
    await page.click('.canvia');
    await page.waitForTimeout(700);
    const ids = await page.locator('.carta.heroi').evaluateAll((C) => C.map((c) => c.dataset.id));
    const L = [];
    for (const id of ids) {
      await page.locator(`.carta.heroi[data-id=${id}]`).scrollIntoViewIfNeeded();
      await page.click(`.carta.heroi[data-id=${id}]`);
      await page.waitForSelector('.vel.on .fitxa-heroi', { timeout: 4000 });
      await page.waitForTimeout(450);
      const o = await R(() => {
        const [surt, efecte] = document.querySelectorAll('.fitxa-heroi .efecte');
        return { cors: document.querySelectorAll('.fitxa-heroi .dada .cors canvas').length, icona: efecte.querySelectorAll('canvas').length, nom: efecte.querySelector('.nom').textContent, text: efecte.querySelector('.desc').textContent, surt: surt.querySelector('.nom').textContent };
      });
      L.push({ id, ...o });
      must(!(await cap()).length, `a la fitxa de ${id} hi ha coses fora de lloc: ${JSON.stringify(await cap())}`);
      if (id === 'cremallot') await shot(q.get('idioma') ? `eixam-${q.get('idioma')}-herois.jpg` : '332-eixam-tret-herois.jpg');
      await R(() => window.rebotBack());
      await page.waitForTimeout(350);
    }
    must(L.length === (await R(() => window.rebot.META.HERO_IDS.length)), `falten herois: ${JSON.stringify(ids)}`);
    for (const o of L) must(o.icona === 1 && o.cors === ({ roc: 5, errant: 4, arnau: 4, frare: 4, botxi: 4, bruixa: 4, ofegat: 4 }[o.id] || 3) && o.nom && o.text.length > 30 && !/\{a\}/.test(o.text), `la fitxa de ${o.id}: ${JSON.stringify(o)}`);
    must(new Set(L.map((o) => o.nom)).size === L.length, 'hi ha efectes repetits');
    must(L.every((o) => o.surt), `no diu amb què surt cadascú: ${JSON.stringify(L.map((o) => o.surt))}`);
    const sense = (await R(() => window.rebot.I18N.missing())).filter((t) => t !== 'Rebot');
    must(!sense.length, `sense traduir: ${JSON.stringify(sense)}`);
    return;
  }

  if (what === 'mapes') {
    // La tria de mapa: cada mapa amb les seves dificultats, el cofre amb els premis, la fitxa i la llista d'objectes. ?mapes=cementiri:4,panta:2,farga:1
    const idioma = q.get('idioma');
    const nom = (n) => (idioma ? `mapes-${idioma}-${n}.jpg` : `eixam-mapes-${n}.jpg`);
    await page.waitForTimeout(500);
    await alsMapes();
    let L = await cartes();
    must(L.map((x) => x.id).join() === 'cementiri,panta,farga,vila,geoda,far', `els mapes: ${JSON.stringify(L)}`);
    // Vençut fins a l'Abisme, tot obert; fins al Difícil, l'Infern; en normal, el Difícil; i el que demana l'Infern del d'abans, tancat
    must(L.map((x) => x.graus).join() === 'oooo,ooo-,oo--,,,o---', `les dificultats obertes: ${JSON.stringify(L)}`);
    must(L.map((x) => (x.premi ? 'p' : '-')).join('') === 'ppp---' && L.map((x) => (x.obert ? 'o' : '-')).join('') === 'ooo--o', `els cofres per cobrar: ${JSON.stringify(L)}`);
    await traduit('tria de mapa');
    await alLloc('tria de mapa');
    await shot(nom('tria'));
    // Una de tancada no es tria; una d'oberta, sí, i el mapa queda triat
    await cartaDe('panta').locator('.grau-mapa[data-grau="3"]').click();
    await page.waitForTimeout(250);
    must((await cartes()).find((x) => x.id === 'panta').grau !== 3, 's’ha triat una dificultat tancada');
    await cartaDe('panta').locator('.grau-mapa[data-grau="2"]').click();
    await page.waitForTimeout(350);
    L = await cartes();
    must(L.find((x) => x.id === 'panta').grau === 2 && L.find((x) => x.triat).id === 'panta', `la dificultat no es tria: ${JSON.stringify(L)}`);
    // El cofre: els premis de cada dificultat. El que toca es cobra, i es veu què s'ha aconseguit
    await cartaDe('panta').locator('.quadret.cofre').click();
    await page.waitForSelector('.vel.on .cofre-mapa', { timeout: 4000 });
    await page.waitForTimeout(400);
    const P = () => page.locator('.vel.on .premi-mapa').evaluateAll((X) => X.map((e) => (e.classList.contains('cobrat') ? 'c' : e.classList.contains('toca') ? 't' : '-')).join(''));
    must((await P()) === 'tt--', `els premis: ${await P()}`);
    await traduit('cofre del mapa');
    await alLloc('cofre del mapa');
    await shot(nom('cofre'));
    const abans = await R(() => window.rebot.save.safirs);
    await page.locator('.vel.on .premi-mapa.toca .cobra').first().click();
    await page.waitForSelector('.vel.on .aconseguits', { timeout: 4000 });
    await page.waitForTimeout(400);
    must((await R(() => window.rebot.save.safirs)) > abans, 'el premi no arriba');
    await page.click('.vel.on .aconseguits .boto');
    await page.waitForSelector('.vel.on .cofre-mapa', { timeout: 4000 });
    await page.waitForTimeout(300);
    must((await P()) === 'ct--', `un cop cobrat: ${await P()}`);
    await page.click('.vel.on .cofre-mapa .creu');
    await page.waitForTimeout(350);
    // La fitxa, i d'allà a la llista d'objectes i a un objecte; enrere, tot torna pel mateix camí
    await cartaDe('panta').locator('.quadret.info').click();
    await page.waitForSelector('.vel.on .info-mapa', { timeout: 4000 });
    await page.waitForTimeout(900);
    must((await page.locator('.vel.on .info-mapa .quadret.viu').count()) >= 6 && (await page.locator('.vel.on .info-mapa .quadret.viu').evaluateAll((X) => X.every((e) => e.firstElementChild.nextElementSibling))), 'a la fitxa hi falten enemics');
    await traduit('fitxa del mapa');
    await alLloc('fitxa del mapa');
    await shot(nom('fitxa'));
    await page.click('.vel.on .llista-obj');
    await page.waitForSelector('.vel.on .llista-objectes', { timeout: 4000 });
    await page.waitForTimeout(500);
    const n = await page.locator('.vel.on .llista-objectes .quadret').count();
    must(n === (await R(async (b) => (await import(`${b}js/eixam-troballes.js`)).TROB_IDS.length, base)), `la llista d’objectes: ${n}`);
    await traduit('llista d’objectes');
    await alLloc('llista d’objectes');
    await shot(nom('objectes'));
    await page.locator('.vel.on .llista-objectes .quadret').nth(4).click();
    await page.waitForSelector('.fitxa-obj', { timeout: 4000 });
    await page.waitForTimeout(300);
    await traduit('fitxa d’un objecte');
    await shot(nom('objecte'));
    await page.click('.fitxa-obj .creu');
    await R(() => window.rebotBack());
    await page.waitForSelector('.vel.on .info-mapa', { timeout: 4000 });
    await R(() => window.rebotBack());
    await page.waitForTimeout(400);
    must(!(await obert()) && (await page.locator('.finestra.tria').count()) === 1, 'enrere no torna a la tria');
    // I s'hi entra: el mapa i la dificultat que s'han triat, i una torxa menys
    const T = await R(() => window.rebot.save.torxes.n);
    await cartaDe('panta').locator('.entra-mapa').click();
    await comenca();
    const e = await mira('({ nit: E.s.nit, un: E.s.un, grau: E.s.grau })');
    must(e.nit === 'panta' && e.un && e.grau === 2 && (await R(() => window.rebot.save.torxes.n)) === T - 1, `no entra on toca: ${JSON.stringify(e)}`);
    return;
  }

  // Fins al cap final d'un mapa sol, i el venç
  const guanyaSol = async () => {
    await pilot(true);
    await R(async (base) => {
      const X = await import(`${base}js/eixam.js`);
      const { s } = window.rebot.EIXAM.estat();
      s.hero.hp = s.hero.maxHp = 400;
      X.posaHora(s, 539);
    }, base);
    for (let i = 0; i < 6 && !(await mira('!!E.s.boss && E.s.boss.st !== "entra"')); i++) await fins(8, 'E.s.boss && E.s.boss.st !== "entra"');
    must(await mira('!!E.s.boss'), 'el cap final no arriba quan s’acaba el rellotge');
    await R(async (base) => {
      const X = await import(`${base}js/eixam.js`);
      const { s } = window.rebot.EIXAM.estat();
      s.boss.hp = 1;
      for (let i = 0; i < 40 && s.boss && !s.boss.dead; i++) (s.boss.hp = 1), X.fereix(s, s.boss, 1e9, { by: 'prova' }), window.rebot.steps(10);
    }, base);
    for (let i = 0; i < 12 && !(await mira('E.s.phase === "alba" || E.s.phase === "fi"')); i++) {
      await R(async (base) => { const X = await import(`${base}js/eixam.js`); const { s } = window.rebot.EIXAM.estat(); if (s.boss && !s.boss.dead) X.fereix(s, s.boss, 1e9, { by: 'prova' }); }, base);
      await fins(2, 'E.s.phase === "alba" || E.s.phase === "fi"');
    }
  };

  if (what === 'abisme') {
    // L'Abisme, nivell a nivell. ?mapes=cementiri:4,panta:4&cobrats=cementiri:4&abisme=cementiri:3: vençuts en Abisme, el Cementiri amb tres nivells baixats
    const idioma = q.get('idioma');
    const nom = (n) => (idioma ? `abisme-${idioma}-${n}.jpg` : `eixam-abisme-${n}.jpg`);
    await page.waitForTimeout(500);
    await alsMapes();
    const boto = (id) => cartaDe(id).locator('.grau-mapa[data-grau="3"]');
    must((await boto('cementiri').locator('b').innerText()) === '4' && (await boto('panta').locator('b').innerText()) === '1', 'els botons no diuen el nivell que toca');
    await boto('panta').click();
    await page.waitForTimeout(300);
    await boto('cementiri').click();
    await page.waitForTimeout(350);
    await traduit('tria amb l’Abisme');
    await alLloc('tria amb l’Abisme');
    await shot(nom('tria'));
    // El Pantà encara té premis al cofre: d'allà es va als de l'Abisme, i enrere s'hi torna
    await cartaDe('panta').locator('.quadret.cofre').click();
    await page.waitForSelector('.vel.on .cofre-mapa', { timeout: 4000 });
    await page.click('.vel.on .sota-finestra');
    await page.waitForSelector('.vel.on .abisme .nivell-fons.ara[data-n="1"]', { timeout: 4000 });
    await R(() => window.rebotBack());
    await page.waitForSelector('.vel.on .cofre-mapa', { timeout: 4000 });
    await R(() => window.rebotBack());
    await page.waitForTimeout(350);
    // El Cementiri els té tots cobrats: el cofre obre la llista pel nivell que toca
    await cartaDe('cementiri').locator('.quadret.cofre').click();
    await page.waitForSelector('.vel.on .abisme .nivell-fons.ara', { timeout: 4000 });
    await page.waitForTimeout(400);
    const files = () => page.locator('.vel.on .nivell-fons').evaluateAll((X) => X.map((e) => ({ n: +e.dataset.n, fet: e.classList.contains('fet'), ara: e.classList.contains('ara'), q: e.querySelectorAll('.quadret').length })).sort((a, b) => a.n - b.n));
    let L = await files();
    must(L.filter((x) => x.fet).map((x) => x.n).join() === '1,2,3' && L.find((x) => x.ara).n === 4 && L.every((x) => x.q === (x.n % 5 ? 2 : x.n % 10 ? 3 : 4)), `la llista: ${JSON.stringify(L)}`);
    await traduit('premis de l’Abisme');
    await alLloc('premis de l’Abisme');
    await shot(nom('premis'));
    // Fins al fons de tot: només hi ha fetes les files que es veuen
    await R(() => { const l = document.querySelector('.vel.on .abisme .rotlle'); l.scrollTop = l.scrollHeight; });
    await page.waitForTimeout(300);
    L = await files();
    must(L[L.length - 1].n === 440 && L[0].n > 420 && L.length < 24, `al fons: ${JSON.stringify(L)}`);
    await shot(nom('fons'));
    await R(() => window.rebotBack());
    await page.waitForTimeout(350);
    must(!(await obert()), 'la llista no es tanca');
    await cartaDe('cementiri').locator('.quadret.info').click();
    await page.waitForSelector('.vel.on .info-mapa', { timeout: 4000 });
    await page.waitForTimeout(500);
    await traduit('fitxa de l’Abisme');
    await alLloc('fitxa de l’Abisme');
    await shot(nom('fitxa'));
    if (idioma) return;
    must(/Abisme 4 de 440/.test(await page.locator('.vel.on .info-mapa').innerText()), 'la fitxa no diu el nivell');
    await R(() => window.rebotBack());
    await page.waitForTimeout(350);
    // S'hi juga i, si es guanya amb tota la vida, se'n baixen tres de cop
    await cartaDe('cementiri').locator('.entra-mapa').click();
    await comenca();
    must(await mira('E.s.nit === "cementiri" && E.s.un && E.s.grau === 3 && E.s.fons === 4'), `no és al nivell: ${JSON.stringify(await mira('[E.s.grau, E.s.fons]'))}`);
    await R(() => window.rebot.manual(true));
    await R(() => window.rebot.steps(100));
    await shot(nom('inici'));
    await guanyaSol();
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.hero.hp = s.hero.maxHp; s.t = 612; }); // com si s'hagués jugat sencera
    const abans = await R(() => ({ safirs: window.rebot.save.safirs, or: window.rebot.save.cofres.or || 0 }));
    for (let i = 0; i < 6 && !(await page.locator('.vel.on .final').count()); i++) await fins(6);
    await page.waitForTimeout(1200);
    const fi = await page.locator('.vel.on').innerText();
    must(/El Cementiri · Abisme 4/.test(fi) && /Has baixat 3 nivells de cop: ara, l’Abisme 7/.test(fi), `el resultat: ${fi}`);
    await alLloc('final');
    await shot(nom('final'));
    const ara = await R(() => ({ safirs: window.rebot.save.safirs, or: window.rebot.save.cofres.or || 0, fons: window.rebot.save.mapa.fons.cementiri }));
    must(ara.fons === 6 && ara.safirs === abans.safirs + 25 && ara.or > abans.or, `els premis: ${JSON.stringify([abans, ara])}`);
    await page.click('.vel.on .inici');
    await page.waitForSelector('.vel.on .aconseguits', { timeout: 15000 });
    await page.waitForTimeout(600);
    await shot(nom('aconseguits'));
    must((await page.locator('.vel.on .cosa.de-safirs').count()) === 1 && (await page.locator('.vel.on .cosa.de-clau').count()) >= 1, 'a l’inici no surten els premis');
    await page.click('.vel.on .aconseguits .boto');
    await page.waitForTimeout(400);
    await alsMapes();
    must((await boto('cementiri').locator('b').innerText()) === '7', 'de tornada, el botó no diu el nivell nou');
    return;
  }

  if (what === 'sol') {
    // Un sol mapa, de l'inici al final: es guanya vencent-ne el cap, s'obre la dificultat següent i, a l'inici, hi ha un premi per cobrar
    await page.waitForTimeout(500);
    await juga(page, 'vila', 1);
    await comenca();
    await R(() => window.rebot.manual(true));
    must(await mira('E.s.nit === "vila" && E.s.un && E.s.grau === 1'), 'no és on s’ha triat');
    await R(() => window.rebot.steps(100));
    await shot('eixam-sol-inici.jpg');
    await guanyaSol();
    must(await mira('E.s.phase === "alba" && !E.s.portal'), `no s’ha guanyat: ${await mira('E.s.phase')}`);
    await R(() => { window.rebot.steps(50); window.rebot.EIXAM.estat().s.t = 598; }); // com si s'hagués jugat sencera
    await shot('eixam-sol-guanyat.jpg');
    for (let i = 0; i < 6 && !(await page.locator('.vel.on .final').count()); i++) await fins(6);
    await page.waitForTimeout(1200);
    const fi = await page.locator('.vel.on').innerText();
    must(/Mapa vençut/.test(fi) && /La Vila Buida · Difícil/.test(fi) && /S’ha obert una dificultat: Infern/.test(fi), `el resultat: ${fi}`);
    await alLloc('final');
    await shot('eixam-sol-final.jpg');
    await delFinal(page);
    must((await page.locator('.boto.baixa .avis').count()) === 1, 'no avisa que hi ha un premi per cobrar');
    await alsMapes();
    const V = (await cartes()).find((x) => x.id === 'vila');
    must(V.graus === 'ooo-' && V.premi && V.triat, `la tria, de tornada: ${JSON.stringify(V)}`);
    await cartaDe('vila').locator('.quadret.info').click();
    await page.waitForSelector('.vel.on .info-mapa .marca', { timeout: 4000 });
    must(/El teu millor temps en Difícil/.test(await page.locator('.vel.on .marca').innerText()), 'la fitxa no diu el millor temps');
    return;
  }

  if (what === 'tranquil') {
    // Un monstre tranquil: l'heroi hi és al costat i no li fa res; el primer cop l'enfada, i vençut deixa un cofre
    const idioma = q.get('idioma');
    await R(() => window.rebot.manual(true));
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = E.vistos = null; E.cua.length = 0; E.pilot = () => ({ x: 0, y: 0 }); E.s.hero.hp = E.s.hero.maxHp = 60; E.s.clock.spawn = -1e9; E.s.clock.flock = 1e9; for (const f of E.s.foes) if (!f.calm) f.dead = true; else f.did = 0; });
    const dit = 'E.avis && E.avis.sub';
    await R(() => window.rebot.steps(6));
    const T = await mira('E.s.foes.filter((f) => f.calm).map((f) => f.type)');
    must(T.length === 1, `no hi ha cap tranquil: ${JSON.stringify(T)}`);
    must(await fins(4, dit), 'ningú no diu res del tranquil');
    await traduit('tranquil');
    if (!idioma) must(/No et farà res si no el toques/.test(await mira(dit)), `l’avís: ${await mira(dit)}`);
    await shot(idioma ? `tranquil-${idioma}.jpg` : 'eixam-tranquil.jpg');
    // S'hi acosta: els atacs el toquen, i s'enfada
    await R((t) => { window.rebot.EIXAM.estat().pilot = (s) => { const f = s.foes.find((o) => o.type === t && !o.dead); const [x, y] = f ? [f.x - s.hero.x, f.y - s.hero.y] : [0, 0]; const d = Math.hypot(x, y) || 1; return d < 26 ? { x: 0, y: 0 } : { x: x / d, y: y / d }; }; }, T[0]);
    must(await fins(12, 'E.s.foes.some((f) => f.type === "' + T[0] + '" && !f.calm)'), 'els atacs no el desperten');
    await R(() => window.rebot.steps(40));
    await shot(idioma ? `tranquil-${idioma}-2.jpg` : 'eixam-tranquil-enfadat.jpg');
    await R(async (base) => { const X = await import(`${base}js/eixam.js`); const { s } = window.rebot.EIXAM.estat(); s.need = 1e9; X.fereix(s, s.foes.find((f) => f.type && !f.dead && !f.calm && f.maxHp > 50), 1e9, { by: 'prova' }); }, base);
    must(await mira('E.s.tranq.morts === 1 && E.s.cofres.some((c) => c.safirs)'), 'no deixa cap cofre');
    // El seu cofre cau, es queda allà i, en tocar-lo, dona els safirs
    await R(() => { window.rebot.EIXAM.estat().pilot = () => ({ x: 0, y: 0 }); });
    await R(() => window.rebot.steps(70));
    await shot(idioma ? `tranquil-${idioma}-3.jpg` : 'eixam-tranquil-cofre.jpg');
    await R(() => { const { s } = window.rebot.EIXAM.estat(); const c = s.cofres.find((q) => q.safirs); s.hero.x = c.x - 13; s.hero.y = c.y + 2; });
    must(await fins(4, 'E.s.blaus > 0'), 'el cofre no s’obre en tocar-lo');
    await R(() => window.rebot.steps(16));
    must(await mira('E.s.blaus > 0 && E.s.blaus === E.s.cofres.find((c) => c.safirs).safirs && E.s.phase === "joc"'), 'el cofre no dona els safirs');
    await shot(idioma ? `tranquil-${idioma}-4.jpg` : 'eixam-tranquil-safirs.jpg');
    return;
  }

  if (what === 'viatge') {
    // El viatge al far, que és a part, al final de la tria. ?viatge=4,1: els caps finals vençuts en cada grau. Amb quatre, el viatge s'ha acabat i s'obre el
    // grau següent; qui encara no hi ha anat mai, l'ha d'obrir vencent tres caps
    const caps = (q.get('viatge') || '0').split(',').map(Number);
    const grau = caps.filter((n) => n === 4).length; // el darrer que hi ha obert
    const mes = q.get('idioma');
    const vistos = Math.max(...caps); // en algun grau
    await page.waitForTimeout(500);
    if (!vistos) await R(() => { window.rebot.save.stats.nits = 1; window.rebot.camp(); }); // la primera partida de totes no passa per la tria
    await page.waitForTimeout(400);
    await alsMapes();
    let F = (await cartes()).find((x) => x.id === 'far');
    must(F.obert === vistos > 0, `el far: ${JSON.stringify(F)}`);
    await cartaDe('far').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await traduit('tria de mapa');
    await alLloc('tria de mapa');
    if (!vistos) {
      must((mes ? /\(0\/3\)/ : /Venç el cap de 3 mapes \(0\/3\)/).test(F.text) && !(await cartaDe('far').locator('.entra-mapa').count()), `no diu com s’obre: ${F.text}`);
      // Què cal per obrir-lo, en una filera: ni trepitja la descripció ni surt de la targeta
      const [t, k, y] = await cartaDe('far').evaluate((e) => [e, e.querySelector('.tx'), e.querySelector('.cal')].map((x) => x.getBoundingClientRect()).map((r) => [r.top, r.bottom, r.width]));
      must(y[0] >= k[1] - 1 && y[1] <= t[1] && y[2] > t[2] * 0.6, `el que cal per obrir el far no hi cap bé: ${JSON.stringify([t, k, y])}`);
      await shot(mes ? `eixam-far-tancat-${mes}.jpg` : 'eixam-far-tancat.jpg');
      return;
    }
    must(F.graus === ['o---', 'oo--', 'ooo-', 'oooo'][grau], `els graus del far, amb ${caps}: ${JSON.stringify(F)}`);
    await cartaDe('far').locator(`.grau-mapa[data-grau="${grau}"]`).click();
    await page.waitForTimeout(400);
    F = (await cartes()).find((x) => x.id === 'far');
    must(F.grau === grau && F.triat && (await R((n) => window.rebot.save.grau === n, grau)), `el grau triat no es desa: ${JSON.stringify(F)}`);
    await cartaDe('far').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await shot(mes ? `eixam-viatge-${mes}.jpg` : grau ? '368-eixam-viatge.jpg' : `eixam-viatge-${vistos}.jpg`);
    // S'hi entra, i sempre comença pel primer mapa
    await cartaDe('far').locator('.entra-mapa').click();
    await comenca();
    // Fins que no es posa el dit a la pantalla, ni corre el rellotge ni ve ningú
    await page.waitForTimeout(1500);
    const q0 = await mira('({ t: E.s.t, n: E.s.foes.length, calma: E.s.calma })');
    must(q0.t === 0 && !q0.n && q0.calma > 4, `la partida no espera qui juga: ${JSON.stringify(q0)}`);
    const { width: W, height: H } = page.viewportSize();
    await page.mouse.move(W / 2, H * 0.7);
    await page.mouse.down();
    await page.mouse.move(W / 2 + 40, H * 0.7, { steps: 4 });
    await page.waitForFunction(() => window.rebot.EIXAM.estat().s.t > 0 && window.rebot.EIXAM.estat().s.foes.length, null, { timeout: 8000 });
    await page.mouse.up();
    const e = await mira('({ nit: E.s.nit, un: E.s.un, grau: E.s.grau, mapa: E.s.mapa, qui: [...new Set(E.s.foes.map((f) => f.type))].join() })');
    must(e.nit === 'cementiri' && !e.un && e.mapa === 0 && e.grau === grau && e.qui === 'rata', `no comença pel primer mapa: ${JSON.stringify(e)}`);
    return;
  }

  if (what === 'graus') {
    // Un viatge a l'Infern (?viatge=4,4,1): es tria a la targeta del far, els forts surten abans, el cap final té escorta i, si s'acaba, s'obre l'Abisme.
    await page.waitForTimeout(500);
    await alsMapes();
    await cartaDe('far').scrollIntoViewIfNeeded();
    must((await cartes()).find((x) => x.id === 'far').graus === 'ooo-', `els graus: ${JSON.stringify(await cartes())}`);
    await page.click('.boto.creu, .finestra.tria .creu');
    await page.waitForTimeout(400);
    await juga(page, 'far', 2);
    await comenca();
    await R(() => window.rebot.manual(true));
    const e = await mira('({ nit: E.s.nit, grau: E.s.grau, avis: E.avis && E.avis.text })');
    must(e.nit === 'cementiri' && e.grau === 2 && e.avis === 'El Cementiri · Infern', `no és un viatge a l’Infern: ${JSON.stringify(e)}`);
    await R(() => window.rebot.steps(70)); // que el camp ja s'hagi aclarit
    await page.waitForTimeout(300);
    await shot('eixam-grau-inici.jpg');
    // A la pausa també hi diu el grau
    await R(() => window.rebotBack());
    must((await obert()) && /El Cementiri · Infern/.test(await page.locator('.vel.on').innerText()), 'la pausa no diu el grau');
    await R(() => window.rebotBack());
    await page.waitForTimeout(300);
    // Cap enemic fort abans del minut 2; a partir d'aquí, hi venen molt més seguits que en el grau normal
    await pilot(true);
    await R(async (base) => {
      const X = await import(`${base}js/eixam.js`);
      const { s } = window.rebot.EIXAM.estat();
      s.hero.hp = s.hero.maxHp = 12;
      const D = await import(`${base}js/eixam-dades.js`);
      const [a, b] = [D.dia(s), D.VIATGE.forts.dia[0]];
      window.quan = [a[1][0] - a[0][0], b[1][0] - b[0][0], a[0][0]];
      X.posaHora(s, a[0][0] - 0.5);
    }, base);
    const [ara, abans, primer] = await R(() => window.quan);
    must(primer >= 120, `el primer fort ve abans del minut 2: ${primer}`);
    must(ara < abans * 0.75, `els forts no venen més seguits: cada ${ara} s, i al normal, cada ${abans}`);
    must(await fins(8, 'E.s.foes.some((o) => o.type === "banyut" && !o.dead) && E.avis && /Banyut/.test(E.avis.text)'), `no ve el primer fort: ${JSON.stringify(await mira('({ tm: E.s.tm, avis: E.avis })'))}`);
    await R(() => window.rebot.steps(20));
    await shot('315-eixam-infern.jpg');
    // El cap final té escorta, però primer se'l veu a ell sol: els forts vénen quan torna l'eixam
    await R(async (base) => {
      const X = await import(`${base}js/eixam.js`);
      const E = window.rebot.EIXAM.estat();
      const { s } = E;
      s.hero.hp = s.hero.maxHp = 60;
      for (const o of s.foes) if (!o.dead) X.fereix(s, o, 1e6, { raw: true });
      s.events.length = 0;
      X.posaHora(s, 300);
      Object.assign(s.clock, { ve: true, boss: 0.5, elite: 1e9 });
    }, base);
    must(await fins(8, 'E.s.boss'), 'el cap final no arriba');
    const forts = 'E.s.foes.filter((o) => !o.dead && o.type === "banyut").length';
    must((await mira(forts)) === 0, 'el cap final no surt sol');
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.hero.hp = s.hero.maxHp = 400; s.boss.hp = s.boss.maxHp; s.clock.cap = Math.max(s.clock.cap, 29); });
    must(await fins(6, `${forts} >= 1`), 'el cap final no té escorta');
    // Els altres mapes, com si ja s'haguessin fet: de l'últim combat, al resultat
    await R(async (base) => {
      const X = await import(`${base}js/eixam.js`);
      const { s } = window.rebot.EIXAM.estat();
      s.vencuts = ['cementiri', 'panta', 'farga'];
      X.arriba(s, 3);
      s.hero.hp = s.hero.maxHp = 400;
    }, base);
    await fins(5, '!E.pas');
    await ultimaFosca();
    await alFanal(3);
    for (let i = 0; i < 6 && !(await page.locator('.vel.on .final').count()); i++) await fins(6);
    await page.waitForTimeout(1200);
    const fi = await page.locator('.vel.on').innerText();
    must(/Viatge acabat/.test(fi) && /S’ha obert una dificultat: Abisme/.test(fi), `el resultat no diu el grau nou: ${fi}`);
    must(await R(() => { const { save } = window.rebot; return save.rec.viatge[2].t > 0 && save.rec.grau === 3; }), 'no es desa el rècord del grau');
    await shot('eixam-grau-fi.jpg');
    return;
  }

  // Del menú a la nit, com ho fa qui juga
  const entra = async () => {
    await page.waitForTimeout(500);
    await juga(page);
    await comenca();
  };

  if (what === 'dit') {
    await entra();
    const cdp = await page.context().newCDPSession(page);
    const toc = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
    const h = () => R(() => { const { s } = window.rebot.EIXAM.estat(); return { x: s.hero.x, y: s.hero.y, walk: s.hero.walk, load: s.load }; });
    await toc('touchStart', 180, 560);
    for (let i = 1; i <= 8; i++) await toc('touchMove', 180 + i * 6, 560);
    await page.waitForFunction(() => window.rebot.EIXAM.estat().s.load > 0.5, null, { timeout: 12000 });
    const a = await h();
    must(a.walk && a.x > 20 && Math.abs(a.y) < 4, `no camina cap a la dreta: ${JSON.stringify(a)}`);
    await R(() => { window.fuet = 0; const E = window.rebot.EIXAM.estat(); const f0 = E.apres.fuets; window.mira = () => E.apres.fuets - f0; });
    await toc('touchEnd');
    await page.waitForFunction(() => window.mira() > 0, null, { timeout: 5000 });
    await page.waitForTimeout(300);
    must(!(await h()).walk, 'segueix caminant sense el dit');
    // Enrere: pausa; i enrere altre cop, segueix
    await R(() => window.rebotBack());
    must(await obert(), 'enrere no fa pausa');
    await R(() => window.rebotBack());
    await page.waitForTimeout(300);
    must(!(await obert()), 'no surt de la pausa');
    return;
  }

  if (what === 'fardesat') {
    // Si el sistema tanca el joc a mig combat final, es reprèn tal com era, també embolcallat de fosca
    await entra();
    await R(() => window.rebot.manual(true));
    await pilot(true);
    await R(async (base) => {
      const X = await import(`${base}js/eixam.js`);
      const E = window.rebot.EIXAM.estat();
      E.save.stats.nits = 3;
      E.s.calma = false;
      E.s.vencuts = ['cementiri', 'panta', 'farga'];
      X.arriba(E.s, 3);
      E.s.hero.hp = E.s.hero.maxHp = 400;
    }, base);
    must(await fins(25, 'E.s.boss && E.s.tm > 9'), 'no surt l’Apagallums');
    await deFase(1);
    await fins(0.8);
    const com = () => mira('({ nit: E.s.nit, grau: E.s.grau, mapa: E.s.mapa, t: E.s.t, fase: E.s.boss.fase, hp: E.s.boss.hp, mantell: E.s.boss.mantell, fanals: E.s.lamps.map((l) => l.lit).join(), llums: E.s.bolts.length, slots: E.s.slots.map((a) => a.ids.join("+") + a.lvl).join(" ") })');
    await R(() => window.rebotAmaga());
    const a = await com();
    must(a.nit === 'far' && a.mapa === 3 && a.fase === 2 && a.mantell === 2, `no és on havia de ser: ${JSON.stringify(a)}`);
    await page.reload();
    await page.waitForFunction(() => window.rebot && window.rebot.EIXAM.estat(), null, { timeout: 20000 });
    await page.waitForTimeout(400);
    must(JSON.stringify(await com()) === JSON.stringify(a), `no és el mateix combat: ${JSON.stringify([a, await com()])}`);
    await page.locator('.vel.on .boto', { hasText: 'Continua' }).click();
    await page.waitForFunction((t) => window.rebot.EIXAM.estat().s.t > t + 0.5, a.t, { timeout: 8000 });
    must(await mira('E.s.boss && !E.s.boss.dead && E.s.phase === "joc"'), 'en reprendre-ho, l’Apagallums no hi és');
    return;
  }
  if (what === 'represa') {
    await entra();
    await R(() => window.rebot.manual(true));
    await pilot(true);
    await fins(50);
    // Que ja hagi sortit la pista d'algun enemic: també s'ha de recordar
    for (let i = 0; i < 8 && !(await R(() => Object.keys(window.rebot.save.pistes).length)); i++) await fins(15);
    const mira = () => R(() => { const { s, pausat } = window.rebot.EIXAM.estat(); return { t: s.t, n: s.level, k: s.kills, a: s.slots.map((x) => x.ids.join('+') + x.lvl).join(' '), pausat, pistes: Object.keys(window.rebot.save.pistes).sort().join() }; });
    await R(() => window.rebotAmaga());
    const a = await mira();
    must(a.pistes, 'en dos minuts no ha sortit cap pista d’enemic');
    await page.reload();
    await page.waitForFunction(() => window.rebot && window.rebot.EIXAM.estat(), null, { timeout: 20000 });
    await page.waitForTimeout(400);
    const b = await mira();
    must(b.t === a.t && b.n === a.n && b.k === a.k && b.a === a.a, `no és la mateixa nit: ${JSON.stringify([a, b])}`);
    must(b.pistes === a.pistes, `les pistes ensenyades no es recorden: ${JSON.stringify([a.pistes, b.pistes])}`);
    must(b.pausat, 'no comença en pausa');
    await page.locator('.vel.on .boto', { hasText: 'Continua' }).click();
    await page.waitForFunction((t) => window.rebot.EIXAM.estat().s.t > t + 0.3, b.t, { timeout: 8000 });
    // Abandonar-la l'esborra: en tornar a obrir el joc, s'és al campament
    await R(() => window.rebotBack());
    await page.locator('.vel.on .boto.fluix').last().click();
    await page.waitForTimeout(200);
    await page.locator('.vel.on .boto.fluix').last().click();
    await page.waitForTimeout(600);
    must(/Retirada/.test(await page.locator('.vel.on').innerText()), 'no surt el resultat');
    await page.reload();
    await page.waitForFunction(() => window.rebot && document.querySelector('.camp.on'), null, { timeout: 20000 });
    must(await R(() => window.rebot.g.mode === 'camp'), 'la nit abandonada torna');
    return;
  }

  await page.waitForFunction(() => window.rebot.EIXAM.estat(), null, { timeout: 20000 });
  await R(() => window.rebot.manual(true));

  // Venç el cap final que hi ha: la gent fuig, el seu tresor s'obre amb la ruleta i s'alça el portal
  const venc = async (nit) => {
    const gira = () => page.locator('.vel.on.ruleta').count();
    await R(() => { const E = window.rebot.EIXAM.estat(); const { s } = E; s.hero.hp = s.hero.maxHp; s.boss.roent = false; s.boss.shut = 0; s.boss.hp = 1; });
    must(await fins(12, '!E.s.boss'), 'el cap final no cau');
    // Que no hi vagi sol, a buscar el tresor, i que es vegi: el jugador automàtic ho obre tot sense plafons
    await R(() => { const E = window.rebot.EIXAM.estat(); E.pilot = () => ({ x: 0, y: 0 }); window.tria = E.auto; E.auto = null; });
    must((await mira('E.s.vencuts.join()')) === nit && (await mira('E.s.phase')) === 'joc', `el cap vençut: ${await mira('E.s.vencuts.join()')}`);
    must((await fins(6, 'E.portalT > 0.9', true)) || (await page.waitForSelector('.vel.on.ruleta', { timeout: 4000 }).then(() => true, () => false)), 'no s’alça el portal');
    await R(() => { const E = window.rebot.EIXAM.estat(); E.pilot = () => { const t = E.s.picks.find((p) => p.k === 'tresor'); if (!t) return { x: 0, y: 0 }; const d = Math.hypot(t.x - E.s.hero.x, t.y - E.s.hero.y) || 1; return { x: (t.x - E.s.hero.x) / d, y: (t.y - E.s.hero.y) / d }; }; });
    if (!(await gira())) await fins(12, 'false', true);
    // Si un enemic fort havia deixat una ulti allà a la vora, primer s'obre la tria
    if (await page.locator('.vel.on .eixam-ulti').count()) {
      await page.locator('.eixam-ulti .carta.ulti').first().click();
      await page.waitForTimeout(700);
      if (!(await gira())) await fins(12, 'false', true);
    }
    must(await gira(), 'el tresor no s’obre amb la ruleta');
    await page.waitForFunction(() => document.querySelector('.eixam-ruleta.feta'), null, { timeout: 9000 });
    await page.waitForTimeout(700);
    must((await page.locator('.eixam-ruleta .que').count()) >= 3, 'el tresor porta menys de tres coses');
    await alLloc('el tresor');
    await shot(`eixam-tresor-${nit}.jpg`);
    await surtRuleta();
    await R(() => { window.rebot.EIXAM.estat().auto = window.tria; });
    await fins(1.5);
    must((await mira('E.s.phase')) === 'joc' && (await mira('E.s.portal && !E.s.picks.some((p) => p.k === "tresor")')), 'després del tresor no es pot seguir');
  };

  if (what === 'tria') {
    await pilot(false);
    // Pel camí es pot trobar un altar, que també dona a triar: se n'agafa una i se segueix fins que puja de nivell
    for (let i = 0; i < 6; i++) {
      await fins(60);
      if (!(await obert()) || /^Nivell/.test(await page.locator('.vel.on .titol').innerText())) break;
      await page.waitForTimeout(350);
      await page.locator('.vel.on .carta.eix').first().click();
      await page.waitForTimeout(400);
    }
    must(await obert(), 'no ha pujat de nivell en un minut');
    // Amb les monedes justes per canviar-les un cop (el preu puja amb els cofres que ha obert); el plafó s'obre un altre cop, que és quan mira què hi ha
    const costa = +(await page.locator('.vel.on .boto.canvi').innerText()).replace(/\D/g, '');
    await R((n) => { const E = window.rebot.EIXAM.estat(); E.s.gold = n + 1; window.rebot.UI.close(true); window.rebot.steps(1); }, costa);
    const cartes = () => page.locator('.vel.on .carta.eix').evaluateAll((L) => L.map((e) => e.dataset.id));
    const abans = await cartes();
    must(abans.length === 3, `${abans.length} targetes`);
    await page.waitForTimeout(600);
    const f = await cap();
    must(!f.length, `fora de lloc: ${f.join(' · ')}`);
    await shot('290-eixam-tria.jpg');
    // Amb prou monedes es poden canviar les tres targetes; després ja no n'hi ha prou
    const or = await R(() => window.rebot.EIXAM.estat().s.gold);
    const canvi = page.locator('.vel.on .boto.canvi');
    const preu = +(await canvi.innerText()).replace(/\D/g, '');
    must(preu > 0 && or >= preu, `no es poden canviar, amb ${or} monedes: ${await canvi.innerText()}`);
    await canvi.click();
    await page.waitForTimeout(600);
    const ara = await cartes();
    must(ara.length === 3 && ara.every((id) => !abans.includes(id)), `no han canviat: ${abans} → ${ara}`);
    must((await R(() => window.rebot.EIXAM.estat().s.gold)) === or - preu, 'no ha cobrat el canvi');
    const n = await R(() => window.rebot.EIXAM.estat().s.slots.length);
    await page.locator('.vel.on .carta.eix').first().click();
    await page.waitForTimeout(400);
    must(await R(([id, k]) => { const { s } = window.rebot.EIXAM.estat(); return s.slots.length >= k && s.slots.some((a) => a.ids.includes(id)); }, [ara[0], n]), `no ha agafat ${ara[0]}`);
    must(!(await obert()), 'el panell no es tanca');
    return;
  }
  if (what === 'mostres') {
    // Que es vegi què fas: a cada targeta, l'objecte; l'estrena d'un de nou; l'anell que s'omple; i qui ha fet el mal
    const quin = [q.get('idioma'), q.has('text') && 'gran'].filter(Boolean).join('-');
    const foto = (nom, n) => shot(quin ? `eixam-${nom}-${quin}.jpg` : `${n}-eixam-${nom}.jpg`);
    await R(async (base) => {
      const [X, P] = await Promise.all([import(`${base}js/eixam.js`), import(`${base}js/eixam-panells.js`)]);
      window.rebot.manual(true);
      const J = window.rebot.EIXAM;
      // Què es veu a cada finestreta: un número que canvia si el dibuix canvia
      const mira = () => [...document.querySelectorAll('.vel.on .mostra > canvas')].map((cv) => {
        const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
        let t = 0;
        for (let i = 0; i < d.length; i += 52) t = (t * 31 + d[i]) % 1000003;
        return t;
      });
      Object.assign(window, { X, P, J, mira });
      const { hero } = J.estat().s;
      hero.hp = hero.maxHp;
      hero.inv = 1e9; // s'està quiet una bona estona, i no ha de caure
    }, base);
    const missing = () => R(() => window.rebot.I18N.missing());
    // La tria: a cada targeta, el dibuix de l'objecte i prou, i tot es veu sense baixar
    await R(() => {
      const E = J.estat();
      const { s } = E;
      s.pending = 0;
      window.L = [X.carta(s, 'tall', 2), X.carta(s, 'cometa', 1), X.carta(s, 'pedra', 0)];
      P.tria({ s, level: 23, ofertes: L, queden: 0, onPick: (o) => X.take(s, o), or: s.gold, preu: X.preuCanvi(s), save: E.save, onCanvi: () => {} });
    });
    await page.waitForTimeout(700);
    const A = await R(() => {
      const v = document.querySelector('.vel.on');
      return { icones: [...v.querySelectorAll('.carta.eix')].map((c) => c.querySelectorAll('.ic > .icona').length), mostres: v.querySelectorAll('.mostra').length, sobra: v.scrollHeight - v.clientHeight, peu: Math.round(window.innerHeight - v.querySelector('.peu-tria').getBoundingClientRect().bottom) };
    });
    must(A.icones.join() === '1,1,1' && !A.mostres, `les targetes de pujar de nivell: ${JSON.stringify(A)}`);
    must(A.sobra <= 0 && A.peu >= 0, `la tria no hi cap sencera: ${JSON.stringify(A)}`);
    must(!(await cap()).length, `la tria, fora de lloc: ${JSON.stringify(await cap())}`);
    must(!(await missing()).length, `sense traduir: ${JSON.stringify(await missing())}`);
    await foto('mostres', 385);
    // Triar la Cometa: el primer cop que ataca, tot s'alenteix i en surt el nom. Només el primer
    await page.locator('.vel.on .carta.eix').nth(1).click();
    await page.waitForTimeout(400);
    must(!(await obert()) && !(await R(() => J.avancaMostres(0.01))), 'en tancar la tria encara hi ha mostres');
    const B = await R(() => {
      const E = J.estat();
      const { s } = E;
      const r = { calma: document.documentElement.classList.contains('calma') };
      window.rebot.steps(900, () => !!E.estrena);
      if (!E.estrena) return r;
      r.id = E.estrena.id;
      const t = s.t;
      window.rebot.steps(40);
      Object.assign(r, { corre: (s.t - t) / (40 / 60), focus: E.focus, encara: !!E.estrena });
      return r;
    });
    must(B.id === 'cometa' && B.encara, `no s'estrena: ${JSON.stringify(B)}`);
    must(B.calma ? B.corre > 0.95 && B.focus < 0.02 : B.corre < 0.6 && B.focus > 0.8, `el temps de l'estrena: ${JSON.stringify(B)}`);
    await foto('estrena', 386);
    const C = await R(() => {
      const E = J.estat();
      const { s } = E;
      const a = s.slots.find((x) => x.ids[0] === 'cometa');
      const K = [];
      let altre = 0;
      let llum = 0;
      window.rebot.steps(120, () => !E.estrena);
      window.rebot.steps(600, () => {
        const c = E.compas.get(a);
        K.push(c.k);
        llum = Math.max(llum, c.llum);
        if (E.estrena) altre++;
        s.pending = 0;
        return false;
      });
      return { altre, min: Math.min(...K), max: Math.max(...K), llum, obert: !!document.querySelector('.vel.on') };
    });
    must(!C.altre, 'la Cometa s’estrena dues vegades');
    must(C.min < 0.15 && C.max > 0.85 && C.llum > 0.8, `l'anell no s'omple: ${JSON.stringify(C)}`);
    await R(() => window.rebot.UI.close(true));
    // La fornal: el que en sortirà, en gran
    await R(() => {
      const { s } = J.estat();
      s.slots = s.slots.filter((a) => a.ids[0] !== 'cometa');
      X.take(s, { id: 'espurna', lvl: 3, rar: 0 });
      for (const a of s.slots) if (a.ids[0] === 'orbes') a.lvl = 3;
      X.refresca(s);
      P.fornal({ s, premi: null, parelles: X.fusions(s), onFuse: () => {}, onSkip: () => {}, mostra: J.mostra });
    });
    await page.waitForTimeout(700);
    const F = await R(() => {
      const de = mira();
      for (let i = 0; i < 10; i++) J.avancaMostres(1 / 30);
      const e = document.querySelector('.vel.on .mostra');
      return { de, a: mira(), ample: e && e.clientWidth / window.innerWidth };
    });
    must(F.de.length === 1 && F.de[0] !== F.a[0] && F.ample > 0.7, `la mostra de la fornal: ${JSON.stringify(F)}`);
    must(!(await cap()).length, `la fornal, fora de lloc: ${JSON.stringify(await cap())}`);
    await foto('mostres-fornal', 387);
    await R(() => window.rebot.UI.close(true));
    // Una bona estona de partida, i a la pausa: qui ha fet el mal i cada artefacte en acció
    await R(() => { const { hero } = J.estat().s; hero.hp = hero.maxHp = 400; });
    await pilot(true);
    await fins(40);
    await R(() => {
      window.rebot.UI.close(true);
      P.llista({ s: J.estat().s, onClose: () => {}, mostra: J.mostra });
    });
    await page.waitForTimeout(700);
    const G = await R(() => {
      const { s } = J.estat();
      const files = [...document.querySelectorAll('.vel.on .fila-mal')].map((f) => [f.querySelector('.nom-mal, .reaccio').textContent, parseFloat(f.querySelector('b').textContent.replace('<', ''))]);
      const n = J.avancaMostres(1 / 30);
      const totes = document.querySelectorAll('.vel.on .mostra').length;
      const llista = document.querySelector('.vel.on .rotlle');
      [...document.querySelectorAll('.vel.on .mostra')].pop().scrollIntoView({ block: 'center' });
      const baix = [];
      for (let i = 0; i < 12; i++) baix.push(J.avancaMostres(1 / 30));
      const buides = [...document.querySelectorAll('.vel.on .mostra > canvas')].slice(-1).map((cv) => cv.getContext('2d').getImageData(cv.width >> 1, cv.height >> 1, 1, 1).data[3]);
      llista.scrollTop = 0;
      for (let i = 0; i < 6; i++) J.avancaMostres(1 / 30);
      return { files, n, totes, atacants: s.slots.reduce((t, a) => t + a.ids.filter((id) => P.ataca([id])).length, 0), baix, buides };
    });
    const suma = G.files.reduce((t, f) => t + f[1], 0);
    must(G.files.length >= 3 && Math.abs(suma - 100) <= 4 && G.files.every((f) => f[0]), `qui ha fet el mal: ${JSON.stringify(G.files)}`);
    must(G.totes === G.atacants && G.n < G.totes && G.buides[0] === 255, `les finestretes de la pausa: ${JSON.stringify(G)}`);
    must(!(await cap()).length, `la pausa, fora de lloc: ${JSON.stringify(await cap())}`);
    must(!(await missing()).length, `sense traduir, a la pausa: ${JSON.stringify(await missing())}`);
    await foto('mostres-pausa', 388);
    await R(() => window.rebot.UI.close(true));
    // El final de la partida també ho diu
    await R(() => {
      const E = J.estat();
      Object.assign(E.s, { phase: 'mort', tornat: true });
      E.fiT = 9;
      J.tick(1 / 60);
    });
    await page.waitForTimeout(900);
    await analisi(page);
    must((await page.locator('.vel.on .qui-pica .fila-mal').count()) >= 3, 'el final no diu qui ha fet el mal');
    must(!(await cap()).length, `el final, fora de lloc: ${JSON.stringify(await cap())}`);
    must(!(await missing()).length, `sense traduir, al final: ${JSON.stringify(await missing())}`);
    await foto('mostres-final', 389);
    return;
  }
  if (what === 'pujades') {
    // Les pujades amb raresa: el color i la cinta de cada targeta, i els números d'abans i de després, que són els que hi haurà
    const quin = [q.get('idioma'), q.has('text') && 'gran'].filter(Boolean).join('-');
    const { mal, r } = await R(async (base) => {
      const [X, P] = await Promise.all([import(`${base}js/eixam.js`), import(`${base}js/eixam-panells.js`)]);
      const E = window.rebot.EIXAM.estat();
      const { s } = E;
      window.rebot.manual(true);
      Object.assign(window, { X, P });
      for (let i = 0; i < 4; i++) X.take(s, X.carta(s, 'tall', i % 3));
      // Un nivell rodó, repartit de debò: n'hi ha, com a mínim, una de rara
      s.level = 10;
      s.pending = 1;
      window.rebot.steps(2);
      return { mal: s.level, r: [...document.querySelectorAll('.vel.on .carta.eix')].map((c) => +c.className.match(/rar(\d)/)[1]) };
    }, base);
    must(mal === 10 && r.length === 3 && Math.max(...r) >= 2, `al nivell 10 no en surt cap de rara: ${r}`);
    await page.waitForTimeout(500);
    must(!(await cap()).length, `la tria, fora de lloc: ${JSON.stringify(await cap())}`);
    await R(() => window.rebot.UI.close(true));
    // Tres de triades, per veure-les bé: una llegendària, una poc comuna que encara canvia de forma i una de nova
    await R(() => {
      const E = window.rebot.EIXAM.estat();
      const { s } = E;
      s.pending = 0;
      window.tria = null;
      const L = [X.carta(s, 'tall', 3), X.carta(s, 'orbes', 1), X.carta(s, 'cometa', 0)];
      window.L = L;
      P.tria({ s, level: 23, ofertes: L, queden: 0, onPick: (o) => { X.take(s, o); window.tria = o; }, or: s.gold, preu: X.preuCanvi(s), save: E.save, onCanvi: () => {} });
    });
    await page.waitForTimeout(1300);
    const C = await page.locator('.vel.on .carta.eix').evaluateAll((L) => L.map((c) => ({ rar: c.className.match(/rar(\d)/)[1], cinta: (c.querySelector('.cinta') || {}).textContent, n: [...c.querySelectorAll('.numero')].map((x) => [x.dataset.k, (x.querySelector('s') || {}).textContent, x.querySelector('b').textContent]) })));
    must(C[0].rar === '3' && C[1].rar === '1' && C[2].rar === '0' && C[0].cinta && C[1].cinta && !C[2].cinta, `les rareses: ${JSON.stringify(C)}`);
    must(C[0].n.length === 3 && C[0].n.every(([, a, b]) => a && b && a !== b) && C[1].n.length >= 2 && C[2].n.length >= 2, `els números: ${JSON.stringify(C)}`);
    must(!(await cap()).length, `les targetes, fora de lloc: ${JSON.stringify(await cap())}`);
    must(!(await R(() => window.rebot.I18N.missing())).length, `sense traduir: ${JSON.stringify(await R(() => window.rebot.I18N.missing()))}`);
    await shot(quin ? `eixam-pujades-${quin}.jpg` : '380-eixam-pujades.jpg');
    // El que diu la primera és el que passa
    await page.locator('.vel.on .carta.eix').first().click();
    await page.waitForTimeout(400);
    const D = await R(() => {
      const { s } = window.rebot.EIXAM.estat();
      const a = s.slots.find((x) => x.ids[0] === 'tall');
      return { triat: !!window.tria, nivell: a.lvl + a.mes, q: [s.q.tall.n[2], s.q.tall.dmg[2] * s.st.dmg, s.q.tall.r[2]], cim: s.cim, llegendes: s.llegendes };
    });
    must(D.triat && D.nivell === 8 && D.cim === 8 && D.llegendes >= 1, `no ha pujat: ${JSON.stringify(D)}`);
    must(!(await obert()), 'el panell no es tanca');
    // Un talismà amb més raresa dona més, i el text ja diu el número que toca, sense repetir-lo a sota
    const T = await R(() => {
      const E = window.rebot.EIXAM.estat();
      const { s } = E;
      return ['molla', 'malla', 'metxa'].map((id) => [0, 1].map((r) => {
        const o = X.carta(s, id, r);
        P.tria({ s, level: 5, ofertes: [o], queden: 0, onPick: () => {}, or: 0, preu: 9, save: E.save, onCanvi: () => {} });
        const c = [...document.querySelectorAll('.vel.on .carta.eix')].pop();
        const out = { id, text: c.querySelector('.desc').textContent, files: c.querySelectorAll('.numero').length };
        window.rebot.UI.close(true);
        return out;
      }));
    });
    const xifra = (o) => +o.text.match(/\d+/)[0];
    must(T.every(([a, b]) => xifra(b) > xifra(a) && !a.files && !b.files), `el text dels talismans: ${JSON.stringify(T)}`);
    // Una fusió que ha anat pujant, dos artefactes fosos i un de nou que ja ve a nivell 3
    await R(() => {
      const E = window.rebot.EIXAM.estat();
      const { s } = E;
      s.slots = [X.fusio('constellacio'), { ...X.fusio('fil'), own: false, ids: ['martell', 'oli'], lvl: 3 }, ...s.slots.slice(1, 3)];
      X.refresca(s);
      for (let i = 0; i < 5; i++) X.take(s, X.carta(s, 'constellacio', i % 3));
      for (let i = 0; i < 3; i++) X.take(s, X.carta(s, 'martell', i % 3));
      P.tria({ s, level: 31, ofertes: [X.carta(s, 'constellacio', 2), X.carta(s, 'martell', 1), X.carta(s, 'ganivet', 3)], queden: 0, onPick: () => {}, or: s.gold, preu: X.preuCanvi(s), save: E.save, onCanvi: () => {} });
    });
    await page.waitForTimeout(1300);
    must(!(await cap()).length, `les fusions, fora de lloc: ${JSON.stringify(await cap())}`);
    must(!(await R(() => window.rebot.I18N.missing())).length, 'sense traduir, a les fusions');
    await shot(quin ? `eixam-pujades-fusio-${quin}.jpg` : '381-eixam-pujades-fusio.jpg');
    await R(() => window.rebot.UI.close(true));
    // I a la pausa, els números que té ara tot el que es porta
    await R(() => {
      const { s } = window.rebot.EIXAM.estat();
      P.llista({ s, onClose: () => {} });
    });
    await page.waitForTimeout(700);
    must((await page.locator('.vel.on .numero').count()) >= 8, 'la llista no diu els números');
    must(!(await cap()).length, `la llista, fora de lloc: ${JSON.stringify(await cap())}`);
    must(!(await R(() => window.rebot.I18N.missing())).length, 'sense traduir, a la llista');
    await shot(quin ? `eixam-pujades-llista-${quin}.jpg` : '382-eixam-pujades-llista.jpg');
    await R(() => window.rebot.UI.close(true));
    // Al camp, sota cada artefacte hi ha el nivell on és
    await pilot(true);
    await fins(14);
    await R(() => window.rebot.UI.close(true));
    await fins(0.4, 'E.s.foes.length > 12');
    must(await R(() => window.rebot.EIXAM.estat().s.slots.some((a) => a.lvl + a.mes > 5)), 'cap artefacte no passa del nivell 5');
    await shot(quin ? `eixam-pujades-camp-${quin}.jpg` : '383-eixam-pujades-camp.jpg');
    return;
  }
  if (what === 'cartes') {
    // Cada carta diu de quina mena és l'atac i quines reaccions noves obriria amb el que ja es porta; de les no vistes, només que n'hi ha
    await pilot(false);
    let trobada = false;
    for (let i = 0; i < 8 && !trobada; i++) {
      await fins(90);
      must(await obert(), 'no puja de nivell');
      await page.waitForTimeout(250);
      trobada = await R(() => !!document.querySelector('.vel.on .carta.eix .reaccions'));
      const f = await cap();
      must(!f.length, `fora de lloc: ${f.join(' · ')}`);
      if (trobada) break;
      await page.locator('.vel.on .carta.eix').first().click();
      await page.waitForTimeout(450);
    }
    must(trobada, 'cap carta no diu quina reacció obre');
    const L = await R(async (base) => {
      const D = await import(`${base}js/eixam-dades.js`);
      const { menesDe } = await import(`${base}js/eixam-reaccions.js`);
      const { s } = window.rebot.EIXAM.estat();
      const { save, I18N } = window.rebot;
      const meves = new Set(s.slots.flatMap((a) => menesDe(a.ids)));
      return [...document.querySelectorAll('.vel.on .carta.eix')].filter((c) => D.ARTEFACTES[c.dataset.id]).map((c) => {
        const id = c.dataset.id;
        const nou = !s.slots.some((a) => a.ids.includes(id));
        const seva = menesDe([id]);
        const R = nou ? seva.filter((m) => !meves.has(m)).flatMap((m) => [...meves].map((k) => D.reaccioDe(m, k))) : [];
        const vistes = R.filter((r) => save.reaccions[r]);
        return { id, menes: c.querySelectorAll('.rar .mena').length === seva.length, linies: c.querySelectorAll('.reaccions .mena').length === R.length, interrogants: c.querySelectorAll('.per-veure').length === R.length - vistes.length, noms: vistes.every((r) => c.innerText.includes(I18N.tr(D.REACCIONS[r].name))) };
      });
    }, base);
    must(L.every((o) => o.menes && o.linies && o.interrogants && o.noms), `les cartes no diuen el que toca: ${JSON.stringify(L)}`);
    const sense = (await R(() => window.rebot.I18N.missing())).filter((t) => t !== 'Rebot');
    must(!sense.length, `sense traduir: ${JSON.stringify(sense)}`);
    await page.waitForTimeout(500);
    await shot(q.get('idioma') ? `eixam-cartes-${q.get('idioma')}.jpg` : '359-eixam-cartes.jpg');
    return;
  }
  if (what === 'primera') {
    // Dos atacs de mena diferent: el primer cop marca, el segon fa reaccionar, i la primera vegada de totes s'atura el temps un moment i s'explica
    await pilot(true);
    await R(() => { window.rebot.save.stats.nits = 3; });
    const granats = await R(() => window.rebot.save.granats);
    must(await fins(25, 'E.s.re.total > 0'), 'cap reacció en mig minut');
    const a = await R(() => { const E = window.rebot.EIXAM.estat(); return { n: E.s.re.n, vistes: E.save.reaccions, granats: E.save.granats, lent: E.lent, avis: [E.avis, ...E.cua].filter((x) => x && x.reaccio).map((x) => x.reaccio) }; });
    must(JSON.stringify(a.n) === '{"setdesang":1}' && a.vistes.setdesang === 1 && a.granats === granats + 5 && a.lent > 0 && a.avis.join() === 'setdesang', `la primera reacció: ${JSON.stringify(a)}`);
    must(await fins(5, 'E.avis && E.avis.reaccio'), 'el rètol no surt');
    await R(() => window.rebot.steps(26));
    await shot('356-eixam-reaccio-nova.jpg');
    // La segona vegada ja no s'explica ni dona cap vidre
    must(await fins(25, 'E.s.re.total > 3 && !E.avis'), 'no en fa més');
    const b = await R(() => { const E = window.rebot.EIXAM.estat(); return { granats: E.save.granats, cua: E.cua.filter((x) => x.reaccio).length, vegades: E.save.reaccions.setdesang, noves: Object.keys(E.save.reaccions).length + Object.keys(E.save.trob).length }; }); // el jugador automàtic també pot haver obert un cofre: cada troballa nova en dona cinc més
    must(b.granats === granats + 5 * b.noves && !b.cua && b.vegades > 3, `la segona: ${JSON.stringify(b)}`);
    // A la pausa, el receptari compta les que s'han vist
    await R(() => window.rebotBack());
    const llibre = await page.locator('.vel.on .llibre').innerText();
    const vist = await R(() => { const { save } = window.rebot; return [save.receptes, save.reaccions, save.trob].reduce((n, o) => n + Object.keys(o).length, 0); });
    must(vist >= 1 && llibre.split('\n').some((l) => l.startsWith(`${vist}/`)), `la pausa no compta el que s’ha vist: ${llibre} (${vist})`);
    return;
  }
  if (what === 'cadena') {
    // Reaccions seguides: el comptador puja, cada fita dona el seu premi i, si passa massa estona, es trenca. Al final de la nit, la més llarga
    await pilot(true);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.save.stats.nits = 3; E.s.hero.hp = E.s.hero.maxHp = 20; });
    await R(() => { const E = window.rebot.EIXAM.estat(); const { s } = E; window.or = 0; E.pilot = ((f) => (o) => { if (s.re.cadena.n < 10) window.or = s.tro.guanyat; return f(o); })(E.pilot); });
    must(await fins(60, 'E.s.re.cadena.n === 10'), 'la cadena no arriba a deu');
    must(await R(() => window.rebot.EIXAM.estat().s.tro.guanyat >= window.or + 3), 'la fita de deu no dona monedes');
    must(await fins(90, 'E.s.re.cadena.n >= 27 && E.s.re.cadena.t > 0.6 && !E.avis'), 'la cadena no arriba a vint-i-set');
    await R(() => window.rebot.steps(4));
    await shot('357-eixam-cadena.jpg');
    const max = await R(() => { const { s } = window.rebot.EIXAM.estat(); s.slots.length = 1; s.foes.forEach((e) => { e.mena = null; }); return s.re.cadena.max; });
    must(await fins(20, 'E.s.re.cadena.n === 0'), 'la cadena no es trenca mai');
    must(max >= 27, `la més llarga: ${max}`);
    // Al resultat de la nit hi surt la cadena més llarga
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.revives = 0; s.hero.hp = 1; s.hero.maxHp = 1; s.st.armor = 0; });
    for (let i = 0; i < 6 && !(await obert()); i++) await fins(20);
    await page.waitForTimeout(900);
    await analisi(page);
    const fi = await page.locator('.vel.on').innerText();
    must(/cadena/i.test(fi) && new RegExp(`×${await R(() => window.rebot.EIXAM.estat() ? window.rebot.EIXAM.estat().s.re.cadena.max : 0) || max}`).test(fi), `el resultat no ho diu: ${fi}`);
    must(!(await cap()).length, `al resultat hi ha coses fora de lloc: ${JSON.stringify(await cap())}`);
    await shot('eixam-cadena-fi.jpg');
    return;
  }
  if (what === 'totes') {
    // Les vint-i-una, una per una, sobre una rotllana d'enemics: totes es dibuixen i cap no travessa la pantalla
    await fins(0.2);
    const ids = await R(async (base) => {
      const D = await import(`${base}js/eixam-dades.js`);
      const E = window.rebot.EIXAM.estat();
      E.pilot = () => ({ x: 0, y: 0 });
      E.auto = () => null;
      E.save.stats.nits = 3;
      const mostra = { ...E.s.foes[0] };
      window.rotllana = () => {
        const { s } = E;
        for (const k of ['foes', 'shots', 'ghosts', 'pools', 'gems', 'picks']) s[k].length = 0;
        s.slots.length = 0;
        Object.assign(s.clock, { spawn: -1e9, flock: 1e9, elite: 1e9, terra: 1e9 });
        s.re = { ...s.re, cd: {}, cua: [], elms: [], ecos: [] };
        E.avis = null;
        E.cua.length = 0;
        s.hero.hp = s.hero.maxHp; // s'està quiet al mig de la rotllana: sense refer-lo, no arriba viu a l'última
        for (let i = 0; i < 13; i++) {
          const an = (i * Math.PI) / 6;
          const d = i ? (i % 2 ? 17 : 29) : 0;
          s.foes.push({ ...mostra, tick: [...mostra.tick], id: s.ids++, x: s.hero.x + 62 + Math.cos(an) * d, y: s.hero.y - 30 + Math.sin(an) * d, vx: 0, vy: 0, kx: 0, ky: 0, hp: 4000, maxHp: 4000, stun: 0.01, dead: false, mena: null, menaT: 0, reT: 0 });
        }
        return s.foes[s.foes.length - 13];
      };
      return Object.keys(D.REACCIONS);
    }, base);
    must(ids.length === 21, `${ids.length} reaccions`);
    for (const id of ids) {
      const o = await R((id) => {
        const E = window.rebot.EIXAM.estat();
        const e = window.rotllana();
        const abans = (E.s.by[`r_${id}`] || 0);
        E.s.re.cua.push({ id, e: e.id, x: e.x, y: e.y, t: 0 });
        window.rebot.steps(9);
        const vistes = E.save.reaccions[id];
        window.rebot.steps(45);
        return { mal: (E.s.by[`r_${id}`] || 0) - abans, vistes };
      }, id);
      must(o.mal > 0 && o.vistes >= 2, `${id}: ${JSON.stringify(o)}`);
    }
    await R(() => { const E = window.rebot.EIXAM.estat(); const e = window.rotllana(); E.s.re.cua.push({ id: 'vapor', e: e.id, x: e.x, y: e.y, t: 0 }); window.rebot.steps(12); });
    await shot(q.get('calma') ? 'eixam-totes-calma.jpg' : 'eixam-totes.jpg');
    return;
  }
  if (what === 'cofre') {
    // El primer cofre del camp: el preu es veu a sobre; sense prou or no s'obre i diu quant en falta; amb prou, s'hi va i gira la ruleta
    await R(() => {
      const E = window.rebot.EIXAM.estat();
      const { s } = E;
      E.save.stats.nits = 3; // que no surtin les indicacions de com es juga, que van primer
      s.hero.inv = 1e9;
      s.need = 1e9;
      // El cofre de més a prop (al camp n'hi ha a cada banda), i l'heroi, a quaranta passes
      const c = (window.cofre = s.cofres.filter((o) => !o.obert).sort((a, b) => Math.hypot(a.x - s.hero.x, a.y - s.hero.y) - Math.hypot(b.x - s.hero.x, b.y - s.hero.y))[0]);
      window.id = c.id;
      Object.assign(s.hero, { x: c.x - 46, y: c.y + 14 });
      [E.cam.x, E.cam.y] = [s.hero.x, s.hero.y - 8];
      window.va = () => { const o = E.s.cofres.find((k) => k.id === window.id); const [dx, dy] = [o.x - E.s.hero.x, o.y - E.s.hero.y]; const d = Math.hypot(dx, dy); return d < 9 ? { x: 0, y: 0 } : { x: dx / d, y: dy / d }; };
      E.pilot = () => ({ x: 0, y: 0 });
      s.gold = 2;
      E.apres.camina = 9;
      E.apres.fuets = 9;
    });
    await fins(1);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.s.gold = 2; E.pilot = window.va; });
    must(await fins(3, 'E.fx.nums.some((n) => /^Falt(a|en) \\d+ mone/.test(n.text))'), `no diu quant en falta: ${JSON.stringify(await mira('E.fx.nums.map((n) => n.text)'))}`);
    must(!(await obert()) && (await mira('!E.s.cofres.find((c) => c.id === window.id).obert && E.s.gold < 14 && E.s.tro.vistos === 0')), 's’ha obert sense pagar');
    // S'aparta; amb prou or, el preu s'il·lumina i surt la indicació
    await R(() => { const E = window.rebot.EIXAM.estat(); E.pilot = () => ({ x: -1, y: 0.2 }); });
    await fins(0.8);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.pilot = () => ({ x: 0, y: 0 }); E.s.gold = 23; E.avis = null; E.cua.length = 0; });
    await fins(1.2);
    must(/prou or/.test(await mira('E.pista || ""')), `no surt la indicació del primer cofre: ${await mira('E.pista')}`);
    must(await mira('E.or.apunt'), 'el preu no s’il·lumina');
    await R(() => { const E = window.rebot.EIXAM.estat(); const i = E.s.hero.inv; E.s.hero.inv = 0; window.rebot.EIXAM.tick(0); E.s.hero.inv = i; });
    await shot('361-eixam-cofre.jpg');
    const or = await mira('E.s.gold');
    await R(() => { window.rebot.EIXAM.estat().pilot = window.va; });
    await fins(3, 'false', true);
    must(await page.locator('.vel.on.ruleta').count(), 'no s’obre la ruleta');
    const d = await mira('({ or: E.s.gold, n: E.s.tro.total, oberts: E.s.tro.oberts, obert: E.s.cofres.find((c) => c.id === window.id).obert })');
    must(d.or <= or - 14 + 6 && d.n >= 1 && d.oberts === 1 && d.obert, `el cofre: ${JSON.stringify({ or, ...d })}`);
    await surtRuleta();
    must(!(await obert()), 'la ruleta no es tanca');
    // La nit continua, el cofre ja no es torna a obrir i el següent val més
    await fins(1.5);
    const f = await R(async (base) => { const T = await import(`${base}js/eixam-troballes.js`); const { s } = window.rebot.EIXAM.estat(); return { preu: T.preu(s), n: s.tro.total, vist: Object.keys(window.rebot.save.trob).length, pista: window.rebot.EIXAM.estat().pista }; }, base);
    must(f.preu > 14 && f.n === d.n && f.vist >= 1 && !/prou or/.test(f.pista || ''), `després del primer cofre: ${JSON.stringify(f)}`);
    return;
  }
  if (what === 'alvol') {
    // Un cofre corrent s'obre sense parar la partida i diu què ha tocat allà mateix; la ruleta, per als primers i per al que és rar. I una pujada de nivell no ve enganxada a l'última parada
    const quin = q.get('idioma') || '';
    await R(() => {
      const E = window.rebot.EIXAM.estat();
      E.save.stats.nits = 3;
      Object.assign(E.apres, { camina: 9, fuets: 9 });
      E.s.need = E.s.hero.inv = 1e9;
      E.pilot = () => ({ x: 0, y: 0 });
      // La raresa del que surt depèn de l'atzar: es tria la partida que toca
      window.cofre = (rar, seguits = 400) => {
        const { s } = E;
        for (let i = 0; i < seguits; i++) {
          s.chests = 1;
          E.caiguts.push([s.hero.x, s.hero.y]);
          const abans = s.slots.map((a) => a.mes || 0).join();
          const tenia = JSON.stringify(s.slots);
          E.senyals.surten.length = 0;
          window.rebot.EIXAM.tick(1 / 60);
          const m = document.querySelector('.vel.on.ruleta');
          if (!!m === rar) return { parada: !!m, surt: E.senyals.surten.length, abans, tenia };
          if (m) return null; // que qui ho demana la tanqui
        }
        return null;
      };
    });
    await sensAvisos();
    const demana = async (rar) => {
      for (let i = 0; i < 30; i++) {
        const r = await R((k) => window.cofre(k), rar);
        if (r) return r;
        await surtRuleta();
      }
      return null;
    };
    // Els dos primers de la partida, amb ruleta sempre
    await R(() => { window.rebot.EIXAM.estat().girs = 0; });
    for (const n of [1, 2]) {
      const r = await R(() => window.cofre(true, 1));
      must(r && r.parada, `el cofre ${n} de la partida no fa girar la ruleta`);
      await surtRuleta();
    }
    // Després, un de corrent no para res, i el nom surt sencer a la pantalla, sense tapar l'heroi ni la seva vida
    const r = await demana(false);
    must(r && r.surt === 1 && !(await obert()), `un cofre corrent: ${JSON.stringify(r)}`);
    await fins(0.4);
    const on = await R(() => { const E = window.rebot.EIXAM.estat(); const [o] = E.senyals.surten; return { nom: o.nom, y: o.a[1], hero: E.s.hero.y, corre: !window.rebot.UI.isOpen() }; });
    must(on.nom && on.y <= on.hero - 60 && on.corre, `on surt: ${JSON.stringify(on)}`);
    await shot(quin ? `eixam-alvol-${quin}.jpg` : 'eixam-alvol.jpg');
    await fins(1.4);
    must((await mira('E.senyals.surten.length')) === 0, 'no se’n va');
    // Una de rara sí que para
    const g = await demana(true);
    must(g && g.parada, 'una cosa rara no fa girar la ruleta');
    // Amb la ruleta oberta es puja un nivell: surt tot seguit, com si fos la mateixa parada
    await R(() => { window.rebot.EIXAM.estat().s.pending = 1; });
    for (let i = 0; i < 40 && (await R(() => !!document.querySelector('.vel.on.ruleta'))); i++) {
      await page.waitForTimeout(120);
      await R(() => document.querySelector('.vel.on.ruleta') && window.rebotBack());
    }
    await R(() => window.rebot.steps(2));
    must(await page.locator('.eixam-tria').count(), 'la pujada no surt tot seguit de la ruleta');
    await page.waitForTimeout(400);
    await page.locator('.eixam-tria .carta').first().click();
    await page.waitForTimeout(500);
    // I una altra al cap d'un segon s'espera que s'hagi jugat una estona
    await fins(1);
    await R(() => { window.rebot.EIXAM.estat().s.pending = 1; });
    must(!(await fins(3)) && !(await obert()), 'la pujada següent no s’espera');
    await fins(2.5);
    must(await page.locator('.eixam-tria').count(), 'la pujada no arriba');
    const sense = (await R(() => window.rebot.I18N.missing())).filter((t) => t !== 'Rebot');
    must(!sense.length, `sense traduir: ${JSON.stringify(sense)}`);
    return;
  }
  if (what === 'doble') {
    // Cada tres nivells passat el 3, la pujada val el doble, i la targeta ho diu
    const quin = q.get('idioma') || '';
    await R(() => { const E = window.rebot.EIXAM.estat(); E.save.stats.nits = 3; E.s.need = E.s.hero.inv = 1e9; E.pilot = () => ({ x: 0, y: 0 }); });
    await fins(0.3);
    let n = 0;
    for (let i = 0; i < 12 && !n; i++) {
      await R(() => { const E = window.rebot.EIXAM.estat(); E.aire = 99; E.s.pending = 1; window.rebot.steps(1); });
      await page.waitForTimeout(400);
      n = await page.locator('.eixam-tria .fita').count();
      const f = await cap();
      must(!f.length, `fora de lloc: ${f.join(' · ')}`);
      if (!n) {
        await R(() => { window.rebot.EIXAM.estat().s.gold = 1e4; });
        await page.locator('.eixam-tria .carta').first().click();
        await page.waitForTimeout(400);
      }
    }
    must(n > 0, 'cap targeta no diu que val el doble');
    await shot(quin ? `eixam-doble-${quin}.jpg` : 'eixam-doble.jpg');
    const sense = (await R(() => window.rebot.I18N.missing())).filter((t) => t !== 'Rebot');
    must(!sense.length, `sense traduir: ${JSON.stringify(sense)}`);
    return;
  }
  if (what === 'ruleta') {
    // La ruleta: gira, cau en el que ha tocat, un toc la salta i un altre la tanca. De qualsevol raresa, i d'una, dues o tres tires
    const quin = q.get('idioma') || '';
    const net = async (on) => {
      const f = await cap();
      must(!f.length, `${on}, fora de lloc: ${f.join(' · ')}`);
      const surt = await R(() => [...document.querySelectorAll('.eixam-ruleta .que, .eixam-ruleta .que *')].map((e) => e.getBoundingClientRect()).filter((r) => r.width && (r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1)).length);
      must(!surt, `${on}: ${surt} textos fora de la pantalla`);
      const sense = (await R(() => window.rebot.I18N.missing())).filter((t) => t !== 'Rebot');
      must(!sense.length, `${on}, sense traduir: ${JSON.stringify(sense)}`);
    };
    await fins(0.5);
    // Que al darrere no s'hi llegeixin ni el nom de la nit ni les indicacions
    await R(() => { const E = window.rebot.EIXAM.estat(); E.save.stats.nits = 3; E.apres.camina = 9; E.avis = null; E.cua.length = 0; window.rebot.steps(1); E.avis = null; E.pista = null; window.rebot.EIXAM.tick(0); });
    const obre = (codi) => R((c) => (0, eval)(`(X) => { ${c} }`)(window.rebot.EIXAM), codi);
    // Una que ja es portava: diu el d'abans i el d'ara, i quantes en van
    await obre('X.estat().s.tro.n.llima = 3; X.ensenya([{ k: "tro", id: "llima", n: 3 }], [], true)');
    must((await page.locator('.eixam-ruleta .que').count()) === 0, 'diu què ha tocat abans que s’aturi');
    await page.waitForTimeout(q.get('calma') ? 150 : 1000);
    if (!quin) await shot('362-eixam-ruleta.jpg');
    await page.waitForFunction(() => document.querySelector('.eixam-ruleta.feta'), null, { timeout: 6000 });
    await page.waitForTimeout(500);
    const t = await page.locator('.eixam-ruleta').innerText();
    must(/12 → 18/.test(t) && /×3/.test(t), `la repetida: ${t}`);
    await net('una de repetida');
    await page.mouse.click(180, 560);
    await page.waitForTimeout(250);
    must(!(await obert()), 'un toc no la tanca');
    // Una de llegendària i nova, saltant-se la tira
    await obre('X.estat().s.tro.n.corona = 1; X.ensenya([{ k: "tro", id: "corona", n: 1 }], [], true)');
    await page.waitForTimeout(400);
    if (!q.get('calma')) await page.mouse.click(180, 560); // amb els efectes suaus no gira: ja surt parada
    await page.waitForTimeout(100);
    must(await page.locator('.eixam-ruleta.feta').count(), 'un toc no la salta');
    await page.waitForTimeout(260);
    await net('una de llegendària');
    await shot(quin ? `eixam-ruleta-${quin}.jpg` : '363-eixam-ruleta-llegendaria.jpg');
    must((await page.locator('.eixam-ruleta .nova').count()) === 1, 'no diu que és nova');
    await R(() => window.rebotBack());
    await page.waitForTimeout(250);
    // El cofre d'un enemic fort: tres artefactes de cop
    await obre('X.ensenya([{ id: "orbes", lvl: 3, mes: 2, rar: 2, canvis: [{ id: "orbes", k: "n", abans: 4, ara: 6 }, { id: "orbes", k: "dmg", abans: 21, ara: 27 }] }, { id: "tall", lvl: 2, mes: 0, rar: 1, canvis: [{ id: "tall", k: "dmg", abans: 18, ara: 26 }, { id: "tall", k: "cd", abans: 1.3, ara: 1.1 }] }, { k: "tro", id: "petard", n: 1 }], ["orbes", "tall", "cor"], false)');
    await page.waitForFunction(() => document.querySelector('.eixam-ruleta.feta'), null, { timeout: 8000 });
    await page.waitForTimeout(800);
    must((await page.locator('.eixam-ruleta .que').count()) === 3, 'no surten les tres');
    await net('tres de cop');
    await shot(quin ? `eixam-ruleta-${quin}-3.jpg` : '364-eixam-ruleta-tres.jpg');
    await R(() => window.rebotBack());
    await page.waitForTimeout(250);
    must(!(await obert()), 'no es tanca');
    return;
  }
  if (what === 'llocs') {
    // Els quatre llocs del camp, un darrere l'altre: l'altar (se'n tria una), l'altar gran (se n'enduen totes), la pedra que crida i l'ídol
    const quin = q.get('idioma') || '';
    const nom = (a, b) => (quin ? `eixam-llocs-${quin}-${a}.jpg` : b);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.save.stats.nits = 3; E.s.need = 1e9; E.pilot = (s) => ((s.hero.hp = s.hero.maxHp), { x: 0, y: 0 }); }); // sense pujades de nivell pel mig, i que no caigui
    const alCercle = (k) => R((k) => { const { s } = window.rebot.EIXAM.estat(); const l = s.indrets.L.find((o) => o.k === k); [s.hero.x, s.hero.y] = [l.x, l.y + 2]; }, k);
    const net = () => R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; E.cua.length = 0; for (const e of E.s.foes) if (!e.boss) e.dead = true; window.rebot.EIXAM.tick(0); });
    await fins(1.2);
    await net();
    must((await mira('E.s.indrets.L.map((l) => l.k).join()')) === 'altar,gran,pedra,idol', 'no hi són tots quatre');
    await shot(nom('camp', '391-eixam-llocs.jpg'));
    // L'altar: a mig omplir, i el plafó amb les tres
    await alCercle('altar');
    await fins(1.6);
    must((await mira('E.s.indrets.L[0].c')) > 0.4, 'l’altar no s’omple');
    if (!quin) await shot('392-eixam-altar.jpg');
    await fins(4, 'E.s.indrets.tria');
    await fins(0.2);
    await page.waitForFunction(() => document.querySelector('.eixam-altar'), null, { timeout: 4000 });
    await page.waitForTimeout(700);
    must((await page.locator('.eixam-altar .carta').count()) === 3, 'no surten tres troballes');
    await traduit('l’altar');
    await alLloc('l’altar');
    await shot(nom('altar', '393-eixam-altar-tria.jpg'));
    const abans = await mira('E.s.tro.total');
    await page.locator('.eixam-altar .carta').nth(1).click();
    await page.waitForTimeout(500);
    must(!(await obert()) && (await mira('E.s.tro.total')) === abans + 1, 'no se la queda');
    // L'altar gran: totes tres, pagant
    await alCercle('gran');
    await fins(6, 'E.s.indrets.tria');
    await fins(0.2);
    await page.waitForFunction(() => document.querySelector('.eixam-altar'), null, { timeout: 4000 });
    await page.waitForTimeout(700);
    await traduit('l’altar gran');
    await alLloc('l’altar gran');
    await shot(nom('gran', '394-eixam-altar-gran.jpg'));
    const or = await mira('E.s.gold');
    await page.click('.eixam-altar .boto.totes');
    await page.waitForTimeout(500);
    must((await mira('E.s.tro.total')) === abans + 4 && (await mira('E.s.gold')) < or, 'no se les endú totes');
    // La pedra: en surt un enemic fort (o més) i, quan cau, un cofre de franc que es veu caure
    await net();
    await alCercle('pedra');
    await fins(3, 'E.s.indrets.L[2].qui');
    await fins(0.8);
    must((await mira('E.s.foes.filter((e) => E.s.indrets.L[2].qui.includes(e.id)).length')) >= 1, 'no crida ningú');
    await traduit('la pedra');
    await shot(nom('pedra', '395-eixam-pedra.jpg'));
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; E.cua.length = 0; for (const e of E.s.foes) if (E.s.indrets.L[2].qui.includes(e.id)) e.hp = 1; });
    must(await fins(12, '!E.s.indrets.L[2].qui'), 'no calla');
    // Se n'aparta, que si és a sobre l'obre de seguida
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.hero.y += 46; });
    await fins(1);
    must((await mira('E.s.cofres.filter((c) => c.premi && !c.obert).length')) === 1, 'no hi ha el cofre');
    await traduit('el cofre de la pedra');
    if (!quin) await shot('396-eixam-pedra-cofre.jpg');
    await R(() => { const { s } = window.rebot.EIXAM.estat(); const c = s.cofres.find((o) => o.premi); [s.hero.x, s.hero.y] = [c.x, c.y + 4]; });
    await fins(1, 'false', true);
    if (await page.locator('.vel.on.ultis').count()) {
      // Un enemic fort que ha caigut allà mateix ha deixat el medalló de la ulti, i l'heroi l'ha collit primer
      await page.waitForTimeout(700);
      await page.locator('.vel.on.ultis .carta').first().click();
      await page.waitForTimeout(400);
      await fins(1, 'false', true);
    }
    // Amb la ruleta o, si és corrent, allà mateix
    must((await page.locator('.vel.on.ruleta').count()) || (await mira('E.senyals.surten.length')), 'el cofre no diu què ha tocat');
    await surtRuleta();
    // L'ídol: s'afegeix al costat del comptador
    await net();
    await alCercle('idol');
    must(await fins(4, 'E.s.indrets.idols === 1'), 'l’ídol no s’omple');
    await fins(0.7);
    await traduit('l’ídol');
    await shot(nom('idol', '397-eixam-idol.jpg'));
    return;
  }
  if (what === 'cauen') {
    // Les coses que cauen: una de cada, i què fan
    const quin = q.get('idioma') || '';
    await R(() => { const E = window.rebot.EIXAM.estat(); E.save.stats.nits = 3; E.s.need = 1e9; E.pilot = (s) => ((s.hero.hp = s.hero.maxHp), { x: 0, y: 0 }); });
    await fins(5);
    const cau = async (k, t, cond, on) => {
      await R(async ([base, k]) => {
        const X = await import(`${base}js/eixam.js`);
        const E = window.rebot.EIXAM.estat();
        E.avis = null;
        E.cua.length = 0;
        E.s.picks = E.s.picks.filter((p) => p.life == null);
        E.s.hero.hp = E.s.hero.maxHp;
        X.deixaCaure(E.s, k, E.s.hero.x + 26, E.s.hero.y + 14);
      }, [base, k]);
      await fins(0.4);
      must((await mira(`E.s.picks.filter((p) => p.k === '${k}').length`)) === 1, `${k} no és a terra`);
      await R((k) => { const { s } = window.rebot.EIXAM.estat(); const p = s.picks.find((o) => o.k === k); [s.hero.x, s.hero.y] = [p.x, p.y]; }, k);
      must(await fins(1, cond), `${k}: no fa res`);
      await fins(t);
      await traduit(k);
      await shot(quin ? `eixam-cauen-${quin}-${k}.jpg` : on);
    };
    const gent = await mira('E.s.foes.length');
    must(gent > 8, `hi ha poca gent: ${gent}`);
    await cau('temps', 0.35, 'E.s.indrets.atur > E.s.t', '398-eixam-temps.jpg');
    // Els que hi segueixen sent al cap d'un segon són on eren (els artefactes sí que en maten, mentrestant)
    const [on, tm] = await mira('[Object.fromEntries(E.s.foes.map((e) => [e.id, [e.x, e.y]])), E.s.tm]');
    await fins(1);
    const [ara, tm2] = await mira('[E.s.foes.map((e) => [e.id, e.x, e.y]), E.s.tm]');
    const queden = ara.filter(([id]) => on[id]);
    const quiets = queden.filter(([id, x, y]) => Math.hypot(on[id][0] - x, on[id][1] - y) < 20).length;
    must(tm2 - tm < 0.05 && queden.length > 3 && quiets >= queden.length * 0.8, `el temps no s’atura: ${JSON.stringify([tm2 - tm, quiets, queden.length])}`);
    await fins(4);
    await cau('esclat', 0.3, 'E.s.indrets.ona', '399-eixam-esclat.jpg');
    await fins(2);
    await cau('furia', 0.9, 'E.s.indrets.furia > E.s.t', '400-eixam-furia.jpg');
    await fins(1);
    await cau('iman', 0.25, 'E.s.gems.length === 0 || E.s.gems.some((g) => g.on)', 'eixam-cauen-ca-iman.jpg');
    return;
  }
  if (what === 'ferits') {
    // Els enemics forts i els minicaps, l'un al costat de l'altre: sencers i, després, amb mitja vida
    for (const [nom, qui] of [['403-eixam-ferits', ['banyut', 'gripau_vell', 'espinos_gros']], ['eixam-ferits-minicaps', ['gegant', 'cucafera', 'drac']], ['eixam-ferits-vila', ['cavaller', 'troll']], ['eixam-ferits-geoda', ['marques', 'talp']]]) {
    await R(async ([base, qui]) => {
      const X = await import(`${base}js/eixam.js`);
      const E = (window.E = window.rebot.EIXAM.estat());
      const { s } = E;
      E.pilot = () => ({ x: 0, y: 0 });
      for (const e of s.foes) e.dead = e.left = true;
      s.slots.length = 0;
      window.rebot.steps(200);
      for (const e of s.foes) e.dead = e.left = true;
      window.rebot.steps(2);
      s.need = 1e9;
      s.hero.maxHp = s.hero.hp = 6;
      E.ferits.clear();
      window.F = qui.map((t, i) => {
        const n = s.foes.length;
        X.entraMostra(s, t, s.hero.x + (i - 1) * 72, s.hero.y + 58 + (i === 1 ? 14 : 0));
        const e = s.foes[n];
        Object.assign(e, { spd: 0, spd0: 0, cd: 99, face: i > 1 ? -1 : 1 });
        return e;
      });
      window.rebot.steps(8);
      for (const e of window.F) e.hp = e.maxHp * 0.55;
      window.rebot.steps(2);
    }, [base, qui]);
    must((await mira('E.ferits.size')) === 0, 'amb més de mitja vida ja es veuen ferits');
    if (qui.includes('drac')) {
      // Els tres minicaps, sencers
      await R(() => { const E = window.E; for (const e of window.F) e.hp = e.maxHp; for (const f of E.s.foes) if (!window.F.includes(f)) f.dead = f.left = true; E.avis = null; E.cua.length = 0; window.rebot.steps(30); E.avis = null; window.rebot.steps(1); });
      await shot('415-eixam-minicaps.jpg');
    }
    await R(() => { for (const e of window.F) e.hp = e.maxHp * 0.45; window.rebot.steps(4); });
    must((await mira('E.ferits.size')) === qui.length, 'a mitja vida no se’n veu cap de ferit');
    await R(() => { for (const e of window.F) for (const f of window.E.s.foes) if (f !== e && !window.F.includes(f)) f.dead = f.left = true; window.E.avis = null; window.E.cua.length = 0; window.rebot.steps(26); window.E.avis = null; window.rebot.steps(1); });
    await shot(`${nom}.jpg`);
    // I avisant del seu atac: el dibuix també canvia
    await R(() => { for (const e of window.F) Object.assign(e, { st: 'avis', wait: 0.6, an: 1.5 }); window.rebot.steps(3); });
    await shot(`${nom}-avisen.jpg`);
    }
    return;
  }
  if (what === 'ritme') {
    // El ritme del primer mapa: tranquil al principi i, els dos últims minuts, el camp ple
    await pilot(true);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.save.stats.nits = 3; E.s.hero.baseHp = E.s.hero.hp = E.s.hero.maxHp = 2000; });
    await fins(60);
    const poca = await mira('E.s.foes.length');
    must(poca > 1 && poca < 26 && (await mira('E.s.level')) > 1, `al principi hi ha ${poca} enemics, i el nivell és ${await mira('E.s.level')}`);
    await sensAvisos();
    await foto('413-eixam-tranquil.jpg');
    // La resta es juga sencera, que l'heroi hi arribi amb el que toca
    const fa = async (cond) => { for (let i = 0; i < 12; i++) if (await fins(30, cond)) return true; return false; };
    must(await fa('E.avis && E.avis.text === "L’eixam es desperta"'), 'no diu que l’eixam es desperta');
    await R(() => window.rebot.steps(30));
    await foto('eixam-desperta.jpg');
    await fa('E.s.tm > 284');
    const molta = await mira('E.s.foes.length');
    must(molta > 75 && molta > poca * 4, `abans del cap només hi ha ${molta} enemics (al principi, ${poca})`);
    await sensAvisos();
    await foto('414-eixam-onada.jpg');
    // L'eixam es retira i, quan s'acaba el temps, el camp és buit: només se sent el que ve
    const vius = 'E.s.foes.filter((e) => !e.boss && !e.dead && e.dir == null).length';
    must(await fa('E.s.tm > 294'), `el rellotge no corre: ${JSON.stringify(await mira('[E.s.tm, E.s.phase, (document.querySelector(".vel.on") || {}).className]'))}`);
    const marxen = await mira(vius);
    must(marxen < molta * 0.7, `quan falten sis segons encara n’hi ha ${marxen}, i abans ${molta}`);
    must(await fa('E.avis && E.avis.text === "Sents una campana…"'), 'no avisa que ve la Campana');
    await R(() => window.rebot.steps(50));
    must(!(await mira(vius)) && !(await mira('E.s.boss')), `el camp no és buit: ${await mira(vius)}`);
    await foto('416-eixam-silenci.jpg');
    // Surt el cap, i una bona estona és per a ell
    must(await fa('E.s.boss && E.s.boss.st !== "entra"'), 'no ve el cap');
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.boss.maxHp = 1e12; s.boss.hp = 0.86e12; });
    await fins(5);
    const sols = await mira(vius);
    must(sols < 16 && sols < molta * 0.2, `amb el cap encara hi ha ${sols} enemics, i abans ${molta}`);
    await sensAvisos();
    await foto('417-eixam-cap-sol.jpg');
    // I després l'eixam torna, a poc a poc
    must(await fa('E.avis && E.avis.text === "L’eixam torna"'), 'no diu que l’eixam torna');
    must((await mira(vius)) < 24, `l’eixam ja hi era: ${await mira(vius)}`);
    await R(() => window.rebot.steps(24));
    await foto('eixam-tornen.jpg');
    await fins(30);
    must((await mira(vius)) > sols * 2, `l’eixam no torna: ${await mira(vius)}`);
    return;
  }
  if (what === 'campana') {
    // El que avisa la Campana, a terra i en vermell, i sense dir res amb paraules: els passadissos per on passar entre els anells, i la creu
    await R(() => { window.rebot.manual(true); const E = window.rebot.EIXAM.estat(); E.save.stats.nits = 3; E.s.need = 1e9; E.s.hero.hp = E.s.hero.maxHp = 400; E.auto = (s, L) => L[0]; E.pilot = () => ({ x: 0, y: 0 }); });
    must(await fins(12, 'E.s.boss && E.s.boss.st !== "entra"'), 'no ve la Campana');
    // I n: per quin dels seus atacs va
    const vesA = (dos, n) => R(([dos, n]) => { const { s } = window.rebot.EIXAM.estat(); const e = s.boss; s.waves.length = s.marks.length = 0; e.hp = e.maxHp * (dos ? 0.4 : 0.9); for (let i = 0; i < 200 && dos && (!e.two || e.st === 'canvi'); i++) window.rebot.steps(1); s.waves.length = s.marks.length = 0; Object.assign(e, { st: null, daze: 0, wait: 0.1, n }); }, [dos, n]);
    const calla = async (on) => must(!(await mira('E.avis')) && !(await mira('E.pista')), `${on}, hi ha text: ${JSON.stringify(await mira('[E.avis, E.pista]'))}`);
    await fins(4);
    await sensAvisos();
    await R(() => { window.rebot.EIXAM.estat().pista = null; });
    await vesA(false, 1);
    must(await fins(15, 'E.s.boss.st === "toca" && E.s.boss.wait < 0.25'), 'no avisa dels anells');
    await calla('els passadissos');
    await foto('418-eixam-campana.jpg');
    must(await fins(6, 'E.s.waves.some((w) => w.r > 66)'), 'no surten els anells');
    await calla('els anells');
    await foto('eixam-campana-anells.jpg');
    await vesA(false, 5);
    must(await fins(15, 'E.s.marks.some((m) => m.t > 0.8)'), 'no fa la creu');
    await calla('la creu');
    await foto('eixam-campana-creu.jpg');
    return;
  }
  if (what === 'minicaps') {
    // El minicap de cada mapa: arriba amb el seu nom i cap explicació, ataca marcant el terra, es queda rendit i, quan cau, deixa un cofre
    const mes = q.get('idioma') || (q.get('text') ? 'gran' : q.get('calma') ? 'calma' : '');
    const nit = q.get('nit');
    const [tipus, nom] = { cementiri: ['gegant', 'Ve el Gegant'], panta: ['cucafera', 'Ve la Cucafera'], farga: ['drac', 'Ve el Drac'], vila: ['troll', 'Ve el Troll'], geoda: ['talp', 'Ve el Talp Miner'] }[nit];
    await pilot(true);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.save.stats.nits = 3; E.s.need = 1e9; E.s.hero.hp = E.s.hero.maxHp = 400; });
    must(await fins(9, `E.avis && E.avis.text === ${JSON.stringify(nom)}`), `no diu qui ve: ${JSON.stringify(await mira('[E.s.tm, E.avis && E.avis.text]'))}`);
    must(!(await mira('E.avis.sub')), `l’avís explica coses: ${JSON.stringify(await mira('E.avis'))}`);
    await R((t) => { window.E.m = window.E.s.foes.find((e) => e.type === t && !e.dead); }, tipus);
    must(await mira('E.m && E.m.maxHp > 0'), 'l’avís surt però ell no hi és');
    must((await mira(`E.s.foes.filter((e) => e.type === '${{ gegant: 'banyut', cucafera: 'gripau_vell', drac: 'espinos_gros', troll: 'cavaller', talp: 'marques' }[tipus]}' && !e.dead).length`)) === 0, 'no ve sol');
    await R(() => { window.rebot.steps(20); window.rebot.EIXAM.tick(0); });
    if (!mes) await foto(`eixam-${tipus}-ve.jpg`);
    // Que no caigui abans d'ensenyar el que fa
    await R(() => { const { m } = window.E; m.hp = m.maxHp = 1e9; window.E.s.need = 1e9; });
    must(await fins(45, `E.m.st === 'avis'`), 'no avisa del seu atac');
    must(await fins(4, { gegant: `E.m.st === 'balla' && E.m.serie`, cucafera: `E.m.st === 'queixala' && E.s.marks.some((k) => k.t > 0.3)`, drac: `E.m.st === 'traca' && E.s.bolts.length > 10`, troll: `E.m.st === 'escombra'`, talp: `E.m.sota && E.s.marks.some((k) => k.k === 'talp' && k.t > 0.4)` }[tipus]), `no ataca: ${JSON.stringify(await mira('[E.m.st, E.s.marks.length, E.s.bolts.length]'))}`);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; E.cua.length = 0; window.rebot.steps({ gegant: 40, cucafera: 6, drac: 24, troll: 40, talp: 3 }[E.m.type]); });
    await foto(`eixam-${tipus}${mes && '-'}${mes}.jpg`);
    // Rendit: s'atura, amb les estrelles al cap
    must(await fins(12, 'E.m.daze > 0.6'), 'no es queda rendit');
    await sensAvisos();
    if (!mes) await foto(`eixam-${tipus}-rendit.jpg`);
    await traduit(`el minicap ${tipus}`);
    // A mitja vida, brama, i els seus surten de terra al voltant de l'heroi
    const quants = await R(() => { const { m, s } = window.E; m.daze = 0; m.hp = m.maxHp * 0.45; return s.kills + s.foes.length; });
    must(await fins(6, `E.m.st === 'brama' && E.m.wait < 0.3`), 'no brama a mitja vida');
    await sensAvisos();
    if (!mes) await foto(`eixam-${tipus}-brama.jpg`);
    must(await fins(2, 'E.m.two && E.m.st !== "brama"'), 'no acaba de bramar');
    await R(() => { window.rebot.steps(24); window.rebot.EIXAM.tick(0); });
    must((await mira('E.s.kills + E.s.foes.length')) >= quants + 9, 'no ve ningú');
    if (!mes) await foto(`eixam-${tipus}-criden.jpg`);
    // I quan cau, un cofre
    const abans = await mira('[E.s.elits, E.s.chests]');
    await R(async (base) => { const X = await import(`${base}js/eixam.js`); const { s, m } = window.E; m.hp = 1; X.fereix(s, m, 1e6, { raw: true }); window.rebot.steps(9); }, base);
    const ara = await mira('[E.s.elits, E.m.dead]');
    must(ara[0] === abans[0] + 1 && ara[1], `no cau, o no compta com a fort: ${JSON.stringify([abans, ara])}`);
    if (!mes) await foto(`eixam-${tipus}-cau.jpg`);
    return;
  }
  if (what === 'molts') {
    // Divuit artefactes a sobre: al camp, a la tria, a la fornal, al mercader i a la pausa, tot hi cap i res no surt del seu lloc
    const mes = q.get('idioma') || '';
    const n = q.get('arts').split(',').length;
    await R(() => { window.rebot.manual(true); const E = window.rebot.EIXAM.estat(); E.save.stats.nits = 3; E.s.hero.hp = E.s.hero.maxHp = 400; E.s.need = 1e9; E.pilot = () => ({ x: 0, y: 0 }); });
    must((await mira('E.s.slots.length')) === n, 'no els porta tots');
    await fins(3);
    await sensAvisos();
    await R(() => window.rebot.steps(2));
    await foto(mes ? `eixam-molts-${mes}.jpg` : '419-eixam-molts.jpg');
    const diu = async (on) => { await page.waitForTimeout(700); await traduit(`${on} amb ${n} artefactes`); await alLloc(`${on} amb ${n} artefactes`); };
    // La tria: encara hi surten artefactes nous
    await R(() => { const E = window.rebot.EIXAM.estat(); E.s.pending = 1; E.auto = null; });
    await fins(2);
    must((await page.locator('.eixam-tria .carta').count()) >= 3 && (await page.locator('.motxilla-eix .lloc').count()) === n, 'la tria no ensenya tot el que es porta');
    await diu('la tria');
    if (!mes) await shot('eixam-molts-tria.jpg');
    await page.locator('.eixam-tria .carta').first().click();
    await page.waitForTimeout(500);
    // La fornal
    await R(() => { window.rebot.EIXAM.estat().s.fondre = true; });
    await fins(2);
    must(await obert(), 'no s’obre la fornal');
    await diu('la fornal');
    if (!mes) await shot('eixam-molts-fornal.jpg');
    await page.locator('.vel.on .boto').last().click();
    await page.waitForTimeout(500);
    must(!(await obert()), 'la fornal no es tanca');
    // I la pausa
    await R(() => window.rebotBack());
    await page.waitForTimeout(400);
    must((await obert()) && (await page.locator('.vel.on .eixam-fornal').count()) === 0, 'no s’obre la pausa');
    await diu('la pausa');
    if (!mes) await shot('eixam-molts-pausa.jpg');
    return;
  }
  if (what === 'caps') {
    // Com entra un cap final, com canvia a mitja vida i què fa de nou. Mentre entra o canvia, a la pantalla només hi ha ell: ni rètols, ni barra abans d'hora, ni mal
    const nit = q.get('nit') || 'cementiri';
    const N = { cementiri: 0, panta: 1, farga: 2, vila: 3, geoda: 4, far: 5 }[nit];
    const mes = q.get('idioma') || (q.get('text') ? 'gran' : '');
    const nom = (n, que) => (mes ? `eixam-caps-${que}-${nit}-${mes}.jpg` : `${n}-eixam-${que}-${nit}.jpg`);
    await R(() => { window.rebot.manual(true); const E = (window.E = window.rebot.EIXAM.estat()); E.s.need = 1e9; E.save.stats.nits = 3; E.pilot = window.quiet; E.auto = (s, L) => L[0]; });
    must(await fins(25, 'E.s.boss'), 'no ve cap cap');
    must((await mira('E.s.boss.st')) === 'entra', 'no entra');
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.foes = s.foes.filter((e) => e.boss); }); // amb &cap=si no hi ha hagut temps que l'eixam se'n vagi
    const vida = await mira('E.s.hero.hp');
    // Un rètol que hi hagués s'espera, i la barra no surt fins que s'ha imposat
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = { text: 'Prova', sub: '', color: '#fff', t: 0, dur: 2 }; });
    must(await fins(5, 'E.caps.titol'), 'no surt el nom');
    must(await mira('E.mirat && E.avis && E.avis.t === 0'), 'els altres rètols no s’esperen');
    await R(() => { window.rebot.EIXAM.estat().avis = null; });
    await R(() => window.rebot.steps(26));
    await traduit(`${nit}, entra`);
    await shot(nom(460 + N, 'entrada'));
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.foes = s.foes.filter((e) => e.boss); }); // ni el que hagi sortit mentrestant, que ja seria a tocar de l'heroi quan el cap acaba d'entrar
    must(await fins(5, 'E.s.boss.st !== "entra"'), 'no acaba d’entrar');
    must((await mira('E.s.hero.hp')) >= vida, 'mentre entra, fa mal');
    if (nit === 'far') return;
    // A mitja vida
    await fins(0.5);
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.foes = s.foes.filter((e) => e.boss); s.boss.hp = s.boss.maxHp * 0.49; });
    must(await fins(12, 'E.s.boss.st === "canvi"'), 'a mitja vida no canvia');
    await R(() => window.rebot.steps(80));
    must(await mira('E.s.boss.st === "canvi" && !!E.caps.titol && E.mirat'), 'no diu que canvia');
    await traduit(`${nit}, canvia`);
    await shot(nom(466 + N, 'canvi'));
    must(await fins(4, 'E.s.boss.st !== "canvi"'), 'no acaba de canviar');
    // I l'atac que només fa ara
    const nou = {
      cementiri: ['E.s.boss.bat && E.s.boss.bat.f === 1 && E.s.boss.bat.dona > 3', 0],
      panta: ['E.s.bolts.filter((b) => b.k === "petal").length > 6', 34],
      farga: ['E.s.brases.filter((b) => b.riu !== undefined).length > 9', 28],
      vila: ['E.s.boss.st === "baldufa" && E.s.boss.gira.k > 0.3', 0],
    }[nit];
    if (!nou) return; // la Mirallera no en té cap de nou: els seus són al recorregut de la Geoda
    await R(() => { const E = window.rebot.EIXAM.estat(); E.s.slots.length = 0; E.pilot = (s) => { window.quiet(s); s.foes = s.foes.filter((e) => e.boss || e.feed); const [dx, dy] = [s.hero.x - s.boss.x, s.hero.y - s.boss.y]; const an = Math.atan2(dy, dx) + 0.5; const d = Math.hypot(dx, dy); // hi volta de lluny, perquè es vegi
      return d < 104 ? { x: dx / d, y: dy / d } : d > 124 ? { x: -dx / d, y: -dy / d } : { x: -Math.sin(an) * 0.5, y: Math.cos(an) * 0.5 }; }; });
    must(await fins(40, nou[0]), 'no fa el seu atac nou');
    await R((n) => window.rebot.steps(n), nou[1]);
    await sensAvisos();
    await shot(nom(471 + N, 'atac'));
    return;
  }
  if (what === 'cau') {
    // El cap final s'ensorra entre esclats: mentre dura no s'obre cap panell, i el tresor surt amb l'últim
    const nit = q.get('nit') || 'cementiri';
    await R(() => { const E = (window.E = window.rebot.EIXAM.estat()); E.pilot = () => ({ x: 0, y: 0 }); E.s.need = 1e9; E.s.hero.maxHp = E.s.hero.hp = 90; });
    must(await fins(20, "E.s.boss && E.s.boss.st !== 'entra'"), 'el cap no ve');
    await fins(1);
    await R(async ([base, far]) => {
      const X = await import(`${base}js/eixam.js`);
      const { E } = window;
      const { s } = E;
      const e = s.boss;
      [e.x, e.y] = [s.hero.x + 30, s.hero.y + 56];
      if (far) Object.assign(e, { fase: 4, mantell: 0, clar: true });
      else e.two = 1;
      e.hp = 1;
      s.need = 1; // i un nivell a punt: la tria s'ha d'esperar
      X.fereix(s, e, 1e6, { by: 'orbes', sure: true });
      s.hero.maxHp = s.hero.hp = 10;
      window.rebot.steps(3);
      for (const f of E.fx.nums || []) f.life = 0;
    }, [base, nit === 'far']);
    must((await mira('E.cossos.length')) === 1 && !(await mira('E.s.boss')), 'el cap no cau');
    await fins(0.9);
    must(!(await obert()) && (await mira('E.cossos.length')) === 1, 's’obre un panell mentre el cap cau');
    await shot(nit === 'cementiri' ? '404-eixam-cau.jpg' : `eixam-cau-${nit}.jpg`);
    await fins(0.6);
    must(!(await obert()), 'el panell tapa l’últim esclat');
    await shot(nit === 'cementiri' ? '405-eixam-cau-fi.jpg' : `eixam-cau-${nit}-fi.jpg`);
    if (nit !== 'far') must(await mira("E.s.picks.some((p) => p.k === 'tresor') || E.s.tresors > 0"), 'no ha deixat el tresor');
    await fins(1.5);
    must((await mira('E.cossos.length')) === 0, 'el cap no acaba de caure');
    if (nit !== 'far') must(await obert(), 'la tria del nivell no surt després');
    return;
  }
  if (what === 'ulti') {
    // La ulti, de cap a peus: el medalló a terra, la tria de tres, el botó, com es carrega, i com es canvia a la pausa sense tocar ni la càrrega ni el temps
    const quin = q.get('idioma') || '';
    const nom = (n, k) => (quin ? `eixam-ulti-${quin}-${k}.jpg` : `${n}-eixam-ulti-${k}.jpg`);
    const passos = (n) => R((n) => window.rebot.steps(n), n);
    const quiet = () => R(() => { const E = window.rebot.EIXAM.estat(); E.pilot = window.quiet; E.s.need = 1e9; });
    // On és el botó, en píxels de la pàgina
    const boto = () => R(async (base) => {
      const U = await import(`${base}js/eixam-ulti-dibuix.js`);
      const E = window.rebot.EIXAM.estat();
      const b = U.lloc(E);
      const r = E.v.cv.getBoundingClientRect();
      return { hi: U.hiHaBoto(E), x: r.left + b.x / E.v.dpr, y: r.top + b.y / E.v.dpr, r: b.r / E.v.dpr, W: r.right, H: r.bottom };
    }, base);
    await quiet();
    await passos(30);
    await sensAvisos();
    must((await mira("E.s.picks.filter((p) => p.k === 'ulti').length")) === 1 && !(await boto()).hi, 'el medalló no hi és, o ja hi ha botó');
    await foto(nom(420, 'medallo'));
    // S'hi arriba caminant, i se'n trien tres
    await R(() => { window.rebot.EIXAM.estat().pilot = () => ({ x: 1, y: 0 }); });
    must(!(await fins(4)) && (await page.locator('.vel.on .eixam-ulti').count()), 'en trepitjar el medalló no surt la tria');
    await quiet();
    await page.waitForTimeout(700);
    must((await page.locator('.eixam-ulti .carta.ulti').count()) === 3, 'no n’hi ha tres');
    await traduit('tria');
    await alLloc('tria');
    const viu = () => page.locator('.eixam-ulti .mostra canvas').evaluateAll((L) => L.map((cv) => { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let t = 0; for (let i = 0; i < d.length; i += 52) t = (t * 31 + d[i]) % 1000003; return t; }));
    const passaMostres = (s) => R((n) => { for (let i = 0; i < n; i++) window.rebot.EIXAM.avancaMostres(1 / 30); }, Math.round(s * 30));
    await passaMostres(1.2);
    const a = await viu();
    await passaMostres(0.5);
    const b = await viu();
    must(a.length === 3 && a.every((k, i) => k && k !== b[i]), `les finestretes no es mouen: ${JSON.stringify([a, b])}`);
    await shot(nom(421, 'tria'));
    const granats = await R(() => window.rebot.save.granats);
    const id = await page.locator('.eixam-ulti .carta.ulti').nth(1).getAttribute('data-id');
    await page.locator('.eixam-ulti .carta.ulti').nth(1).click();
    await page.waitForTimeout(400);
    must((await mira('[E.s.ulti.id, E.s.ulti.c, E.s.ulti.te.length].join()')) === `${id},1,1` && !(await obert()), 'no s’ha quedat la que s’ha triat, posada i plena');
    must((await R((id) => window.rebot.save.ultis[id], id)) === 1 && (await R(() => window.rebot.save.granats)) === granats + 25, 'la primera vegada no dona granats');
    // El botó: hi és sencer, amb un text que ho diu. Tocar-lo la llança
    await passos(70);
    const B = await boto();
    must(B.hi && B.x + B.r < B.W && B.y + B.r < B.H && B.r > 20, `el botó no hi cap: ${JSON.stringify(B)}`);
    must(await mira("!!E.pista && !E.save.pistes.ulti"), `no diu com es llança: ${JSON.stringify(await mira('E.pista'))}`);
    await traduit('botó');
    await sensAvisos();
    await foto(nom(422, 'boto'));
    await R(async (base) => { // gent al voltant, que hi hagi a qui tocar
      const X = await import(`${base}js/eixam.js`);
      const { s } = window.rebot.EIXAM.estat();
      for (let i = 0; i < 40; i++) X.entraMostra(s, ['rata', 'calavera'][i % 2], s.hero.x + Math.cos(i * 2.4) * (40 + i), s.hero.y + Math.sin(i * 2.4) * (40 + i));
    }, base);
    const morts = await mira('E.s.kills');
    await page.mouse.click(B.x, B.y);
    await passos(3);
    must((await mira('E.s.ulti.ara && E.s.ulti.ara.id')) === id && (await mira('E.s.ulti.c')) < 0.01, 'tocar el botó no la llança');
    await passos(14);
    await foto(nom(423, 'llanca'));
    const acaba = async () => must(await fins(14, '!E.s.ulti.ara'), `no s’acaba: ${JSON.stringify(await mira('[E.s.phase, E.s.hero.hp, E.s.ulti.ara && E.s.ulti.ara.t, document.querySelector(".vel.on") && document.querySelector(".vel.on").innerText.slice(0, 90)]'))}`);
    await acaba();
    must((await mira('E.s.kills')) > morts + 3 && (await R(() => window.rebot.save.pistes.ulti)) === 1, 'no s’ha endut ningú, o encara diu com es llança');
    // A mig carregar, el botó diu que no
    await page.mouse.click(B.x, B.y);
    await passos(3);
    must(!(await mira('E.s.ulti.ara')) && (await mira('E.s.ulti.n')) === 1, 's’ha llançat a mig carregar');
    // A la pausa: se n'hi tenen unes quantes, i tocar-ne una altra la canvia. Ni la càrrega ni el rellotge no es mouen
    await R(async (base) => {
      const X = await import(`${base}js/eixam.js`);
      const { s } = window.rebot.EIXAM.estat();
      for (const [id, n] of [['corbs', 2], ['mans', 1], ['gelada', 3]]) X.donaUlti(s, id, n);
      s.ulti.c = 0.37;
      window.rebot.steps(1);
    }, base);
    await R(() => window.rebotBack());
    await page.waitForTimeout(500);
    const abans = await mira('[E.s.t, E.s.tm, E.s.ulti.c].join()');
    const n = await page.locator('.bloc-ulti .una-ulti').count();
    must(n >= 3 && (await page.locator('.bloc-ulti .una-ulti.actiu').getAttribute('data-id')) === 'gelada', `a la pausa n’hi ha ${n}`);
    await traduit('pausa');
    await alLloc('pausa');
    must(await page.locator('.vel.on .peu-fix .boto:not(.fluix)').isVisible(), 'a la pausa no es veu «Continua»');
    await shot(nom(424, 'pausa'));
    await page.locator('.bloc-ulti .una-ulti[data-id=corbs]').click();
    await page.waitForTimeout(250);
    must((await page.locator('.bloc-ulti .una-ulti.actiu').getAttribute('data-id')) === 'corbs' && (await mira('E.s.ulti.id')) === 'corbs', 'no es canvia');
    must((await mira('[E.s.t, E.s.tm, E.s.ulti.c].join()')) === abans, 'canviar-la mou la càrrega o el temps');
    await page.locator('.vel.on .peu-fix .boto:not(.fluix)').click();
    await page.waitForTimeout(400);
    must(!(await obert()), 'no es reprèn');
    await passos(20);
    await foto(nom(425, 'canviada').replace('425-', ''));
    // Amb el teclat, l'espai. I amb un dit que guia l'heroi, el botó va amb un altre
    await R(() => { window.rebot.EIXAM.estat().s.ulti.c = 1; });
    await page.keyboard.press('Space');
    await passos(3);
    must((await mira('E.s.ulti.ara && E.s.ulti.ara.id')) === 'corbs', 'l’espai no la llança');
    await acaba();
    await R(() => { const E = window.rebot.EIXAM.estat(); E.s.ulti.c = 1; E.pilot = null; });
    await R(([x, y]) => {
      const cv = window.rebot.EIXAM.estat().v.cv;
      const dit = (type, pointerId, clientX, clientY) => cv.dispatchEvent(new PointerEvent(type, { pointerId, clientX, clientY, bubbles: true, cancelable: true, pointerType: 'touch', isPrimary: pointerId === 1 }));
      dit('pointerdown', 1, 100, 420);
      dit('pointermove', 1, 60, 420);
      dit('pointerdown', 2, x, y);
      dit('pointerup', 2, x, y);
    }, [B.x, B.y]);
    const x0 = await mira('E.s.hero.x');
    await passos(80); // la franja atura el joc una mica
    must((await mira('!!E.s.ulti.ara')) && (await mira('E.s.hero.x')) < x0 - 10, `amb dos dits, o no la llança o deixa de caminar: ${JSON.stringify([x0, await mira('[E.s.hero.x, E.joy, !!E.s.ulti.ara, E.s.ulti.c, E.s.phase, !!document.querySelector(".vel.on")]')])}`);
    return;
  }
  if (what === 'ultis') {
    // Les nou, llançades l'una darrere l'altra al nivell III enmig de la gent (o davant del cap final): cada una s'acaba, s'endú gent i no peta res
    const mes = q.get('nit') || '';
    const passos = (n) => R((n) => window.rebot.steps(n), n);
    await R(async (base) => {
      const D = await import(`${base}js/eixam-dades.js`);
      const E = window.rebot.EIXAM.estat();
      E.save.stats.nits = 3;
      for (const k of [...D.PISTES, ...Object.keys(D.FOES)]) E.save.pistes[k] = 1; // cap ajuda escrita
      Object.assign(E, { pilot: window.quiet, auto: () => null });
      E.s.need = 1e9;
    }, base);
    if (q.get('cap')) must(await fins(14, 'E.s.boss && E.s.boss.st !== "entra"'), 'no surt el cap final');
    else await fins(5);
    const TOTES = ['mitjanit', 'correfoc', 'gelada', 'estels', 'corbs', 'esbarzer', 'arrel', 'mans', 'passes'];
    // El moment en què es veu més cada una, en passos
    const FOTO = { mitjanit: 45, correfoc: 130, gelada: 110, estels: 100, corbs: 120, esbarzer: 130, arrel: 95, mans: 48, passes: 80 };
    for (const [i, id] of TOTES.entries()) {
      await R(async ([base, id, cap]) => {
        const X = await import(`${base}js/eixam.js`);
        const E = window.rebot.EIXAM.estat();
        const { s } = E;
        X.donaUlti(s, id, 3);
        s.need = 1e9;
        // Sempre els mateixos: seixanta de petits al voltant i un de fort. El que han deixat els d'abans, fora
        if (!cap) {
          for (const L of [s.foes, s.gems, s.picks, s.jars]) L.length = 0;
          const G = { cementiri: ['rata', 'calavera', 'enterramorts'], farga: ['caliu', 'espinos', 'caliu'], vila: ['napet', 'porquet', 'titella'], geoda: ['menairo', 'espia', 'sembrador'] }[s.nit] || ['gripau', 'bolet', 'mosquit'];
          for (let k = 0; k < 60; k++) X.entraMostra(s, G[k % 3], s.hero.x + Math.cos(k * 2.4) * (30 + k * 1.4), s.hero.y + Math.sin(k * 2.4) * (30 + k * 1.4), 340);
          X.entraMostra(s, { cementiri: 'banyut', farga: 'espinos_gros', vila: 'cavaller', geoda: 'marques' }[s.nit] || 'gripau_vell', s.hero.x + 52, s.hero.y - 34, 9000);
        }
        E.avis = null;
        E.cua.length = 0;
        E.llanca = true;
      }, [base, id, q.get('cap')]);
      const morts = await mira('E.s.kills');
      await passos(4);
      for (let k = 0; k < 15 && !(await mira('!!E.s.ulti.ara')); k++) await passos(4); // si el joc està aturat un moment, surt quan torna
      must((await mira('E.s.ulti.ara && E.s.ulti.ara.id')) === id, `${id}: no surt, ${JSON.stringify(await mira('[E.s.phase, E.s.hero.hp, E.s.ulti.id, E.s.ulti.c, E.llanca, !!document.querySelector(".vel.on")]'))}`);
      await passos(FOTO[id]);
      await foto(mes ? `eixam-ultis-${mes}-${id}.jpg` : `${426 + i}-eixam-ulti-${id}.jpg`);
      must(await fins(14, '!E.s.ulti.ara'), `${id}: no s’acaba, ${JSON.stringify(await mira('[E.s.phase, E.s.hero.hp, E.s.ulti.ara && E.s.ulti.ara.t, !!document.querySelector(".vel.on")]'))}`);
      if (!q.get('cap')) must((await mira('E.s.kills')) > morts + (id === 'passes' ? 4 : 15), `${id}: gairebé no s’endú ningú`); // el gegant, quiet, només aixafa el que té al voltant
      await fins(1.5);
      must(!(await obert()), `${id}: s’ha obert un panell`);
    }
    await traduit('ultis');
    return;
  }
  if (what === 'troballes') {
    // Una nit amb moltes troballes: la filera del camp, la pausa, la llista de tot el que es porta i el final de la nit
    const quin = q.get('idioma') || '';
    const falten = async (on) => {
      const L = (await R(() => window.rebot.I18N.missing())).filter((t) => t !== 'Rebot');
      must(!L.length, `${on}, sense traduir: ${JSON.stringify(L)}`);
      const f = await cap();
      must(!f.length, `${on}, fora de lloc: ${f.join(' · ')}`);
    };
    await pilot(true);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.save.stats.nits = 3; E.s.revives = 9; });
    await fins(14);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; E.cua.length = 0; window.rebot.EIXAM.tick(0); });
    if (!quin) await shot('365-eixam-troballes.jpg');
    const n = await R(() => window.rebot.EIXAM.estat().s.tro.ordre.length);
    await R(() => window.rebotBack());
    await page.waitForTimeout(450);
    must((await page.locator('.vel.on .trob-ic').count()) === n, `a la pausa hi ha ${await page.locator('.vel.on .trob-ic').count()} troballes de ${n}`);
    await falten('pausa');
    await shot(`eixam-troballes-${quin || 'ca'}-pausa.jpg`);
    await page.click('.vel.on .motxilla');
    await page.waitForTimeout(450);
    must((await page.locator('.eixam-llista .de-troballa').count()) === n, 'a la llista no hi són totes');
    await falten('llista');
    await R(() => { const r = document.querySelector('.eixam-llista .rotlle'); r.scrollTop = r.scrollHeight * 0.4; });
    await page.waitForTimeout(250);
    await shot(`eixam-troballes-${quin || 'ca'}-llista.jpg`);
    must(await page.locator('.eixam-llista > .boto').isVisible(), 'no es veu el botó de tornar');
    await R(() => window.rebotBack());
    await page.waitForTimeout(300);
    await R(() => window.rebotBack());
    await page.waitForTimeout(300);
    // El final: els cofres oberts i el que es portava
    await R(() => { const { s } = window.rebot.EIXAM.estat(); Object.assign(s, { revives: 0, phase: 'mort', tornat: true }); s.hero.hp = 0; for (let i = 0; i < 400 && !document.querySelector('.vel.on'); i++) window.rebot.EIXAM.tick(1 / 60); });
    await page.waitForTimeout(1600);
    await analisi(page);
    must((await page.locator('.vel.on .trob-ic').count()) === n, 'al final no hi són totes');
    await falten('final');
    await shot(`eixam-troballes-${quin || 'ca'}-fi.jpg`);
    return;
  }
  if (what === 'fornal') {
    await pilot(false);
    await fins(1);
    await R(() => { const l = window.rebot.EIXAM.estat().s.lamps.find((o) => !o.lit); l.fill = l.need; });
    await fins(3);
    must(await page.locator('.eixam-fornal').count(), 'no surt la fornal');
    const f = await cap();
    must(!f.length, `fora de lloc: ${f.join(' · ')}`);
    must(/Fil perfecte|Constel·lació/.test(await page.locator('.resultat').innerText()), 'no proposa una fusió pròpia');
    await page.waitForTimeout(450);
    await shot('291-eixam-fornal.jpg');
    const n = await R(() => window.rebot.EIXAM.estat().s.slots.length);
    await page.locator('.vel.on .boto.baixa').click();
    await page.waitForTimeout(200);
    must((await R(() => window.rebot.EIXAM.estat().s.slots.length)) === n - 1, 'no s’han fos');
    return;
  }
  if (what === 'plena') {
    await pilot(true);
    // Aquí es mira com queda el camp ple, no si l'heroi se'n surt: que no caigui a mitges
    await R(() => { const h = window.rebot.EIXAM.estat().s.hero; h.baseHp = h.hp = h.maxHp = 400; });
    const fi = (await mira('E.s.t')) + 16;
    for (let i = 0; i < 4 && !(await fins(16, `E.s.t >= ${fi}`)) && (await page.locator('.vel.on.ultis').count()); i++) {
      // Un enemic fort ha deixat el medalló de la ulti: se'n tria una i se segueix
      await page.waitForTimeout(700);
      await page.locator('.vel.on.ultis .carta').first().click();
      await page.waitForTimeout(400);
    }
    const e = await R(() => { const { s } = window.rebot.EIXAM.estat(); return { foes: s.foes.length, kills: s.kills }; });
    must(e.foes > 60 && e.kills > 5, `pocs enemics: ${JSON.stringify(e)}`);
    await R(() => window.rebot.steps(2));
    await shot('292-eixam-plena.jpg');
    return;
  }
  if (what === 'cap') {
    // La Campana Vella: salta, toca, i en caure deixa el seu tresor (una ruleta de tres tires) i s'alça el portal
    await pilot(true);
    must(await fins(16, 'E.s.boss && E.s.boss.st === "avis" && E.s.boss.wait < 0.5'), 'el cap no salta');
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; window.rebot.steps(2); });
    await shot('293-eixam-cap.jpg');
    must(await fins(12, 'E.s.waves.length > 1'), 'la campana no toca');
    await venc('cementiri');
    return;
  }
  if (what === 'rellotge') {
    // El rellotge del mapa: avisa quan queda un minut, els últims segons es compten i, a zero, ve el cap final
    await pilot(true);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.save.stats.nits = 3; E.s.hero.baseHp = E.s.hero.hp = E.s.hero.maxHp = 400; });
    must(await fins(12, 'E.avis && E.avis.text === "Queda un minut"'), 'no avisa que queda un minut');
    must((await mira('Math.ceil(300 - E.s.tm)')) <= 60 && /la Campana Vella/.test(await mira('E.avis.sub')), `l’avís del minut: ${JSON.stringify(await mira('[E.s.tm, E.avis]'))}`);
    await R(() => window.rebot.steps(24));
    await shot('eixam-rellotge-minut.jpg');
    must(await fins(70, 'E.s.tm > 295.1'), `el rellotge no corre: ${JSON.stringify(await mira('[E.s.tm, E.s.phase, E.s.hero.hp, E.obert, [...document.querySelectorAll(".vel.on")].map((e) => e.className)]'))}`);
    must(!(await mira('E.s.boss')), 'el cap ve abans d’hora');
    await sensAvisos();
    await shot('369-eixam-rellotge.jpg');
    must(await fins(8, 'E.avis && E.avis.text === "Sents una campana…"'), `quan s’acaba el temps no avisa del que ve: ${JSON.stringify(await mira('[E.s.tm, E.s.phase, E.s.hero.hp, E.obert, E.avis, E.cua, E.mirat, [...document.querySelectorAll(".vel.on")].map((e) => e.className)]'))}`);
    must((await mira('E.s.tm')) >= 300 && !(await mira('E.s.foes.some((e) => !e.dead && e.dir == null)')), 'en acabar-se el temps, el camp no és buit');
    must(await fins(8, 'E.s.boss'), 'el cap final no arriba');
    must((await mira('E.s.boss.type')) === 'campana' && (await fins(5, 'E.caps.titol && E.caps.titol.name === "La Campana Vella"')), 'no diu qui és');
    await R(() => window.rebot.steps(24));
    await shot('eixam-rellotge-cap.jpg');
    return;
  }
  if (what === 'portal') {
    // Amb el portal obert: s'hi pot estar (més enemics, i cada cop més punts), hi ve el mercader, i en entrar-hi es passa al mapa següent
    const mes = q.get('idioma') || '';
    const de = await mira('E.s.mapa');
    const PRIMERS = { panta: 'gripau', farga: 'caliu', vila: 'napet', geoda: 'menairo', far: 'apagallums' };
    const portes = await mira('E.s.portal.portes.map((p) => ({ a: p.a, dona: p.dona, x: p.x }))');
    const A = portes.some((p) => p.a === q.get('cap_a')) ? q.get('cap_a') : portes[0].a; // ?cap_a=vila: el que es tria
    await pilot(true);
    await R((de) => {
      const E = window.rebot.EIXAM.estat();
      E.save.stats.nits = 3;
      E.s.hero.hp = E.s.hero.maxHp = [120, 200, 260][de]; // a cada mapa els cops treuen més
      E.s.power *= [1, 5, 25][de]; // la força que ja tindria si hagués fet els mapes d'abans
      // A la vora del portal, que es vegi, però sense entrar-hi
      const { portal: P } = E.s;
      E.pilot = (s) => { const [x, y] = [P.x + Math.cos(s.t * 0.7) * 46, P.y + 46 + Math.sin(s.t * 0.7) * 24]; const d = Math.hypot(x - s.hero.x, y - s.hero.y) || 1; return d < 3 ? { x: 0, y: 0 } : { x: (x - s.hero.x) / d, y: (y - s.hero.y) / d }; };
    }, de);
    // Després del primer i del segon mapa se n'obren dos, a llocs i amb regals diferents; després del tercer, el del far i prou
    must(portes.length === (de < 2 ? 2 : 1) && (de > 1 ? portes[0].a === 'far' && !portes[0].dona : portes[0].a !== portes[1].a && portes[0].dona !== portes[1].dona && portes.every((p) => p.dona)), `els portals: ${JSON.stringify(portes)}`);
    must(await fins(6, `E.avis && E.avis.icones && E.avis.icones.length === ${portes.length} && E.s.portal && E.avis.text.length > 10`), 'no diu que s’ha obert el portal');
    await fins(1.8);
    if (!mes) {
      must(de < 2 ? (await mira('E.avis.text')) === 'S’han obert dos portals' : (await mira('E.avis.sub')).includes('cap al far'), `no diu què s’ha obert: ${await mira('[E.avis.text, E.avis.sub].join()')}`);
      await shot(`eixam-portal-${de + 1}-avis.jpg`);
    }
    await traduit('portal');
    // A la vora de cada un surt la seva fitxa, amb el mapa on porta i el regal; i no s'hi entra
    await R(() => { const E = window.rebot.EIXAM.estat(); window.volta = E.pilot; });
    for (const p of portes) {
      await alPortal(p.a, 24);
      must(await fins(9, `E.fitxaT >= 1 && E.porta.a === '${p.a}' && Math.hypot(E.porta.x - E.s.hero.x, E.porta.y + 24 - E.s.hero.y) < 8`), `la fitxa del portal ${p.a} no surt: ${JSON.stringify(await mira('[E.fitxaT, E.porta && E.porta.a, E.s.phase]'))}`);
      await sensAvisos();
      await traduit(`la fitxa del portal ${p.a}`);
      await shot(mes ? `eixam-portal-${mes}-fitxa-${p.a}.jpg` : de === 0 && p.a === 'vila' ? '447-eixam-dos-portals.jpg' : de === 0 && p.a === 'geoda' && q.get('cap_a') === 'geoda' ? '453-eixam-portal-geoda.jpg' : `eixam-portal-${de + 1}-fitxa-${p.a}.jpg`);
      must((await mira('E.s.phase')) === 'joc', 'hi entra passant pel costat');
    }
    await R(() => { window.rebot.EIXAM.estat().pilot = window.volta; });
    must(await fins(9, 'E.s.mercat.ara'), 'el mercader no hi ve');
    // Cada vint segons, els punts valen més
    const p0 = await mira('E.s.punts');
    // Quedar-se a farmejar és dur: aquí només es mira el marcador, i l'heroi aguanta
    await R(() => { const H = window.rebot.EIXAM.estat().s.hero; H.baseHp = H.hp = H.maxHp = 2000; });
    must(await fins(45, 'E.multT > 0.6 && E.s.portal.t > 39'), `els punts no valen més: ${JSON.stringify(await mira('[E.multT, E.s.portal.t, E.s.phase, E.s.hero.hp]'))}`);
    must((await mira('E.s.punts')) > p0 + 20, `gairebé no fa punts: ${await mira('E.s.punts')}`);
    await sensAvisos();
    await shot(mes ? `eixam-portal-${mes}.jpg` : de ? `eixam-portal-${de + 1}.jpg` : '370-eixam-portal.jpg');
    must((await mira('E.s.foes.length')) > 40, `poca gent al voltant: ${await mira('E.s.foes.length')}`);
    // Passa a tocar: no s'hi entra sense voler. Quedant-s'hi, sí
    const abans = await mira('({ slots: E.s.slots.map((a) => a.ids.join("+") + a.lvl).join(" "), or: E.s.gold, nivell: E.s.level, tro: E.s.tro.total })');
    await R(() => { const { hero } = window.rebot.EIXAM.estat().s; hero.hp = hero.maxHp; }); // l'estona de fer punts, quiet enmig de tants, no ha de decidir si hi arriba
    await alPortal(A);
    must(await fins(9, 'E.s.phase === "passa"'), `no entra al portal: ${JSON.stringify(await mira('[E.s.phase, E.s.hero.hp, E.s.hero.x, E.s.hero.y, E.s.portal && E.s.portal.portes, E.avis && E.avis.text]'))}`);
    await R(() => window.rebot.steps(40));
    if (!mes) await shot(`eixam-portal-${de + 1}-entra.jpg`);
    must(await fins(4, 'E.pas'), 'no passa al mapa següent');
    await R(() => window.rebot.steps(130)); // que ja hi hagi arribat
    await traduit('el pas');
    await R(() => window.rebot.EIXAM.tick(0));
    await shot(mes ? `eixam-pas-${mes}.jpg` : { panta: '371-eixam-pas.jpg', farga: '372-eixam-pas-farga.jpg', far: '379-eixam-pas-far.jpg' }[A] || (A === 'vila' ? '448-eixam-pas-vila.jpg' : `eixam-pas-${A}.jpg`));
    await fins(5, '!E.pas');
    must(!(await mira('E.pas')), 'el pas no s’acaba');
    const d = await mira('({ nit: E.s.nit, mapa: E.s.mapa, portal: E.s.portal, tm: E.s.tm, slots: E.s.slots.map((a) => a.ids.join("+") + a.lvl).join(" "), or: E.s.gold, nivell: E.s.level, tro: E.s.tro.total, avis: E.avis && E.avis.text })');
    must(d.nit === A && d.mapa === de + 1 && !d.portal && d.tm < 3, `no és al mapa següent: ${JSON.stringify(d)}`);
    // Ho porta tot: pot haver pujat de nivell de camí al portal, però no perd res
    const ids = (t) => t.replace(/\d/g, '').split(' ');
    must(ids(abans.slots).every((id) => ids(d.slots).includes(id)) && d.nivell >= abans.nivell && d.tro >= abans.tro && d.or >= abans.or - 1, `ha perdut coses pel camí: ${JSON.stringify([abans, d])}`);
    await fins(de < 2 ? 12 : 5, `E.s.foes.length > ${de < 2 ? 5 : 0}`);
    must((await mira('E.s.foes.map((e) => e.type)')).every((t) => t === PRIMERS[A]), `els enemics no són els del lloc: ${JSON.stringify(await mira('E.s.foes.map((e) => e.type)'))}`);
    await sensAvisos();
    if (!mes) await shot(`eixam-${A}-arriba.jpg`);
    // Si el sistema tanca l'aplicació, es reprèn en aquest mapa
    await R(() => window.rebotAmaga());
    must(await R(() => { const o = JSON.parse(localStorage.getItem('rebot.nit.v1') || 'null'); return !o || o.mapa >= 1; }), 'no es desa el mapa on s’és');
    return;
  }
  if (what === 'final') {
    // El quart fanal acaba l'Apagallums: el far torna a cremar, i surten els quatre mapes, els punts i el que s'ha guanyat
    const mes = q.get('idioma') || '';
    await pilot(true);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.save.stats.nits = 3; E.s.hero.hp = E.s.hero.maxHp = 400; Object.assign(E.s, { vencuts: ['cementiri', 'panta', 'farga'], t: 1012, kills: 11234, encesos: 11 }); E.s.tro.vistos = 27; E.s.re.cadena.max = 88; });
    await ultimaFosca();
    await alFanal(3);
    must(await fins(4, 'E.s.phase === "alba"'), `el quart fanal no l’acaba: ${JSON.stringify(await mira('[E.s.boss && E.s.boss.hp, E.s.lamps.map((l) => l.lit)]'))}`);
    must((await mira('E.s.vencuts.join()')) === 'cementiri,panta,farga,far', `els caps vençuts: ${await mira('E.s.vencuts.join()')}`);
    await fins(4.2);
    await sensAvisos();
    if (!mes) await foto('377-eixam-far-ences.jpg');
    await R(() => { const h = window.rebot.EIXAM.estat().s.hero; [h.hp, h.maxHp] = [15, 18]; });
    must(await fins(4, 'E.s.phase === "fi"'), 'el viatge no s’acaba');
    for (let i = 0; i < 4 && !(await page.locator('.vel.on .final').count()); i++) await fins(4);
    await page.waitForTimeout(2600);
    const fi = await page.locator('.vel.on').innerText();
    if (!mes) must(/Viatge acabat/.test(fi) && /3[1-6][.,\s]?\d\d\d/.test(fi), `el resultat: ${fi}`);
    await traduit('final');
    await alLloc('final');
    await shot(mes ? `eixam-final-${mes}.jpg` : '378-eixam-final.jpg');
    await analisi(page);
    must((await page.locator('.vel.on .parades .parada.feta').count()) === 4, 'no surten els quatre mapes fets');
    await traduit('anàlisi');
    await alLloc('anàlisi');
    must(await R(() => { const { save } = window.rebot; return save.stats.viatges === 1 && save.rec.viatge[0].t > 0 && save.rec.viatge[0].p >= 31200 && save.rec.grau === 1; }), 'no es desa el viatge acabat');
    await shot(`eixam-final-analisi${mes ? `-${mes}` : ''}.jpg`);
    return;
  }
  if (what === 'far') {
    // L'últim mapa: ni rellotge ni eixam, només l'Apagallums i quatre fanals. A la claror rep tot el mal; quan en va a apagar un, un molinet
    // carregada l'atura; un fanal apagat es torna a encendre; i en canviar de fase s'embolcalla de fosca fins que n'hi ha prou d'encesos.
    const mes = q.get('idioma') || '';
    const pista = (re) => async (secs) => fins(secs, `${re}.test((E.pista || "").replace(/\\n/g, " "))`);
    await pilot(true);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.save.stats.nits = 3; E.s.hero.hp = E.s.hero.maxHp = 400; E.s.power = 1; window.bot = E.pilot; });
    must(await fins(12, 'E.s.boss && E.avis && E.s.boss.st !== "entra"'), 'no surt l’Apagallums');
    if (!mes) must((await mira('E.caps.titol && E.caps.titol.name')) === 'L’Apagallums' && /claror dels fanals/.test(await mira('E.caps.titol.sub')), `no diu qui és: ${JSON.stringify(await mira('E.caps.titol'))}`);
    await traduit('el far, en començar');
    must(await mira('E.s.foes.length === 1 && !E.s.portal && !E.s.cofres.length && E.s.lamps.filter((l) => l.lit).length === 4'), 'hi ha més coses que l’Apagallums i els fanals');
    must(await fins(40, 'E.s.bolts.length > 26 && E.s.boss.clar && !E.avis'), `no tira cap rotllana de llums: ${JSON.stringify(await mira('[E.s.bolts.length, E.s.boss.next, E.s.boss.clar]'))}`);
    await foto(mes ? `eixam-far-${mes}.jpg` : '374-eixam-far.jpg');
    // Va a apagar un fanal, i surt què s'hi ha de fer. Amb el molinet carregat a tocar seu, es queda aturat i el fanal segueix encès
    await R(() => { window.rebot.EIXAM.estat().pilot = () => ({ x: 0, y: 0 }); });
    must(await fins(40, 'E.s.boss.st === "avis" && E.s.boss.next === "apaga" && E.s.boss.wait < 1.3 && E.pista'), 'no va a apagar cap fanal');
    if (!mes) must(await pista('/Vol apagar un fanal/')(0.2), `no diu què s’hi ha de fer: ${await mira('E.pista')}`);
    await traduit('el far, apagant');
    if (!mes) await foto('eixam-far-apaga.jpg');
    await R(() => { window.rebot.EIXAM.estat().pilot = window.bot; });
    must(await fins(60, 'E.s.far.atura > 0 && E.s.boss.daze > 0'), 'el molinet no l’atura');
    must((await mira('E.s.lamps.find((l) => l.id === E.s.boss.qui).lit')), 'aturat, ha apagat el fanal igualment');
    // Un d'apagat: es torna a encendre quedant-s'hi
    await R(() => { const { s } = window.rebot.EIXAM.estat(); Object.assign(s.lamps[1], { lit: false, fill: 0, t: s.t, tir: 9 }); s.boss.wait = 6; });
    await alFanal(1);
    must(await fins(2.5, 'E.s.lamps[1].lit'), 'quedant-s’hi al costat, el fanal no s’encén');
    // La segona fase: tot a les fosques, un mantell que no deixa passar cap cop, i dos fanals el trenquen
    await deFase(1);
    if (!mes) must(await pista('/La fosca el tapa/')(4), `no diu com es treu el mantell: ${await mira('E.pista')}`);
    await traduit('el far, amb el mantell');
    const hp = await mira('E.s.boss.hp');
    await alFanal(0);
    must(await fins(2.5, 'E.s.lamps[0].lit') && (await mira('E.s.boss.mantell === 2 && !(E.s.boss.daze > 0)')) && (await mira('E.s.boss.hp')) === hp, 'amb un sol fanal, el mantell ja no hi és');
    await fins(0.7);
    await sensAvisos();
    await foto(mes ? `eixam-far-mantell-${mes}.jpg` : '375-eixam-far-mantell.jpg');
    await alFanal(1);
    must(await fins(2.5, 'E.s.lamps[1].lit') && (await mira('!E.s.boss.mantell && E.s.boss.daze > 0 && E.s.far.trenca === 1')), 'dos fanals no trenquen el mantell');
    await fins(0.3);
    await foto(mes ? `eixam-far-trenca-${mes}.jpg` : 'eixam-far-trenca.jpg');
    // La tercera, jugada pel jugador automàtic: el més ple que es veurà. Que no l'acabi abans
    await deFase(2);
    await R(() => {
      const E = window.rebot.EIXAM.estat();
      E.pilot = (...a) => {
        if (E.s.boss) E.s.boss.hp = Math.max(E.s.boss.hp, E.s.boss.maxHp * 0.2);
        return window.bot(...a);
      };
    });
    must(await fins(60, 'E.s.bolts.length > 34 && E.s.lamps.some((l) => l.lit) && !E.avis'), `la tercera fase no s’omple: ${await mira('E.s.bolts.length')}`);
    await traduit('el far, a la tercera fase');
    await foto(mes ? `eixam-far-ple-${mes}.jpg` : '376-eixam-far-ple.jpg');
    // La pausa diu on s'és
    await R(() => window.rebotBack());
    await page.waitForTimeout(300);
    must(await obert(), 'no s’obre la pausa');
    if (!mes) must(/El Far Apagat/.test(await page.locator('.vel.on').innerText()), 'la pausa no diu on s’és');
    await traduit('el far, en pausa');
    await alLloc('el far, en pausa');
    await R(() => window.rebotBack());
    // I si l'heroi hi cau, el resultat diu fins on ha arribat
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.revives = 0; s.hero.hp = s.hero.maxHp = 1; s.st.armor = 0; for (const l of s.lamps) l.lit = false; window.rebot.EIXAM.estat().pilot = () => ({ x: 0, y: 0 }); });
    for (let i = 0; i < 6 && !(await page.locator('.vel.on .final').count()); i++) await fins(10);
    await page.waitForTimeout(1500);
    await shot(`eixam-far-caigut${mes ? `-${mes}` : ''}.jpg`);
    await analisi(page);
    must((await page.locator('.vel.on .parades .parada.feta').count()) === 3 && (await page.locator('.vel.on .parades .parada.ara').count()) === 1, 'el resultat no diu fins on s’ha arribat');
    await traduit('el far, en caure-hi');
    await alLloc('el far, en caure-hi');
    return;
  }
  if (what === 'panta') {
    // El Pantà a mitja nit: només els seus enemics, la pista del primer que es veu, i la closca del cargol
    const seus = ['gripau', 'mosquit', 'bolet', 'cargol', 'trito', 'aranya', 'gripau_vell', 'cucafera'];
    await pilot(true);
    // Com si ja s'hagués jugat unes quantes vegades: les indicacions de les primeres partides ja no surten
    await R(() => { window.rebot.save.stats.nits = 3; });
    must(await fins(14, 'E.pista && E.assenyalat'), 'no surt cap pista d’enemic');
    const p = await R(() => { const E = window.rebot.EIXAM.estat(); return { nit: E.s.nit, pista: E.pista, de: E.enemic.type, vistos: Object.keys(E.save.pistes), qui: [...new Set(E.s.foes.map((f) => f.type))] }; });
    must(p.nit === 'panta' && p.qui.every((t) => seus.includes(t)), `enemics d’una altra nit: ${JSON.stringify(p)}`);
    must(p.vistos.includes(p.de) && seus.includes(p.de), `la pista no es desa: ${JSON.stringify(p)}`);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; window.rebot.steps(2); });
    await shot('301-eixam-panta.jpg');
    // Cada pista surt una sola vegada: passada una estona, la del primer ja no torna
    must(await fins(12, `!E.enemic || E.enemic.type !== '${p.de}'`), 'la pista no s’acaba');
    must(await R((de) => { const E = window.rebot.EIXAM.estat(); return E.save.pistes[de] === 1 && (!E.enemic || E.enemic.type !== de); }, p.de), 'la pista torna a sortir');
    // La closca: sencera, para la major part del cop; trencada, el cargol es queda nu i ho rep tot
    must(await fins(45, 'E.s.foes.some((f) => f.type === "cargol" && f.shell && !f.dead)'), 'no surt cap cargol');
    const c = await R(async (base) => {
      const X = await import(`${base}js/eixam.js`);
      const { s } = window.rebot.EIXAM.estat();
      const e = s.foes.find((f) => f.type === 'cargol' && f.shell && !f.dead);
      e.hp = e.maxHp = 400;
      const mal = (o) => { const a = e.hp; X.fereix(s, e, 10, o); return Math.round((a - e.hp) * 10) / 10; };
      const amb = mal({});
      X.fereix(s, e, 1, { crack: true });
      const nu = !e.shell;
      const sense = mal({});
      [e.x, e.y] = [s.hero.x + 22, s.hero.y - 26];
      window.rebot.steps(3);
      return { amb, nu, sense };
    }, base);
    must(c.nu && c.amb > 0 && c.amb < c.sense * 0.5, `la closca: ${JSON.stringify(c)}`);
    await shot('eixam-cargol-nu.jpg');
    return;
  }
  if (what === 'flor') {
    // La Flor del Fang: surt de terra, tanca el clos d'arrels, i en vèncer-la s'obre el portal del Pantà
    await pilot(true);
    // Primer el camp es buida; i quan surt, es planta una estona abans d'atacar
    must(await fins(16, 'E.s.boss && E.s.boss.st === "avis" && E.s.boss.wait < 0.35'), 'la Flor no ataca');
    const f = await R(() => { const { s } = window.rebot.EIXAM.estat(); return { type: s.boss.type, arena: !!s.arena, quieta: s.boss.vx === 0 && s.boss.vy === 0 }; });
    must(f.type === 'flor' && f.arena && f.quieta, `la Flor: ${JSON.stringify(f)}`);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; window.rebot.steps(2); });
    await shot('302-eixam-flor.jpg');
    // A mitja vida es tanca i dispara punxes que giren. Mentre no es deixa anar el dit, segueix tancada: aquí es volta sense parar.
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.hero.hp = s.hero.maxHp = 40; s.boss.hp = s.boss.maxHp * 0.49; });
    must(await fins(20, 'E.s.boss && E.s.boss.st === "avis" && E.s.boss.next === "tanca"'), 'la Flor no es tanca');
    await R(() => {
      const E = window.rebot.EIXAM.estat();
      window.pilota = E.pilot;
      E.pilot = () => { const { hero: h, boss: b } = E.s; const an = Math.atan2(h.y - b.y, h.x - b.x) + (b.sentit || 1) * 1.45; return { x: Math.cos(an), y: Math.sin(an) }; };
    });
    must(await fins(6, 'E.s.boss.shut > 0 && E.s.bolts.filter((b) => b.k === "punxa").length > 20'), 'la Flor tancada no dispara punxes');
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; window.rebot.steps(2); });
    await shot('eixam-flor-tancada.jpg');
    // Un molinet ben carregat l'obre a la força, i llavors rep més. Es posa al seu costat, acaba de carregar-la caminant i s'atura
    await R(() => {
      const E = window.rebot.EIXAM.estat();
      const { hero: h, boss: b } = E.s;
      h.hp = h.maxHp;
      b.hp = b.maxHp * 0.49;
      [h.x, h.y] = [b.x, b.y + b.r + 14];
      E.s.load = 0.85;
      E.pilot = () => (E.s.load > 0.9 || E.s.whip ? { x: 0, y: 0 } : { x: E.s.hero.x < b.x ? 1 : -1, y: 0 });
    });
    must(await fins(4, 'E.s.boss.daze > 0'), `el molinet no obre la Flor: ${await R(() => { const { s } = window.rebot.EIXAM.estat(); return JSON.stringify({ hp: s.hero.hp, fase: s.phase, tancada: s.boss && s.boss.shut, load: s.load, d: s.boss && Math.hypot(s.boss.x - s.hero.x, s.boss.y - s.hero.y) }); })}`);
    await venc('panta');
    must(!(await mira('E.s.arena')), 'el clos no s’obre');
    return;
  }
  if (what === 'lloc') {
    // El lloc d'una nit: el barri demanat amb ?lloc=, amb les seves peces i els seus llums. L'heroi s'hi queda quiet,
    // i per a la captura es treuen els primers enemics: és el lloc, el que s'ha de veure.
    await fins(4.5);
    const l = await R(async (base) => {
      const { COSES, LLOCS } = await import(`${base}js/eixam-camp.js`);
      const { s } = window.rebot.EIXAM.estat();
      const B = LLOCS[s.nit].barris[new URL(location.href).searchParams.get('lloc')];
      const seves = new Set([...B.gran, ...B.petites].flat().map((c) => c[0]));
      const prop = s.coses.filter((c) => Math.hypot(c.cx - s.hero.x, c.cy - s.hero.y) < 110).map((c) => c.nom);
      return { prop, seves: prop.filter((n) => seves.has(n)).length, llums: prop.filter((n) => COSES[n].llums).length };
    }, base);
    must(l.seves >= 3, `poques coses del barri a prop: ${JSON.stringify(l)}`);
    must(l.llums >= 1, `cap llum a prop: ${JSON.stringify(l)}`);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; E.s.foes.length = 0; window.rebot.steps(2); });
    await shot(`eixam-${q.get('nit')}-${q.get('lloc')}.jpg`);
    return;
  }
  if (what === 'farga') {
    // La Farga a mitja nit: només els seus enemics, la pista del primer que es veu, i les bombes, que s'emporten els del voltant
    const seus = ['caliu', 'bomba', 'espinos', 'braser', 'follet', 'espinos_gros', 'drac'];
    await pilot(true);
    await R(() => { window.rebot.save.stats.nits = 3; });
    must(await fins(14, 'E.pista && E.assenyalat'), 'no surt cap pista d’enemic');
    const p = await R(() => { const E = window.rebot.EIXAM.estat(); return { nit: E.s.nit, pista: E.pista, de: E.enemic.type, vistos: Object.keys(E.save.pistes), qui: [...new Set(E.s.foes.map((f) => f.type))] }; });
    must(p.nit === 'farga' && p.qui.every((t) => seus.includes(t)), `enemics d’una altra nit: ${JSON.stringify(p)}`);
    must(p.vistos.includes(p.de) && seus.includes(p.de), `la pista no es desa: ${JSON.stringify(p)}`);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; window.rebot.steps(2); });
    await shot('307-eixam-farga.jpg');
    // Dues bombes i quatre calius, apartats de l'heroi perquè res més no els toqui: en caure la primera, avisa amb un cercle
    // i s'emporta els de dins; la segona, que era a tocar, peta tot seguit. Un caliu que era més enllà no rep.
    must(await fins(70, 'E.s.foes.filter((f) => f.type === "bomba" && !f.dead && f.st !== "metxa").length >= 2 && E.s.foes.filter((f) => f.type === "caliu" && !f.dead).length >= 5'), 'no surten prou bombes');
    const b = await R(async (base) => {
      const X = await import(`${base}js/eixam.js`);
      const { s } = window.rebot.EIXAM.estat();
      const h = s.hero;
      const [B1, B2] = s.foes.filter((f) => f.type === 'bomba' && !f.dead && f.st !== 'metxa').sort((u, v) => v.hpk - u.hpk);
      const C = s.foes.filter((f) => f.type === 'caliu' && !f.dead).slice(0, 5);
      const [x, y] = [h.x + 190, h.y + 60];
      const posa = (e, dx, dy) => Object.assign(e, { x: x + dx, y: y + dy, kx: 0, ky: 0, stun: 4 });
      posa(B1, 0, 0);
      posa(B2, 20, 0);
      C.slice(0, 4).forEach((c, i) => posa(c, Math.cos(i * 1.6 + 2) * 15, Math.sin(i * 1.6 + 2) * 15));
      posa(C[4], 86, 0);
      const k0 = s.kills;
      X.fereix(s, B1, 1e12, { raw: true });
      window.grup = { B1, B2, C, k0 };
      return { mort: B1.dead, avisos: s.marks.filter((m) => m.k === 'bomba' && m.foes > 0).length };
    }, base);
    must(b.mort && b.avisos === 1, `la bomba no avisa: ${JSON.stringify(b)}`);
    must(await fins(0.4, 'window.grup.C.slice(0, 4).some((c) => c.dead)') === false, 'esclata sense donar temps');
    must(await fins(1, 'window.grup.C.slice(0, 4).every((c) => c.dead) && window.grup.B2.dead'), 'la bomba no s’emporta els del voltant');
    await fins(1.2, 'E.s.marks.every((m) => m.k !== "bomba")');
    const c = await R(() => { const { s } = window.rebot.EIXAM.estat(); const g = window.grup; return { testimoni: !g.C[4].dead, morts: s.kills - g.k0 }; });
    must(c.testimoni && c.morts >= 6, `les bombes: ${JSON.stringify(c)}`);
    // Al costat de l'heroi: una bomba amb la metxa encesa i enemics a dins del cercle
    const cond = 'E.s.foes.some((b) => b.type === "bomba" && !b.dead && b.st === "metxa" && b.wait < 0.3 && Math.hypot(b.x - E.s.hero.x, b.y - E.s.hero.y) < 70 && E.s.foes.filter((f) => !f.dead && f !== b && Math.hypot(f.x - b.x, f.y - b.y) < 30).length >= 3)';
    // (el rellotge torna enrere, perquè no vingui el cap, i l'heroi aguanta: aquí es miren les bombes)
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.tm = 110; s.hero.hp = s.hero.maxHp = 60; s.hero.inv = 1e9; });
    let vist = false;
    for (let i = 0; i < 12 && !(vist = await fins(15, cond)); i++) if (await obert()) break;
    must(vist, 'cap bomba encesa enmig dels altres, en tres minuts');
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; window.rebot.steps(2); });
    await shot('308-eixam-bomba.jpg');
    return;
  }
  if (what === 'forjador') {
    // El Forjador: entra caminant i pica amb el martell; a mitja vida es posa roent i gairebé no rep mal fins que una de les seves
    // bombes li peta a tocar i l'esquerda. Vençut, s'obre l'últim portal.
    await pilot(true);
    must(await fins(24, 'E.s.boss && E.s.boss.st === "avis" && E.s.boss.wait < 0.35'), 'el Forjador no pica');
    const f = await R(() => { const { s } = window.rebot.EIXAM.estat(); return { type: s.boss.type, clos: !!s.arena, r: s.boss.mark.r }; });
    must(f.type === 'forjador' && !f.clos && f.r > 20, `el Forjador: ${JSON.stringify(f)}`);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; window.rebot.steps(2); });
    await shot('eixam-forjador-martell.jpg');
    must(await fins(3, 'E.s.brases.some((b) => b.crater)'), 'el martell no deixa cap cràter');
    // A mitja vida es posa roent: el mateix cop li fa menys d'un terç
    const mal = () => R(async (base) => {
      const X = await import(`${base}js/eixam.js`);
      const { s } = window.rebot.EIXAM.estat();
      const a = s.boss.hp;
      X.fereix(s, s.boss, 100, { raw: true });
      return Math.round(a - s.boss.hp);
    }, base);
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.hero.hp = s.hero.maxHp = 40; });
    const fred = await mal();
    // Sense cap bomba a punt de petar: l'esquerdaria just quan s'encén
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.foes = s.foes.filter((f) => f.type !== 'bomba'); s.boss.hp = s.boss.maxHp * 0.49; });
    must(await fins(3, 'E.s.boss.roent && E.s.boss.st !== "canvi"'), 'no es posa roent');
    const roent = await mal();
    must(fred === 100 && roent === 30, `roent rep ${roent} de ${fred}`);
    await fins(0.8);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; window.rebot.steps(2); });
    await shot('309-eixam-forjador.jpg');
    // Llança bombes: si una li peta al costat, l'esquerda; s'atura, es refreda i rep de valent
    const aprop = 'E.s.foes.some((f) => f.type === "bomba" && !f.dead && Math.hypot(f.x - E.s.boss.x, f.y - E.s.boss.y) < 38)';
    let esquerda = false;
    for (let i = 0; i < 4 && !esquerda; i++) { // entre la metxa i l'esclat, el Forjador se'n pot apartar: llavors, la següent
      must(await fins(14, aprop), 'el Forjador no llança bombes');
      await R(async (base) => {
        const X = await import(`${base}js/eixam.js`);
        const { s } = window.rebot.EIXAM.estat();
        const B = s.boss;
        const b = s.foes.filter((f) => f.type === 'bomba' && !f.dead).sort((u, v) => Math.hypot(u.x - B.x, u.y - B.y) - Math.hypot(v.x - B.x, v.y - B.y))[0];
        if (b) X.fereix(s, b, 1e12, { raw: true });
      }, base);
      esquerda = await fins(1.5, 'E.s.boss.daze > 0 && !E.s.boss.roent && E.s.boss.fred > 0');
    }
    must(esquerda, 'la bomba no esquerda el Forjador');
    const esquerdat = await mal();
    must(esquerdat === 140, `esquerdat rep ${esquerdat}`);
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; window.rebot.steps(2); });
    await shot('eixam-forjador-esquerdat.jpg');
    // Al cap d'una estona es torna a escalfar
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.hero.hp = s.hero.maxHp; });
    must(await fins(9, 'E.s.boss.roent'), 'no es torna a escalfar');
    await venc('farga');
    return;
  }
  if (what === 'vila') {
    // La Vila Buida a mitja nit: només els seus enemics i la pista del primer; la Mandràgora, que esvera els altres; i la Titella, que cau i s'embolica
    const seus = ['napet', 'porquet', 'titella', 'mandragora', 'corb', 'cavaller', 'troll'];
    await pilot(true);
    await R(() => { window.rebot.save.stats.nits = 3; });
    must(await fins(14, 'E.pista && E.assenyalat'), 'no surt cap pista d’enemic');
    const p = await R(() => { const E = window.rebot.EIXAM.estat(); return { nit: E.s.nit, de: E.enemic.type, vistos: Object.keys(E.save.pistes), qui: [...new Set(E.s.foes.map((f) => f.type))] }; });
    must(p.nit === 'vila' && p.qui.every((t) => seus.includes(t)) && p.vistos.includes(p.de) && seus.includes(p.de), `enemics d’una altra nit, o la pista no es desa: ${JSON.stringify(p)}`);
    await sensAvisos();
    await shot('eixam-vila.jpg');
    const posa = (tipus, dx, dy, voltant = 0) => R(async ([base, tipus, dx, dy, voltant]) => {
      const X = await import(`${base}js/eixam.js`);
      const E = (window.E = window.rebot.EIXAM.estat());
      const { s } = E;
      s.foes.length = 0;
      s.marks.length = s.bolts.length = 0;
      s.power = 0.001;
      s.slots.length = 0; // aquí es miren els enemics
      s.need = 1e9;
      s.hero.hp = s.hero.maxHp = 60;
      E.pilot = () => ({ x: 0, y: 0 });
      const surt = (t, x, y) => (X.entraMostra(s, t, s.hero.x + x, s.hero.y + y), s.foes[s.foes.length - 1]);
      window.e1 = Object.assign(surt(tipus, dx, dy), { cd: 0, hp: 1e9, maxHp: 1e9 });
      window.gent = Array.from({ length: voltant }, (_, i) => Object.assign(surt('napet', dx + Math.cos(i * 1.3) * (26 + i * 3), dy + Math.sin(i * 1.3) * (26 + i * 3)), { hp: 1e9, maxHp: 1e9 }));
    }, [base, tipus, dx, dy, voltant]);
    await posa('mandragora', 0, -46, 8);
    must(await fins(6, 'E.s.marks.some((m) => m.k === "crit") || window.e1.st === "avis"'), 'la Mandràgora no s’omple d’aire');
    must(await fins(4, 'window.gent.filter((e) => e.rabia > E.s.t).length >= 4'), `el xiscle no esvera ningú: ${JSON.stringify(await mira('[window.e1.st, window.gent.map((e) => e.rabia)]'))}`);
    await sensAvisos();
    await R(() => window.rebot.steps(3));
    await foto('eixam-vila-mandragora.jpg');
    await posa('titella', 66, -40);
    must(await fins(6, 'window.e1.st === "salta" && window.e1.air > 0.5'), 'la Titella no s’enfila pels fils');
    await sensAvisos();
    await foto('eixam-vila-titella.jpg');
    await R(() => { const E = window.rebot.EIXAM.estat(); E.s.hero.x -= 60; });
    must(await fins(4, 'window.e1.st === "cansat"'), 'en caure no queda embolicada');
    return;
  }
  if (what === 'geoda') {
    // La Geoda a mitja nit: només els seus enemics i la pista del primer; i, un per un, què fa cadascun amb els cristalls
    const seus = ['menairo', 'reflex', 'sembrador', 'diapaso', 'goja', 'espia', 'marques', 'talp'];
    await pilot(true);
    await R(() => { window.rebot.save.stats.nits = 3; });
    must(await fins(14, 'E.pista && E.assenyalat'), 'no surt cap pista d’enemic');
    must(await fins(6, 'E.s.vidres.length > 0'), 'no brota cap cristall');
    const p = await R(() => { const E = window.rebot.EIXAM.estat(); return { nit: E.s.nit, de: E.enemic.type, vistos: Object.keys(E.save.pistes), qui: [...new Set(E.s.foes.map((f) => f.type))], n: E.s.vidres.length + E.trencats }; });
    must(p.nit === 'geoda' && p.qui.every((t) => seus.includes(t)) && p.vistos.includes(p.de) && seus.includes(p.de) && p.n > 0, `enemics d’una altra nit, o sense cristalls: ${JSON.stringify(p)}`);
    await sensAvisos();
    await shot('eixam-geoda.jpg');
    const posa = (tipus, dx, dy, vidres = []) => R(async ([base, tipus, dx, dy, vidres]) => {
      const X = await import(`${base}js/eixam.js`);
      const E = (window.E = window.rebot.EIXAM.estat());
      const { s } = E;
      s.foes.length = s.marks.length = s.bolts.length = s.vidres.length = 0;
      s.clock.vidre = 1e9;
      s.power = 0.001;
      s.slots.length = 0; // aquí es miren els enemics
      s.need = 1e9;
      s.hero.hp = s.hero.maxHp = 60;
      E.pilot = () => ({ x: 0, y: 0 });
      const surt = (t, x, y) => (X.entraMostra(s, t, s.hero.x + x, s.hero.y + y), s.foes[s.foes.length - 1]);
      window.e1 = Object.assign(surt(tipus, dx, dy), { cd: 0, hp: 1e9, maxHp: 1e9 });
      for (const [i, [x, y]] of vidres.entries()) s.vidres.push({ id: 9e6 + i, x: s.hero.x + x, y: s.hero.y + y, t: 3, T: 0.9, life: 26, or: 0, rosa: 0, esb: 0 });
      window.gent = Array.from({ length: 9 }, (_, i) => Object.assign(surt('menairo', dx + Math.cos(i * 1.3) * (30 + i * 4), dy + Math.sin(i * 1.3) * (30 + i * 4)), { cd: 99 }));
    }, [base, tipus, dx, dy, vidres]);
    // El vidre, d'un en un: es passa per sobre del primer i peten tots, amb els menairons del voltant
    await posa('sembrador', 6, -78, [[0, -26], [22, -40], [-20, -44], [44, -52], [-42, -58], [2, -60], [26, -74], [-22, -80]]);
    const n0 = await mira('E.s.kills');
    await R(() => { window.E.pilot = () => ({ x: 0, y: -1 }); });
    must(await fins(3, 'E.trencats >= 5'), 'els cristalls no peten l’un rere l’altre');
    await foto('454-eixam-geoda-cristalls.jpg');
    must((await mira('E.s.kills')) > n0, 'el vidre no tomba ningú');
    await posa('sembrador', 40, -64);
    must(await fins(6, 'E.s.vidres.length === 3'), 'el Sembrador no planta');
    await sensAvisos();
    await foto('eixam-geoda-sembrador.jpg');
    // El Diapasó pica de prop i, després, es queda sense alè
    await posa('diapaso', -30, -72);
    must(await fins(8, 'window.e1.st === "avis"'), 'el Diapasó no avisa del cop');
    await sensAvisos();
    await foto('eixam-geoda-diapaso.jpg');
    must(await fins(3, 'window.e1.st === "cansat"'), 'el Diapasó no es queda sense alè');
    await posa('goja', 40, -44);
    must(await fins(6, 'window.e1.st === "canta" && window.e1.wait < 1.9'), 'la Goja no canta');
    await sensAvisos();
    await foto('eixam-geoda-goja.jpg');
    await posa('marques', 50, -52);
    // El primer en té cinc i el segon, quatre; algun ja pot haver tocat l'heroi quan surt el segon
    must(await fins(6, 'window.e1.n === 0 && E.s.bolts.filter((b) => b.k === "bocí").length >= 7'), 'el Marquès no llança dos ventalls');
    await sensAvisos();
    await foto('eixam-geoda-marques.jpg');
    must(await fins(4, 'window.e1.daze > 1'), 'no s’empolva la perruca');
    await R(() => window.rebot.steps(20));
    await foto('eixam-geoda-empolva.jpg');
    return;
  }
  if (what === 'mirallera') {
    // La Mirallera: surt d'un mirall; la corona de cristalls, la pluja de vidre, els reflexos i els miralls, que es trenquen. A mitja vida s'esquerda
    await pilot(true);
    must(await fins(24, 'E.s.boss && E.s.boss.type === "mirallera" && E.s.boss.st === "entra"'), 'la Mirallera no ve');
    await fins(0.7);
    await foto('eixam-mirallera-entra.jpg');
    must(await fins(4, '!E.s.boss.st'), 'no acaba de sortir del mirall');
    await R(() => { const E = window.rebot.EIXAM.estat(); E.s.need = 1e9; E.s.power = 0.001; window.slots = E.s.slots.splice(0); E.s.hero.hp = E.s.hero.maxHp = 400; E.pilot = () => ({ x: 0, y: 0 }); });
    await R(async (base) => { window.PLANS = (await import(`${base}js/eixam-dades.js`)).MIRALLERA.plans; }, base);
    // El que ha de fer, sense esperar que li toqui
    const fes = (que, camina = false) => R(([que, camina]) => {
      const E = window.rebot.EIXAM.estat();
      const { s } = E;
      const b = s.boss;
      s.marks.length = s.bolts.length = 0;
      [b.x, b.y] = [s.hero.x + 20, s.hero.y - 80];
      Object.assign(b, { st: null, daze: 0, wait: 0.1, sota: false, llocs: null, copies: null, n: window.PLANS[b.two ? 1 : 0].indexOf(que) });
      E.pilot = camina ? (s) => ({ x: Math.cos(s.t * 0.8), y: Math.sin(s.t * 0.8) }) : () => ({ x: 0, y: 0 });
    }, [que, camina]);
    await fes('corona');
    must(await fins(3, 'E.s.marks.filter((m) => m.k === "punxa").length > 24'), 'la corona no creix');
    await R(() => window.rebot.steps(52));
    await sensAvisos();
    await foto('455-eixam-mirallera-corona.jpg');
    await fes('pluja');
    must(await fins(3, 'E.s.marks.filter((m) => m.k === "vidre_cau" && m.t > 0.5).length > 10'), 'no cau vidre');
    await R(() => window.rebot.steps(18));
    await sensAvisos();
    await foto('eixam-mirallera-pluja.jpg');
    await fes('reflexos', true);
    must(await fins(5, 'E.s.boss.copies && E.s.boss.copies.t > 1.4'), 'no surt cap reflex de l’heroi');
    await sensAvisos();
    await foto('eixam-mirallera-reflexos.jpg');
    await fes('passa');
    must(await fins(4, 'E.s.boss.sota && E.s.boss.qui >= 0 && E.s.marks.some((m) => m.k === "mirall" && m.t > 0.5)'), 'no es fica a cap mirall');
    await sensAvisos();
    await foto('457-eixam-mirallera-miralls.jpg');
    // Es va fins al mirall encès i es trenca: cau
    await R(() => { const { s } = window.rebot.EIXAM.estat(); const l = s.boss.llocs[s.boss.qui]; [s.hero.x, s.hero.y] = [l.x, l.y + 4]; });
    must(await fins(0.4, 'E.s.boss.daze > 2 && !E.s.boss.sota'), 'trencat el mirall, no cau');
    await R(() => window.rebot.steps(14));
    await sensAvisos();
    await foto('eixam-mirallera-enxampada.jpg');
    // Esquerdada: més reflexos i més miralls
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.boss.hp = s.boss.maxHp * 0.49; });
    must(await fins(6, 'E.s.boss.two && E.s.boss.st !== "canvi"'), 'no s’esquerda');
    await fes('corona');
    must(await fins(3, 'E.s.marks.filter((m) => m.k === "punxa").length > 40'), 'esquerdada, la corona no té tres tandes');
    await R(() => window.rebot.steps(60));
    await sensAvisos();
    await foto('eixam-mirallera-esquerdada.jpg');
    await R(() => { const E = window.rebot.EIXAM.estat(); E.s.power = 5; E.s.slots.push(...window.slots); });
    await venc('geoda');
    must(await mira('E.s.portal.portes.length >= 1'), 'no s’obre cap portal');
    return;
  }
  if (what === 'espantall') {
    // L'Espantall: la forca (un passadís marcat a terra; a l'última es queda clavat), els corbs amb un forat per passar, les carbasses, amagar-se entre els
    // altres i, a mitja vida, encès. Vençut, s'obren els portals.
    await pilot(true);
    must(await fins(24, 'E.s.boss && !E.s.boss.st && E.s.boss.type === "espantall"'), 'l’Espantall no surt');
    await R(() => { const E = window.rebot.EIXAM.estat(); E.s.need = 1e9; E.s.power = 0.001; window.slots = E.s.slots.splice(0); E.s.hero.hp = E.s.hero.maxHp = 400; E.pilot = () => ({ x: 0, y: 0 }); });
    await sensAvisos();
    await R(() => window.rebot.steps(30));
    await foto('eixam-espantall.jpg');
    // El que ha de fer, sense esperar que li toqui
    const fes = (que) => R((que) => { const { s } = window.rebot.EIXAM.estat(); const b = s.boss; s.marks.length = s.bolts.length = 0; [b.x, b.y] = [s.hero.x + 20, s.hero.y - 84]; const P = window.PLANS[b.two ? 1 : 0]; Object.assign(b, { st: null, daze: 0, wait: 0, llocs: null, n: P.indexOf(que) }); }, que);
    await R(async (base) => { window.PLANS = (await import(`${base}js/eixam-dades.js`)).ESPANTALL.plans; }, base);
    await fes('forca');
    must(await fins(1, 'E.s.marks.filter((m) => m.k === "forca").length >= 4'), 'el passadís no es marca');
    await R(() => window.rebot.steps(20));
    await foto('450-eixam-espantall-forca.jpg');
    must(await fins(8, 'E.s.boss.daze > 0.5'), 'la forca no es queda clavada');
    await R(() => window.rebot.steps(12));
    await sensAvisos();
    await foto('eixam-espantall-clavat.jpg');
    await fes('corbs');
    must(await fins(3, 'E.s.bolts.filter((b) => b.k === "corb").length > 8'), 'no venen corbs');
    must(await fins(3, 'E.s.bolts.some((b) => b.k === "corb" && Math.abs(b.x - E.s.hero.x) < 70)'), 'els corbs no arriben');
    await foto('451-eixam-espantall-corbs.jpg');
    await fes('carbasses');
    must(await fins(4, 'E.s.marks.some((m) => m.k === "carbassa")'), 'les carbasses no s’aturen');
    await R(() => window.rebot.steps(8));
    await foto('eixam-espantall-carbasses.jpg');
    // Amagat: quatre d'iguals; l'enxampa posant-s'hi al costat
    await fes('amaga');
    must(await fins(4, 'E.s.boss.st === "amaga" && E.s.boss.llocs && E.s.boss.x === E.s.boss.llocs[E.s.boss.qui].x'), 'no s’amaga');
    await R(() => window.rebot.steps(40));
    await sensAvisos();
    await foto('452-eixam-espantall-amagat.jpg');
    await R(() => { const { s } = window.rebot.EIXAM.estat(); [s.hero.x, s.hero.y] = [s.boss.x + 8, s.boss.y + 10]; });
    must(await fins(1, 'E.s.boss.daze > 1'), 'enxampat, no cau');
    // A mitja vida s'encén, i en planta un més
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.boss.hp = s.boss.maxHp * 0.49; });
    must(await fins(6, 'E.s.boss.two && E.s.boss.st !== "canvi"'), 'no s’encén');
    await fes('amaga');
    must(await fins(4, 'E.s.boss.st === "amaga" && E.s.boss.llocs && E.s.boss.llocs.length === 5'), 'encès, no en planta cinc');
    await R(() => window.rebot.steps(60));
    await sensAvisos();
    await foto('eixam-espantall-ences.jpg');
    await R(() => { const E = window.rebot.EIXAM.estat(); E.s.power = 5; E.s.slots.push(...window.slots); });
    await venc('vila');
    must(await mira('E.s.portal.portes.length >= 1'), 'no s’obre cap portal');
    return;
  }
  if (what === 'fet') {
    // El que passa a mitja nit (?fet=cofre): avisa amb el seu nom i la seva icona, es veu mentre dura i s'acaba.
    const id = q.get('fet');
    const NOM = { cofre: 'Ha caigut un cofre', cuques: 'Un riu de cuques', lluna: 'Lluna roja', setge: 'T’envolten', garsa: 'Una garsa lladre', difunts: 'Toc de difunts', cor: 'Cor de gripaus', cendra: 'Pluja de cendra', banda: 'La banda toca', veta: 'S’obre una veta' };
    const FOTO = { cofre: '317-eixam-fet-cofre.jpg', lluna: '318-eixam-fet-lluna.jpg', garsa: '319-eixam-fet-garsa.jpg', cendra: '320-eixam-fet-cendra.jpg', difunts: '321-eixam-fet-difunts.jpg', cuques: '322-eixam-fet-cuques.jpg' };
    const foto = async (nom = FOTO[id] || `eixam-fet-${id}.jpg`) => {
      await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; E.cua.length = 0; window.rebot.steps(2); });
      await shot(nom);
    };
    await pilot(true);
    // Que no sigui la primera nit (no surten les pistes de com es juga) i que l'heroi aguanti: aquí es mira el fet, no si se'n surt
    await R(() => {
      const E = window.rebot.EIXAM.estat();
      E.save.stats.nits = 3;
      E.s.hero.hp = E.s.hero.maxHp = 12;
      E.s.revives = 9;
    });
    // L'avís: el nom de la nit i el tret de l'heroi passen de pressa, i tot seguit ve el del fet, amb la seva icona
    must(await fins(2, `E.avis && E.avis.text === ${JSON.stringify(NOM[id])}`), `no avisa de ${id}`);
    const a = await mira('({ id: E.s.fets.ara && E.s.fets.ara.id, icones: E.avis.icones, sub: E.avis.sub, n: E.s.fets.n })');
    must(a.id === id && a.n === 1 && a.icones.length === 1 && a.sub, `l’avís de ${id}: ${JSON.stringify(a)}`);
    await R(() => window.rebot.steps(22));
    await shot(`eixam-fet-${id}-avis.jpg`);
    if (id === 'cofre') {
      // Un cofre lluny, que es veu amb una columna de llum; en acostar-s'hi, l'emboscada surt de terra
      must(await mira('E.s.picks.filter((p) => p.fet).length === 1'), 'no hi ha cofre');
      must(await fins(40, 'E.s.fets.ara && E.s.fets.ara.obert'), 'no hi ha emboscada');
      must(await mira('E.s.foes.filter((e) => e.neix > 0).length >= 5'), 'ningú no surt de terra');
      await R(() => window.rebot.steps(14));
      await foto();
      must(await fins(40, '!E.s.fets.ara'), 'el cofre no s’acaba');
      must(await mira('!E.s.picks.some((p) => p.fet)'), 'el cofre encara hi és');
    } else if (id === 'cuques') {
      // Trenta cuques en filera; si el riu passa a tocar, alguna ja pot ser a la butxaca
      const riu = await mira('[E.s.gems.filter((g) => g.riu).length, E.s.fets.ara && E.s.fets.ara.id]');
      must(riu[0] >= 20 && riu[0] <= 30 && riu[1] === 'cuques', `no hi ha riu: ${JSON.stringify(riu)}`);
      const xp = await mira('E.s.level + E.s.xp / E.s.need');
      await R(() => window.rebot.steps(50));
      await foto();
      must(await fins(27, '!E.s.fets.ara'), 'el riu no s’acaba');
      must((await mira('E.s.level + E.s.xp / E.s.need')) > xp + 0.3 && (await mira('!E.s.gems.some((g) => g.riu && !g.on)')), 'el riu no dona llum');
    } else if (id === 'lluna') {
      must(await fins(3, 'E.lluna > 0.9'), 'la nit no es torna roja');
      await foto();
      must(await fins(45, '!E.s.fets.ara'), 'la lluna roja no s’acaba'); // cada reacció nova alenteix el temps un moment
      must(await fins(4, 'E.lluna < 0.05'), 'la nit es queda roja');
    } else if (id === 'setge') {
      const n = await mira('E.s.foes.length');
      must(await mira('E.s.fets.ara.avis > 0'), 'l’encerclament no avisa');
      must(await fins(3, 'E.s.fets.ara && E.s.fets.ara.avis == null'), 'no es tanquen');
      must((await mira('E.s.foes.length')) >= n + 10, 'no surten prou enemics');
      await R(() => window.rebot.steps(30));
      await foto();
      must(await fins(14, '!E.s.fets.ara'), 'l’encerclament no s’acaba');
    } else if (id === 'garsa') {
      // Vola amb la bossa, es posa a terra i, si la toquen prou, s'espanta i li cau una moneda
      const g = 'E.s.foes.find((e) => e.type === "garsa" && !e.dead)';
      must(await mira(`${g}.st === 'vola'`), 'la garsa no vola');
      const aVista = `Math.abs(${g}.x - E.cam.x) < E.w - 14 && Math.abs(${g}.y - E.cam.y) < E.h - 40`;
      must(await fins(12, `${g} && ${g}.st === 'posa' && ${aVista}`), 'la garsa no es posa a terra a la vista');
      await foto();
      await R(() => window.rebot.steps(60));
      must(await fins(8, `${g} && ${g}.st === 'vola' && ${aVista}`), 'la garsa no torna a volar');
      await foto('eixam-fet-garsa-vol.jpg');
      must(await fins(30, '!E.s.fets.ara'), 'la garsa no se’n va');
      must(await mira('!E.s.foes.some((e) => e.type === "garsa" && !e.dead)'), 'la garsa encara hi és');
    } else if (id === 'difunts') {
      must(await mira('E.s.marks.filter((m) => m.k === "tomba").length >= 5'), 'no hi ha cap tomba que s’obri');
      must(await fins(2.4, 'E.s.foes.filter((e) => e.type === "calavera" && e.neix > 0).length >= 2'), 'no s’aixeca ningú');
      await foto();
      must(await fins(12, '!E.s.fets.ara'), 'el toc de difunts no s’acaba');
    } else if (id === 'cor') {
      must(await mira('E.s.fets.ara.n >= 5'), 'no surt cap gripau');
      // Perquè arribin a raucar, que l'heroi gairebé no els faci res
      await R(() => { window.rebot.EIXAM.estat().s.power = 0.02; });
      must(await fins(8, 'E.s.foes.filter((e) => e.type === "gripau" && e.st === "avis").length >= 1 && E.s.foes.filter((e) => e.type === "gripau" && Math.hypot(e.x - E.s.hero.x, e.y - E.s.hero.y) < 70).length >= 5'), 'no rauquen');
      await foto();
      must(await fins(16, '!E.s.fets.ara'), 'el cor de gripaus no s’acaba');
    } else if (id === 'cendra') {
      must(await fins(4, 'E.s.marks.filter((m) => m.k === "cendra").length >= 2 && E.s.brases.length >= 2'), 'no cau cendra');
      await foto();
      must(await fins(12, '!E.s.fets.ara'), 'la pluja de cendra no s’acaba');
    } else if (id === 'veta') {
      // Els cristalls d'or surten en filera, cada cop més lluny, i s'hi va corrent; la grossa del final deixa un cofre
      must(await fins(6, 'E.s.vidres.filter((v) => v.or === 1).length >= 4'), 'no surten els cristalls d’or');
      await fins(6, 'E.s.vidres.filter((v) => v.or === 1 && v.t > 1 && Math.hypot(v.x - E.s.hero.x, v.y - E.s.hero.y) < 95).length >= 3');
      await foto('456-eixam-fet-veta.jpg');
      const or = await mira('E.s.gold');
      must(await fins(20, 'E.s.vidres.some((v) => v.or === 2) || !E.s.fets.ara'), 'no surt la geoda grossa');
      must(await fins(30, '!E.s.fets.ara'), 'la veta no s’acaba');
      must((await mira('E.s.gold')) >= or, 'l’or no puja');
    } else if (id === 'banda') {
      // Sona i corren, calla i es queden clavats: els dos trossos es veuen, i es van repetint fins que s'acaba
      must(await fins(6, 'E.s.fets.ara && !E.s.fets.ara.sona'), 'la banda no calla mai');
      await foto('eixam-fet-banda-calla.jpg');
      must(await fins(6, 'E.s.fets.ara && E.s.fets.ara.sona'), 'la banda no torna a sonar');
      await R(() => window.rebot.steps(10));
      await foto();
      must(await fins(20, '!E.s.fets.ara'), 'la banda no s’acaba');
    }
    // Acabat, el següent no ve tot seguit, i la nit continua
    const z = await mira('({ espera: E.s.fets.espera, fase: E.s.phase, n: E.s.fets.n })');
    must(z.espera > 40 && z.fase === 'joc' && z.n === 1, `després de ${id}: ${JSON.stringify(z)}`);
    return;
  }
  if (what === 'nou') {
    // Els artefactes que s'obren jugant (?arts=rusc:3) i les seves fusions (?fusio=reina): que ataquin i que es vegi el que fan
    const id = q.get('fusio') || q.get('arts').split(':')[0];
    const FOTO = { rusc: 334, oliba: 335, encenser: 336, carambell: 337, rellotge: 338, reina: 339, cacera: 340, processo: 341, hivern: 342 };
    const A = `E.s.slots.find((a) => a.own === '${id}' || a.ids[0] === '${id}')`; // el seu lloc a la motxilla
    const QUAN = {
      rusc: `(${A}.bees || []).filter((b) => b.to).length >= 6`,
      oliba: `(${A}.owls || []).some((o) => o.to && o.t > 0.17)`,
      encenser: `${A}.fum > 0.97`,
      carambell: 'E.s.foes.filter((e) => e.gel > E.s.t).length >= 3',
      rellotge: 'E.esferes.length && E.s.foes.filter((e) => e.atur > E.s.t).length >= 6',
      reina: `(${A}.bees || []).length >= 15`,
      cacera: `(${A}.owls || []).filter((o) => o.to).length >= 1 && E.s.foes.length > 20`,
      processo: `E.s.t > 236 && (${A}.monjos || []).length === 5`,
      hivern: 'E.s.foes.filter((e) => e.gel > E.s.t).length >= 10',
    };
    must(await mira(`!!${A}`), `no porta ${id}`);
    await R((camina) => {
      window.rebot.manual(true);
      const E = window.rebot.EIXAM.estat();
      E.save.stats.nits = 3;
      E.s.hero.baseHp = E.s.hero.maxHp = E.s.hero.hp = 60;
      // Va i ve, i quan puja de nivell només millora el que ja porta
      E.auto = (s, O) => O.find((o) => s.slots.some((a) => a.ids[0] === o.id)) || O[0];
      E.pilot = (s) => (camina || s.t % 3 < 1.4 ? { x: Math.cos(s.t * 0.6), y: Math.sin(s.t * 0.6) } : { x: 0, y: 0 });
    }, ['encenser', 'processo'].includes(id));
    await fins(6);
    must(await fins(24, QUAN[id]), `no es veu el que fa ${id}: ${JSON.stringify(await mira('({ t: E.s.t, n: E.s.foes.length, a: E.s.slots.map((a) => a.ids), by: E.s.by })'))}`);
    // La foto, amb els cors de sempre; després torna a tenir-ne prou per aguantar la prova
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; E.cua.length = 0; window.rebot.steps(6); E.pista = null; E.malT = 0; E.s.hero.hp = E.s.hero.maxHp = 8; window.rebot.EIXAM.tick(0); });
    await shot(`${FOTO[id]}-eixam-${id}.jpg`);
    await R(() => { const h = window.rebot.EIXAM.estat().s.hero; h.hp = h.maxHp = 60; });
    await fins(4);
    if (id === 'rellotge') must(await mira('E.s.by.orbes > 0'), 'els orbes no piquen');
    else must(await mira(`E.s.by.${id} > 200`), `${id} gairebé no fa mal: ${await mira(`E.s.by.${id}`)}`);
    // Cap efecte no deixa la pantalla en blanc: la claror mitjana del camp continua sent de nit
    const clar = await R(() => { const v = window.rebot.EIXAM.estat().v; const c = v.cv.getContext('2d').getImageData(0, 0, v.cv.width, v.cv.height).data; let t = 0; for (let i = 0; i < c.length; i += 404) t += c[i] + c[i + 1] + c[i + 2]; return t / (c.length / 404) / 3; });
    must(clar > 12 && clar < 110, `la claror de la pantalla és ${clar}`);
    return;
  }

  if (what === 'mercader') {
    // El mercader (?mercat=si; 2, com si fos el segon cop): avisa, es planta, s'hi parla parant-s'hi al costat, s'hi compra i s'hi ven
    const mes = q.get('idioma') || (q.get('text') ? 'gran' : '');
    await R(() => {
      window.rebot.manual(true);
      const E = window.rebot.EIXAM.estat();
      E.save.stats.nits = 3;
      E.s.hero.hp = 3;
      E.s.hero.inv = 1e9;
      E.s.need = 1e9; // que cap pujada de nivell no hi obri el seu plafó
      E.auto = null;
      E.pilot = () => ({ x: 0, y: 0 });
    });
    must(await fins(9, "E.avis && E.avis.text === 'El Mercader'"), 'no avisa que ha vingut'); // s'espera que s'hagin llegit els altres avisos
    must((await mira('E.s.mercat.ara && E.s.mercat.ara.t > 20 && !E.s.fets.ara')) === true, 'no hi ha mercader');
    await R(() => { window.rebot.steps(24); window.rebot.EIXAM.tick(0); });
    if (!mes) await shot('eixam-mercader-avis.jpg');
    // Camina fins al seu costat; passant-hi no obre, i quan s'atura, sí
    await R(() => {
      const E = window.rebot.EIXAM.estat();
      E.pilot = (s) => {
        const m = s.mercat.ara;
        // Hi arriba pel costat per on ve, que es vegin tots dos
        E.costat ||= m && s.hero.x < m.x ? -1 : 1;
        if (m && Math.hypot(m.x + E.costat * 46 - s.hero.x, m.y + 8 - s.hero.y) < 6) E.aprop = true;
        const [dx, dy] = m ? [m.x + E.costat * (E.aprop ? 17 : 46) - s.hero.x, m.y + 8 - s.hero.y] : [0, 0];
        const d = Math.hypot(dx, dy);
        return d < 4 ? { x: 0, y: 0 } : { x: dx / d, y: dy / d };
      };
    });
    must(await fins(12, 'E.s.mercat.ara && Math.hypot(E.s.mercat.ara.x - E.s.hero.x, E.s.mercat.ara.y - E.s.hero.y) < 25'), 'no hi arriba');
    must(!(await obert()), 's’obre abans d’aturar-s’hi');
    await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; E.cua.length = 0; const i = E.s.hero.inv; E.s.hero.inv = 0; window.rebot.EIXAM.tick(0); E.s.hero.inv = i; });
    if (!mes) await shot('343-eixam-mercader.jpg');
    await fins(3);
    must(await obert(), 'no s’obre el plafó');
    await page.waitForTimeout(600);
    const C = page.locator('.taula-mercat .carta');
    must((await C.count()) === 3 && (await C.locator('.preu canvas').count()) === 3, 'no hi ha tres coses amb el seu preu');
    must(!(await cap()).length, `al plafó del mercader hi ha coses fora de lloc: ${JSON.stringify(await cap())}`);
    const sense = (await R(() => window.rebot.I18N.missing())).filter((t) => t !== 'Rebot');
    must(!sense.length, `sense traduir: ${JSON.stringify(sense)}`);
    await shot(mes ? `eixam-mercader-${mes}.jpg` : '344-eixam-mercader-plafo.jpg');
    // Pujar-ne un: les monedes baixen i queda venut
    const G = await mira('E.s.mercat.ara.gen.map((o) => [o.k, o.id, o.preu])');
    const tenia = await mira('E.s.gold'); // les cent de l'adreça, i les dels enemics que han caigut mentre hi anava
    must(G[0][0] === 'puja' && G[1][0] === 'nou' && ['ale', 'aigua'].includes(G[2][0]), `el gènere: ${JSON.stringify(G)}`);
    await C.nth(0).click();
    must((await mira('E.s.gold')) === tenia - G[0][2] && (await C.nth(0).getAttribute('class')).includes('venut'), 'pujar no cobra, o no queda venut');
    // Un artefacte nou hi cap sempre, encara que ja se'n portin sis; i el que no es vol, es ven
    must(!(await C.locator('.motiu').count()), 'diu que alguna cosa no es pot comprar');
    await C.nth(1).click();
    must((await mira(`E.s.slots.some((a) => a.ids[0] === '${G[1][1]}' && a.lvl === 2)`)) && (await mira('E.s.gold')) === tenia - G[0][2] - G[1][2], 'no s’ha quedat l’artefacte nou');
    const n = await page.locator('.motxilla-eix.venda .lloc').count();
    must(n === 7, `hi ha ${n} artefactes per vendre`);
    await page.click('.motxilla-eix.venda .lloc[data-id=cor]');
    await page.click('.boto.ven');
    const paga = (await mira('E.s.gold')) - (tenia - G[0][2] - G[1][2]);
    must(paga > 0 && paga < G[1][2] && (await mira('E.s.slots.length')) === 6, `vendre no paga com toca: ${paga}`);
    must(!(await cap()).length, `després de comprar hi ha coses fora de lloc: ${JSON.stringify(await cap())}`);
    await page.locator('.eixam-mercat > .boto').click();
    await page.waitForTimeout(300);
    must(!(await obert()), 'no es tanca');
    // La nit continua, i ell se'n va al cap d'una estona
    let fora = await fins(14, '!E.s.mercat.ara');
    if (!fora && (await page.locator('.vel.on.ultis').count())) {
      // Entremig ha caigut un enemic fort i ha deixat el medalló de la ulti
      await page.waitForTimeout(700);
      await page.locator('.vel.on.ultis .carta').first().click();
      await page.waitForTimeout(400);
      fora = await fins(14, '!E.s.mercat.ara');
    }
    must(fora, 'no se’n va');
    must((await mira('E.s.mercat.compres')) === 2 && (await mira('E.s.phase')) === 'joc', 'la nit no continua com ha de ser');
    return;
  }

  if (what === 'tornar') {
    // Caure i tornar-se a aixecar: el compte enrere, els dos botons, un sol cop per partida, i què passa si no es tria res
    const quin = [q.get('idioma'), q.has('text') && 'gran'].filter(Boolean).join('-');
    const cau = () => R(() => {
      window.rebot.manual(true);
      const E = window.rebot.EIXAM.estat();
      for (let i = 0; i < 600 && E.s.phase === 'joc'; i++) {
        Object.assign(E.s.hero, { hp: 0.5, inv: 0 });
        for (const e of E.s.foes.slice(0, 5)) Object.assign(e, { x: E.s.hero.x, y: E.s.hero.y });
        window.rebot.steps(1);
      }
      window.rebot.steps(80);
      return E.s.phase;
    });
    must((await cau()) === 'mort', 'no cau');
    await page.waitForSelector('.fitxa-tornar', { timeout: 4000 });
    await page.waitForTimeout(450);
    const xifra = () => page.locator('.fitxa-tornar .compte b').innerText();
    must(/^1[45]$/.test(await xifra()), `el compte comença a ${await xifra()}`);
    await R(() => window.rebot.steps(60 * 3));
    must(/^1[12]$/.test(await xifra()), `al cap de tres segons, ${await xifra()}`);
    await alLloc('tornar a la vida'); // i que hi hagi tots els textos
    await R(() => window.rebotBack());
    must(await page.locator('.fitxa-tornar').isVisible(), 'la tecla de tornar enrere el tanca');
    await shot(quin ? `eixam-tornar-${quin}.jpg` : '460-tornar.jpg');
    await page.locator('.fitxa-tornar .reviu').click();
    await page.waitForTimeout(250);
    const r = await mira('({ fase: E.s.phase, ple: E.s.hero.hp === E.s.hero.maxHp, fet: !!E.fet })');
    must(r.fase === 'joc' && r.ple && !r.fet && !(await obert()), `en reviure: ${JSON.stringify(r)}`);
    await R(() => window.rebot.steps(12));
    if (!quin) await shot('461-tornat.jpg');
    // El segon cop ja no pregunta res: el final de sempre
    must((await cau()) === 'mort', 'no torna a caure');
    await R(() => window.rebot.steps(60));
    await page.waitForSelector('.vel.on .final', { timeout: 4000 });
    must(!(await page.locator('.fitxa-tornar').count()), 'torna a preguntar-ho');
    // I si s'acaba el temps sense triar, també
    await page.reload();
    await page.waitForFunction(() => window.rebot && window.rebot.EIXAM.estat(), null, { timeout: 20000 });
    must((await cau()) === 'mort', 'no cau, la segona partida');
    await page.waitForSelector('.fitxa-tornar', { timeout: 4000 });
    await R(() => window.rebot.steps(60 * 16));
    await page.waitForSelector('.vel.on .final', { timeout: 4000 });
    // Ni si es diu que no
    await page.reload();
    await page.waitForFunction(() => window.rebot && window.rebot.EIXAM.estat(), null, { timeout: 20000 });
    must((await cau()) === 'mort', 'no cau, la tercera partida');
    await page.waitForSelector('.fitxa-tornar', { timeout: 4000 });
    await page.waitForTimeout(400);
    await page.locator('.fitxa-tornar .deixa').click();
    await R(() => window.rebot.steps(30));
    await page.waitForSelector('.vel.on .final', { timeout: 4000 });
    must(!(await page.locator('.fitxa-tornar').count()), 'després de dir que no, ho torna a preguntar');
    return;
  }

  if (what === 'premis') {
    // El final d'una nit en què s'han fet proeses: surten al resum, i a la nit següent ja hi ha els artefactes que obren
    const idioma = q.get('idioma');
    await R(() => {
      const E = window.rebot.EIXAM.estat();
      window.rebot.manual(true);
      Object.assign(E.s, { foses: 2, elits: 16, revives: 0, phase: 'mort', tornat: true });
      E.s.hero.hp = 0;
      for (let i = 0; i < 400 && !document.querySelector('.vel.on'); i++) window.rebot.EIXAM.tick(1 / 60);
    });
    await page.waitForTimeout(2400);
    must(!(await cap()).length, `al resultat hi ha coses fora de lloc: ${JSON.stringify(await cap())}`);
    await analisi(page);
    const F = await page.locator('.avenc.proeses .fila').allInnerTexts();
    must(F.length === 3, `les proeses del final: ${JSON.stringify(F)}`);
    must(!(await cap()).length, `al final hi ha coses fora de lloc: ${JSON.stringify(await cap())}`);
    const sense = (await R(() => window.rebot.I18N.missing())).filter((t) => t !== 'Rebot');
    must(!sense.length, `sense traduir: ${JSON.stringify(sense)}`);
    await shot(idioma ? `eixam-premis-${idioma}.jpg` : '347-eixam-premis.jpg');
    await R(() => window.rebot.manual(false));
    await surtAnalisi(page);
    await delFinal(page);
    await juga(page);
    await page.waitForFunction(() => window.rebot.EIXAM.estat() && !window.rebot.EIXAM.estat().fet, null, { timeout: 8000 });
    const O = await R(() => { const E = window.rebot.EIXAM.estat(); return E ? E.s.oberts : null; });
    must(O && O.slice().sort().join() === 'encenser,oliba,trevol', `la nit següent no hi porta els artefactes oberts: ${JSON.stringify(O)}`);
    return;
  }

  if (what === 'tret') {
    // El tret de cada heroi a l'Eixam (?heroi=...): l'avís en començar la nit, i el que fa i el que es veu quan el fa servir.
    const id = q.get('heroi') || 'fanaler';
    const NOM = { fanaler: 'Encenedor', arlequi: 'Pirueta', arna: 'Aleteig', roc: 'Estampada', cremallot: 'Metxa', vibria: 'Alenada', escuder: 'Armadura', carter: 'Carta',
      errant: 'Llançada', soldat: 'Fet trossos', lladre: 'Espoli', timbaler: 'Redoble', abellaire: 'Guàrdia', homuncle: 'Elements', cervol: 'Llumetes', arnau: 'El cavall de foc',
      mercenaria: 'Virot', frare: 'Cercle negre', llop: 'Lluna plena', nigromant: 'Fossa', botxi: 'Sentència', ocellaire: 'Ocell de presa', gargola: 'Pedra viva', astrologa: 'Alineació',
      bruixa: 'Gripaus', titellaire: 'Titelles', metge: 'Pesta', rei: 'Tribut', hivernera: 'Gebre', dalla: 'Sega', ofegat: 'Tentacles', filadora: 'Teranyina' };
    const FOTO = { fanaler: '324-eixam-tret-fanaler.jpg', arna: '325-eixam-tret-arna.jpg', roc: '326-eixam-tret-roc.jpg', cremallot: '327-eixam-tret-cremallot.jpg', vibria: '328-eixam-tret-vibria.jpg', escuder: '329-eixam-tret-escuder.jpg', carter: '330-eixam-tret-carter.jpg' };
    const passos = (n) => R((n) => { window.rebot.steps(n); window.rebot.EIXAM.tick(0); }, n);
    const camina = (x, y) => R(([x, y]) => (window.rebot.EIXAM.estat().pilot = () => ({ x, y })), [x, y]);
    const foto = async (nom = FOTO[id] || `eixam-tret-${id}.jpg`) => {
      await R(() => { const E = window.rebot.EIXAM.estat(); E.avis = null; E.cua.length = 0; window.rebot.EIXAM.tick(0); });
      await shot(nom);
    };
    await R(() => window.rebot.manual(true));
    await R(() => { const E = window.rebot.EIXAM.estat(); E.save.stats.nits = 3; E.pilot = () => ({ x: 0, y: 0 }); });
    // L'avís: primer el nom de la nit i, tot seguit, el tret de l'heroi amb la seva icona i una frase
    must(await fins(4, `E.avis && E.avis.text === ${JSON.stringify(NOM[id])}`), `no avisa del tret de ${id}`);
    const a = await mira('({ sub: E.avis.sub, icones: E.avis.icones })');
    must(a.sub && a.icones.length === 1 && a.icones[0].startsWith('t_'), `l’avís del tret: ${JSON.stringify(a)}`);
    await passos(24);
    if (id === 'cremallot') await shot('323-eixam-tret-avis.jpg');
    // El camp buit, perquè només s'hi vegi el que fa el tret. Els enemics es posen a mà, a partir d'un dels de debò
    await R(() => {
      const E = window.rebot.EIXAM.estat();
      const s = E.s;
      const mostra = { ...(s.foes.find((e) => e.type === 'rata') || s.foes[0]) };
      s.foes.length = 0;
      s.shots.length = 0; // i el que ja volava (la primera carta del Carter)
      Object.assign(s.clock, { spawn: -1e9, flock: 1e9, elite: 1e9, terra: 1e9 });
      s.fets.espera = 1e9;
      // Quiets (i sense estrelles d'atordit) si no es diu el contrari: així no fan mal i la captura ensenya només el tret
      window.posa = (x, y, o = {}) => {
        const e = { ...mostra, id: s.ids++, x: s.hero.x + x, y: s.hero.y + y, tick: Array(8).fill(0), born: s.t - 5, kx: 0, ky: 0, vx: 0, vy: 0, hp: 1e6, maxHp: 1e6, fast: 0, ...o };
        s.foes.push(e);
        return e;
      };
      window.vius = () => s.foes.filter((e) => !e.dead);
    });
    await R(async (base) => { const X = await import(`${base}js/eixam.js`); window.fereix = (e, n) => X.fereix(window.rebot.EIXAM.estat().s, e, n, { by: 'prova' }); }, base);
    // Tres cors per a tothom; un més per al Cavaller errant, l'Arnau, el Monjo, el Botxí, la Bruixa i l'Ofegat, i dos per al Roc
    must((await mira('E.s.tret.rang')) === 0 && (await mira('E.s.hero.hp')) === ({ roc: 10, errant: 8, arnau: 8, frare: 8, botxi: 8, bruixa: 8, ofegat: 8 }[id] || 6), `no entra amb els cors que toca: ${await mira('E.s.hero.hp')}`);
    if (id === 'fanaler') {
      // A la llum d'un fanal, encès o no, fa més mal; i el fanal que encén el cura
      must(!(await mira('E.s.tret.llum')), 'ja té llum sense ser a cap fanal');
      await R(() => { const { s } = window.rebot.EIXAM.estat(); const l = s.lamps.find((o) => !o.lit); Object.assign(s.hero, { x: l.x - 26, y: l.y + 12 }); for (const [x, y] of [[44, -8], [58, 20], [-40, 16], [30, 44]]) window.posa(x, y); });
      await passos(30);
      must(await mira('E.s.tret.llum'), 'dins del cercle del fanal no té la llum');
      await foto();
      await R(() => { const { s } = window.rebot.EIXAM.estat(); s.hero.hp = 5; const l = s.lamps.find((o) => !o.lit); l.fill = l.need; });
      must(await fins(2, 'E.s.lit >= 1'), 'el fanal no s’encén');
      await fins(0.3);
      await surtRuleta();
      await R(() => { const v = document.querySelector('.vel.on'); if (v) window.rebotBack(); });
      must((await mira('E.s.hero.hp')) === 6, `encendre el fanal no el cura: ${await mira('E.s.hero.hp')}`);
    } else if (id === 'arlequi') {
      // Camina més de pressa i el molinet és a punt molt abans
      must((await mira('E.s.pace')) === 1.1, 'l’Arlequí no corre més');
      await camina(1, 0);
      must(await fins(0.95, 'E.s.load >= 0.999'), 'el molinet no es carrega abans');
      await foto();
    } else if (id === 'arna') {
      // Quieta un moment i arrenca: surt disparada, i el cop d'ala se'n va cap enrere i s'endú els que hi troba
      await R(() => { for (const [x, y] of [[-46, 4], [-66, -12], [-84, 9], [-104, -4], [-70, 16], [30, 36]]) window.posa(x, y); });
      await passos(20);
      const x0 = await mira('E.s.hero.x');
      await camina(1, 0);
      await passos(7);
      const v = await mira('({ vol: !!E.s.tret.vol, rafega: E.s.shots.filter((p) => p.k === "rafega" && p.vx < 0).length, avis: E.tretT, inv: E.s.hero.inv })');
      must(v.vol && v.rafega === 1 && v.avis > 0.5 && v.inv > 0, `l’aleteig: ${JSON.stringify(v)}`);
      await R(() => (window.rafega = window.rebot.EIXAM.estat().s.shots.find((p) => p.k === 'rafega')));
      await foto();
      must(await fins(1.2, '!E.s.shots.some((p) => p.k === "rafega")'), 'la ràfega no s’acaba');
      // S'endú els cinc de darrere, i el de davant ni el toca
      const f = await mira('({ x: E.s.hero.x, tocats: window.rafega.hit.length, darrere: window.vius().filter((e) => e.x < E.s.hero.x - 60 && e.hp < 1e6).length, cd: E.s.tret.cd })');
      must(f.x - x0 > 60 && f.tocats === 5 && f.darrere === 5 && f.cd > 3, `després de l’aleteig: ${JSON.stringify(f)}`);
    } else if (id === 'roc') {
      // Enmig d'un grup, el molinet empeny els de prop contra els de darrere: els que topen es fan mal
      await R(() => {
        const { s } = window.rebot.EIXAM.estat();
        for (let i = 0; i < 9; i++) window.posa(Math.cos(i * 0.698 + 0.2) * 25, Math.sin(i * 0.698 + 0.2) * 22);
        for (let i = 0; i < 12; i++) window.posa(Math.cos(i * 0.5236) * 38, Math.sin(i * 0.5236) * 34);
        s.load = 1;
      });
      await camina(1, 0);
      await passos(2);
      await camina(0, 0);
      must(await fins(1.5, 'E.fx.bursts.length >= +(new URLSearchParams(location.search).get("estrelles") || 3)'), `no topen prou: ${await mira('E.fx.bursts.length')}`);
      await foto();
      await passos(40);
      const mal = await mira('({ tret: E.s.by.tret || 0, tocats: window.vius().filter((e) => e.hp < 1e6).length })');
      must(mal.tret > 0 && mal.tocats >= 12, `l’estampada: ${JSON.stringify(mal)}`);
    } else if (id === 'cremallot') {
      // Camina, s'atura i cala foc als del voltant; qui mor cremant esclata i el foc passa al del costat
      await camina(1, 0);
      await passos(80);
      must((await mira('E.s.tret.metxa')) >= 60, 'la metxa no es carrega caminant');
      await R(() => { for (const [x, y] of [[40, 0], [30, 30], [-12, 40], [-38, 10], [-30, -28], [10, -42], [42, -24]]) window.posa(x, y); window.posa(52, 12, { hp: 3, maxHp: 3 }); window.posa(66, 20); });
      await camina(0, 0);
      await passos(8);
      const c = await mira('({ cremen: window.vius().filter((e) => e.crema > 0).length, metxa: E.s.tret.metxa, avis: E.tretT })');
      must(c.cremen >= 7 && c.metxa === 0 && c.avis > 0.5, `en aturar-se: ${JSON.stringify(c)}`);
      await passos(14);
      await foto();
      // El feble mor cremant, esclata, i el que tenia al costat (que era fora de l'abast) s'encén
      must(await fins(2, 'window.vius().length === 8'), 'el feble no mor cremant');
      await passos(10);
      must((await mira('window.vius().filter((e) => e.crema > 0).length')) === 8, 'el foc no passa al del costat');
      await passos(200);
      must((await mira('window.vius().filter((e) => e.crema > 0).length')) === 0, 'el foc no s’apaga');
    } else if (id === 'vibria') {
      // Amb algú al davant, escup foc cap on camina; quan es gira, el foc gira amb ella
      await camina(1, 0);
      await passos(300);
      must((await mira('E.s.tret.t')) >= 3.9 && !(await mira('!!E.s.tret.ale')), 'el foc no espera carregat');
      await R(() => { for (const [x, y] of [[46, 6], [60, -14], [74, 10], [52, 26], [88, -4], [-40, 10], [-34, -18]]) window.posa(x, y); });
      must(await fins(1, 'E.s.tret.ale && E.tretT > 0.5'), 'l’avís del tret no s’encén');
      await passos(24);
      const f = await mira('({ ale: !!E.s.tret.ale, a: E.s.tret.ale && E.s.tret.ale.a, toc: window.vius().filter((e) => e.x > E.s.hero.x && e.hp < e.maxHp).length, rere: window.vius().filter((e) => e.x < E.s.hero.x && e.hp < e.maxHp).length })');
      must(f.ale && Math.abs(f.a) < 0.1 && f.toc >= 4 && !f.rere, `el foc: ${JSON.stringify(f)}`);
      await foto();
      await camina(0, 1);
      await passos(20);
      const g = await mira('({ a: E.s.tret.ale && E.s.tret.ale.a, brases: E.s.pools.filter((p) => p.k === "brases").length })');
      must(g.a > 0.6 && g.brases >= 1, `el foc no gira amb ella: ${JSON.stringify(g)}`);
      await foto('eixam-tret-vibria-gira.jpg');
    } else if (id === 'escuder') {
      // El primer cop se l'endú l'armadura, que es queda plantada: els enemics van per ella i ell corre més
      await R(() => { window.posa(4, 0, { fast: 1 }); for (const [x, y] of [[-60, 12], [-46, 44], [-30, -52], [-66, -22]]) window.posa(x, y, { fast: 1 }); });
      must(await fins(3, 'E.s.tret.arm'), 'l’armadura no para el cop');
      must((await mira('E.s.hero.hp')) === 6 && (await mira('E.s.tret.sola')) > 0, 'el cop li ha fet mal');
      await camina(1, 0.3);
      must(await fins(3, 'E.s.hero.inv <= 0 && Math.hypot(E.s.hero.x - E.s.tret.arm.x, E.s.hero.y - E.s.tret.arm.y) > 64'), 'no s’allunya de l’armadura');
      must((await mira('E.s.hero.hp')) === 6, 'mentre s’allunya li fan mal');
      const v = await mira('({ arm: !!E.s.tret.arm, lluny: E.s.tret.arm && E.s.tret.arm.lluny, cap: window.vius().filter((o) => Math.hypot(o.x - E.s.tret.arm.x, o.y - E.s.tret.arm.y) < Math.hypot(o.x - E.s.hero.x, o.y - E.s.hero.y)).length })');
      must(v.arm && v.lluny && v.cap >= 4, `amb l’armadura plantada: ${JSON.stringify(v)}`);
      await foto();
      // Si hi torna a passar abans que caigui, s'endú les peces i la refà el doble de ràpid
      const abans = await R(() => { const E = window.rebot.EIXAM.estat(); const a = E.s.tret.arm; a.t = 9; E.s.foes.length = 0; E.pilot = () => { const d = Math.hypot(a.x - E.s.hero.x, a.y - E.s.hero.y) || 1; return { x: (a.x - E.s.hero.x) / d, y: (a.y - E.s.hero.y) / d }; }; return E.s.tret.sola; });
      must(await fins(4, '!E.s.tret.arm'), 'no recull l’armadura');
      const resta = await mira('E.s.tret.sola');
      must(resta > abans * 0.5 - 3 && resta < abans * 0.5, `recollir-la no la refà abans: ${abans} i ${resta}`);
    } else if (id === 'carter') {
      // De tant en tant envia una carta lluny, que torna cap a ell
      await R(() => { const { s } = window.rebot.EIXAM.estat(); for (const [x, y] of [[78, -8], [100, 8], [62, 20], [-40, -60]]) window.posa(x, y); s.gems.length = 0; for (const [x, y] of [[86, 2], [94, 12], [100, -4], [106, 10], [112, 0], [92, -8], [104, 16]]) s.gems.push({ x: s.hero.x + x, y: s.hero.y + y, v: 1, sp: 0, on: false }); s.need = 1e9; }); // i sense pujar de nivell, que obriria la tria
      must(await fins(8, 'E.s.shots.some((p) => p.k === "carta")'), 'no envia cap carta');
      must((await mira('E.tretT')) > 0.9, 'la carta no avisa');
      // Arriba al més llunyà, gira cua i s'endú les cuques de llum que hi havia
      must(await fins(2, 'E.s.shots.some((p) => p.k === "carta" && p.turned)'), 'la carta no gira cua');
      must(await fins(2, 'E.s.shots.some((p) => p.k === "carta" && p.turned && p.vx < 0 && p.x - E.s.hero.x < +(new URLSearchParams(location.search).get("on") || 84))'), 'la carta no torna');
      const cuques = await mira('7 - E.s.gems.filter((g) => !g.on).length');
      must(cuques >= 4, `la carta no s’endú les cuques: ${cuques}`);
      await foto();
      must(await fins(4, '!E.s.shots.some((p) => p.k === "carta")'), 'la carta no torna');
      must((await mira('E.s.by.tret || 0')) > 0, 'la carta no pica');
    } else if (id === 'errant') {
      // Amb gent al davant, la llança surt cap on camina i els travessa tots
      await R(() => { window.rebot.EIXAM.estat().s.slots.length = 0; for (const [x, y] of [[46, 2], [62, -7], [78, 6], [92, -2], [-50, 20], [-34, -40]]) window.posa(x, y); });
      await camina(1, 0);
      await passos(2);
      await camina(0, 0);
      await R(() => (window.rebot.EIXAM.estat().s.tret.t = 3));
      must(await fins(0.5, 'E.s.tret.L.length === 1'), 'la llança no surt');
      await passos(9);
      await foto();
      must(await fins(1, '!E.s.tret.L.length'), 'la llança no torna');
      const v = await mira('({ davant: window.vius().filter((e) => e.x > E.s.hero.x && e.hp < 1e6).length, rere: window.vius().filter((e) => e.x < E.s.hero.x && e.hp < 1e6).length })');
      must(v.davant >= 3 && !v.rere, `la llança: ${JSON.stringify(v)}`);
    } else if (id === 'soldat') {
      // El primer cop el desmunta: queda la calavera, els ossos volen i tornen, i no ha perdut vida
      await R(() => { window.rebot.EIXAM.estat().s.slots.length = 0; for (const [x, y] of [[48, -8], [-44, 22], [20, 50], [-22, -48], [70, 30]]) window.posa(x, y); window.posa(3, 0, { fast: 1 }); });
      must(await fins(2, 'E.s.tret.n > 0'), 'no es desmunta');
      await passos(16);
      await foto();
      must((await mira('E.s.hero.hp')) === 6 && (await mira('E.s.shots.filter((p) => p.k === "os").length')) >= 6, 'el cop li ha fet mal');
      must(await fins(1, 'E.s.tret.n > 0 && E.s.tret.n < 0.14'), 'els ossos no tornen');
      await foto('eixam-tret-soldat-torna.jpg');
      must(await fins(1, 'E.s.tret.n === 0'), 'no es refà');
      must((await mira('window.vius().filter((e) => e.hp < 1e6).length')) >= 4, 'els ossos no piquen');
    } else if (id === 'lladre') {
      // On cau l'enemic que fa el compte queda un sac; en recollir-lo, monedes i més pressa
      await R(() => { const { s } = window.rebot.EIXAM.estat(); s.tret.L.push({ x: s.hero.x + 36, y: s.hero.y + 8, t: 0 }, { x: s.hero.x - 54, y: s.hero.y - 30, t: 1 }); for (const [x, y] of [[58, 24], [24, 40], [66, -18], [-30, 30]]) window.posa(x, y); });
      await passos(34);
      await foto('eixam-tret-lladre-sac.jpg');
      const abans = await mira('({ or: E.s.gold, cad: E.s.st.cad })');
      await camina(0.98, 0.2);
      must(await fins(1.5, 'E.s.tret.L.length === 1'), 'el sac no es recull');
      await camina(0, 0);
      const v = await mira('({ or: E.s.gold, cad: E.s.st.cad, t: E.s.tret.t })');
      must(v.t > 4.5 && v.or >= abans.or + 5 && v.cad > abans.cad * 1.35, `el sac: ${JSON.stringify([abans, v])}`);
      await passos(3);
      await foto();
      // I en cau un de nou on toca
      await R(() => { const { s } = window.rebot.EIXAM.estat(); s.tret.n = 13; window.fereix(window.posa(12, 40, { hp: 1, maxHp: 1 }), 9); });
      must(await fins(1, 'E.s.tret.n < 13 && E.s.tret.L.length === 2'), 'no en cau cap de nou');
    } else if (id === 'timbaler') {
      // El timbal ressona i aparta els del voltant; el molinet de després fa el doble
      await R(() => { for (let i = 0; i < 12; i++) window.posa(Math.cos(i * 0.5236) * (26 + 9 * (i % 3)), Math.sin(i * 0.5236) * (24 + 9 * (i % 3))); window.rebot.EIXAM.estat().s.tret.t = 7.9; });
      must(await fins(1, 'E.s.tret.n > 0'), 'el timbal no ressona');
      await passos(9);
      await foto();
      must((await mira('window.vius().filter((e) => e.hp < 1e6).length')) >= 11, 'el redoble no pica els del voltant');
      await R(() => (window.rebot.EIXAM.estat().s.load = 1));
      await camina(1, 0);
      await passos(2);
      await camina(0, 0);
      await passos(1);
      must((await mira('E.s.whip && E.s.whip.mes')) === 2 && (await mira('E.s.tret.n')) === 0, 'el molinet de després no fa el doble');
    } else if (id === 'abellaire') {
      // Tres abelles de guàrdia: volten l'heroi i surten a picar qui s'hi acosta
      must((await mira('E.s.tret.L.length')) === 3, 'no té tres abelles');
      await R(() => { for (const [x, y] of [[44, -6], [-40, 14], [10, 42], [30, 38], [-26, -40]]) window.posa(x, y); });
      must(await fins(2.5, 'E.s.tret.L.filter((b) => b.to || b.t > 0.4).length >= 2'), 'les abelles no surten a picar'); // o hi van, o acaben de picar
      await passos(5);
      await foto();
      must(await fins(4, 'window.vius().filter((e) => e.hp < 1e6).length >= 3'), 'les abelles no piquen');
    } else if (id === 'homuncle') {
      // Canvia d'element, i en canviar esquitxa els del voltant
      await R(() => { for (let i = 0; i < 9; i++) window.posa(Math.cos(i * 0.7) * 34, Math.sin(i * 0.7) * 32); window.rebot.EIXAM.estat().s.tret.t = 3.9; });
      must((await mira('E.s.tret.n')) === 0, 'no comença amb el foc');
      must(await fins(1, 'E.s.tret.n === 1'), 'no canvia d’element');
      await passos(8);
      await foto();
      must((await mira('window.vius().filter((e) => e.hp < 1e6).length')) >= 8, 'l’esquitxada no pica');
      must((await mira('E.s.st.reac')) > 0.29, 'les reaccions no fan més mal');
    } else if (id === 'cervol') {
      // Caminant se li encenen llumetes; en aturar-se, volen cap als enemics
      await camina(1, 0);
      must(await fins(5, 'E.s.tret.n === 5'), 'no se li encenen cinc llumetes');
      await foto('eixam-tret-cervol-banyes.jpg');
      await R(() => { for (const [x, y] of [[70, -20], [84, 22], [-60, 30], [40, 70], [-50, -60], [100, 0]]) window.posa(x, y); });
      await camina(0, 0);
      await passos(18);
      must((await mira('E.s.tret.L.length')) >= 4 && (await mira('E.s.tret.n')) === 0, 'en aturar-se no volen');
      await foto();
      must(await fins(3, '!E.s.tret.L.length'), 'les llumetes no arriben');
      must((await mira('window.vius().filter((e) => e.hp < 1e6).length')) >= 4, 'les llumetes no piquen cada una el seu');
    } else if (id === 'arnau') {
      // Quan n'han caigut prou, el cavall de foc travessa el camp per on n'hi ha més
      await R(() => { for (const [x, y] of [[-70, 40], [-44, 52], [-20, 44], [6, 50], [30, 42], [52, 54], [74, 46], [40, -60]]) window.posa(x, y); window.rebot.EIXAM.estat().s.slots.length = 0; Object.assign(window.rebot.EIXAM.estat().s.tret, { n: 40, t: 5 }); });
      must(await fins(0.5, 'E.s.tret.L.length === 1'), 'el cavall no ve');
      must(await fins(2, 'E.s.tret.L.some((c) => c.dir * (c.x - E.s.hero.x) > 24)'), 'el cavall no travessa el camp');
      must((await mira('E.s.tret.L[0].y - E.s.hero.y')) > 38, 'no passa per on n’hi ha més');
      await foto();
      must(await fins(2, '!E.s.tret.L.length'), 'el cavall no se’n va');
      must((await mira('window.vius().filter((e) => e.hp < 1e6).length')) >= 7, 'el cavall no pica els que troba');
    } else {
      // Els de la 0.070: només amb el tret, sense cap artefacte, i amb una colla al voltant
      const colla = (L, o) => R(([L, o]) => { const { s } = window.rebot.EIXAM.estat(); s.slots.length = 0; for (const [x, y] of L) window.posa(x, y, o); }, [L, o || {}]);
      const tocats = () => mira('window.vius().filter((e) => e.hp < 1e6).length');
      if (id === 'mercenaria') {
        // Cada tercer molinet, un virot al més fort: travessa els que hi ha pel camí
        await R(() => { const { s } = window.rebot.EIXAM.estat(); for (const [x, y] of [[44, -14], [58, -24], [70, -20], [-40, 30], [-52, -16]]) window.posa(x, y); window.posa(100, -36, { hp: 5e6, maxHp: 5e6 }); s.tret.n = 2; s.load = 1; });
        await camina(1, 0);
        await passos(2);
        await camina(0, 0);
        must(await fins(1, 'E.s.shots.some((p) => p.k === "virot")'), 'no dispara la ballesta');
        must((await mira('E.s.tret.n')) === 0, 'el compte no torna a zero');
        await passos(8);
        await foto();
        must(await fins(1, '!E.s.shots.some((p) => p.k === "virot")'), 'el virot no se’n va');
        must(await mira('window.vius().some((e) => e.maxHp === 5e6 && e.hp < 5e6)'), 'el virot no va al més fort');
      } else if (id === 'frare') {
        // Quiet, el cercle d'espelmes creix; en caminar, s'apaga
        await colla([[40, -16], [-38, 18], [16, 42], [-20, -42], [30, 24], [110, 0]], { mass: 1e6 });
        must(await fins(3, 'E.s.tret.n === 1'), 'el cercle no creix');
        must(await fins(1.2, 'window.vius().filter((e) => e.hp < 1e6).length >= 4'), 'el cercle no fa mal');
        await passos(20);
        await foto();
        await camina(0, -1);
        await passos(60);
        must((await mira('E.s.tret.n')) === 0, 'caminant, el cercle no s’apaga');
      } else if (id === 'llop') {
        // Quan n'han caigut 75, surt la lluna plena i esgarrapa els del voltant
        await colla([[34, -8], [-30, 16], [10, 36], [-14, -34], [38, 18], [100, -40]], { stun: 9 });
        await R(() => { window.rebot.EIXAM.estat().s.tret.n = 75; window.fereix(window.posa(90, 60, { hp: 1, maxHp: 1 }), 5); });
        must(await fins(0.5, 'E.s.tret.t > 0'), 'la lluna no surt');
        await passos(42);
        await foto('eixam-tret-llop-surt.jpg');
        must(await fins(3, 'E.s.tret.t < 3.4 && E.s.tret.L.some((u) => u.t > 0.05 && u.t < 0.12)'), 'no esgarrapa');
        await foto();
        must((await tocats()) === 5, `esgarrapa els de prop, i prou: ${await tocats()}`);
      } else if (id === 'nigromant') {
        // La fossa s'obre sota la colla: les mans els agafen i els van traient la vida
        await colla([[62, -20], [78, -4], [58, 10], [84, 18], [70, 30], [-60, -40]]);
        await R(() => (window.rebot.EIXAM.estat().s.tret.t = 7));
        must(await fins(0.6, 'E.s.tret.L.length === 1 && E.s.tret.L[0].t > 0.02'), 'no s’obre la fossa');
        await passos(62);
        await foto();
        must((await tocats()) >= 4, 'les mans no fan mal');
        must(await fins(5, '!E.s.tret.L.length'), 'la fossa no es tanca');
      } else if (id === 'botxi') {
        // La destral cau sobre el més fort; tocat, no en surt viu
        await colla([[40, 30], [-44, 22], [-36, -34]]);
        await R(() => window.posa(62, -10, { hp: 2e6, maxHp: 1e7 }));
        await R(() => (window.rebot.EIXAM.estat().s.tret.t = 7));
        must(await fins(0.5, 'E.s.tret.L.length === 1'), 'no tria ningú');
        await passos(16);
        await foto('eixam-tret-botxi-cau.jpg');
        must(await fins(1, 'E.s.tret.L.some((o) => o.fet)'), 'la destral no cau');
        await passos(4);
        await foto();
        must(await mira('!window.vius().some((e) => e.maxHp === 1e7)'), 'el condemnat encara viu');
        must((await mira('E.s.tret.t')) > 3, 'la següent no és a punt');
      } else if (id === 'ocellaire') {
        // L'ocell es posa damunt del més fort
        await colla([[44, 20], [-40, 34], [-56, -20]]);
        await R(() => window.posa(66, -14, { hp: 2e6, maxHp: 2e6 }));
        must(await fins(2, 'E.s.tret.L[0].posat && window.vius().find((e) => e.id === E.s.tret.L[0].to).maxHp === 2e6'), 'l’ocell no va pel més fort');
        await passos(30);
        await foto();
        must(await fins(2, 'window.vius().some((e) => e.maxHp === 2e6 && e.hp < 2e6)'), 'l’ocell no pica');
      } else if (id === 'gargola') {
        // Quieta i encerclada, es torna de pedra; quan es desperta, escup l'aigua
        await colla([[40, -6], [30, 28], [-8, 44], [-40, 16], [-34, -26], [6, -46]], { mass: 1e6 });
        await R(() => (window.rebot.EIXAM.estat().s.tret.t = 7));
        must(await fins(0.6, 'E.s.tret.pedra && E.s.hero.inv > 0'), 'no es torna de pedra');
        await passos(40);
        await foto('eixam-tret-gargola-pedra.jpg');
        must((await tocats()) === 0, 'l’aigua surt abans d’hora');
        must(await fins(2, '!E.s.tret.pedra'), 'no es desperta');
        await passos(9);
        await foto();
        must((await tocats()) >= 5, 'l’aigua no fa mal');
      } else if (id === 'astrologa') {
        // Els planetes volten; en alinear-se, plouen estels
        must((await mira('E.s.tret.L.length')) === 2, 'no té dos planetes');
        await colla([[30, -10], [-36, 22], [60, 40], [-70, -30], [84, -20], [10, 70], [-60, 60]], { mass: 1e6 });
        await passos(20);
        await foto('eixam-tret-astrologa-planetes.jpg');
        await R(() => { const { s } = window.rebot.EIXAM.estat(); s.tret.t = 8.95; for (const e of window.vius()) e.hp = 1e6; });
        must(await fins(1, 'E.s.tret.focs.length >= 3'), 'no plouen estels');
        await passos(5);
        await foto();
        must(await fins(3, '!E.s.tret.focs.length && !E.s.tret.n'), 'els estels no s’acaben');
        must((await tocats()) >= 3, 'els estels no piquen'); // cauen a l'atzar: algun pot repetir
      } else if (id === 'bruixa') {
        // La poció vola cap a la colla i els petits es tornen gripaus
        await colla([[60, -14], [76, 4], [54, 16], [84, 24], [66, 34], [-60, 20]]);
        await R(() => (window.rebot.EIXAM.estat().s.tret.t = 8));
        must(await fins(0.4, 'E.s.tret.L.length === 1 && E.s.tret.L[0].t > 0.24'), 'no tira l’ampolla');
        await foto('eixam-tret-bruixa-ampolla.jpg');
        must(await fins(1, 'window.vius().filter((e) => e.grip > E.s.t).length >= 4'), 'no es tornen gripaus');
        await passos(26);
        await foto();
        must(await fins(5, '!window.vius().some((e) => e.grip > E.s.t)'), 'no tornen a ser qui eren');
      } else if (id === 'titellaire') {
        // Els que cauen s'aixequen i lluiten
        await colla([[62, -14], [-58, 24], [30, 58], [-30, -58]]);
        await R(() => { const { s } = window.rebot.EIXAM.estat(); for (let i = 0; i < 18; i++) window.fereix(window.posa([34, -30, 6][i % 3], [10, 16, -36][i % 3], { hp: 1, maxHp: 1 }), 50); s.gems.length = 0; });
        must((await mira('E.s.tret.L.length')) === 2, `no s’aixequen dues titelles: ${await mira('E.s.tret.L.length')}`);
        must(await fins(3, 'window.vius().filter((e) => e.hp < 1e6).length >= 2'), 'les titelles no lluiten');
        await foto();
        must(await fins(9, '!E.s.tret.L.length || E.s.tret.L.every((p) => p.t < 4)'), 'les titelles no cauen mai');
      } else if (id === 'metge') {
        // N'empesta quatre; quan en mor un, la pesta salta
        await colla([[34, -14], [-36, 18], [16, 40], [-20, -38], [58, -20], [66, 8], [-66, 30]]);
        await R(() => (window.rebot.EIXAM.estat().s.tret.t = 7));
        must(await fins(0.3, 'window.vius().filter((e) => e.pesta > E.s.t).length === 4'), 'no n’empesta quatre');
        await passos(5);
        await foto('eixam-tret-metge-fum.jpg');
        await passos(30);
        await foto();
        await R(() => { const s = window.rebot.EIXAM.estat().s; const e = window.vius().filter((o) => o.pesta > s.t).sort((a, b) => b.x - a.x)[0]; e.hp = 1; window.fereix(e, 50); });
        must((await mira('window.vius().filter((e) => e.pesta > E.s.t).length')) === 5, 'la pesta no salta a dos més');
      } else if (id === 'rei') {
        // Clava l'espasa i surten els tres anells de puntes: els enemics hi queden clavats
        await colla([[24, -8], [-26, 14], [44, 22], [-40, -30], [10, 66], [-70, 20], [66, -36]], { mass: 1e6 });
        await R(() => { const { s } = window.rebot.EIXAM.estat(); s.tret.t = 6.9; window.posa(50, -4, { hp: 1, maxHp: 1 }); window.gold0 = s.gold; });
        must(await fins(1, 'E.s.tret.L.length === 1 && E.s.tret.L[0].k === 3'), 'no surten els tres anells');
        await passos(14);
        await foto();
        must((await tocats()) >= 5, 'les puntes no fan mal');
        must(await R(() => window.rebot.EIXAM.estat().s.gold > window.gold0), 'no li paguen tribut');
        must(await fins(3, '!E.s.tret.L.length'), 'les puntes no tornen a terra');
      } else if (id === 'hivernera') {
        // Els de prop es glacen; el primer cop els trenca en cadena
        await colla([[36, -10], [32, 18], [10, 36], [-16, 33], [-36, 14], [-34, -16], [110, 0]], { mass: 1e6 });
        must(await fins(3, 'E.s.tret.n >= 6'), 'no es glacen');
        await passos(16);
        await foto();
        await R(() => window.fereix(window.vius()[0], 10));
        must(await fins(1, 'window.vius().filter((e) => e.hp < 1e6).length >= 5'), 'el gel no es trenca en cadena');
        await passos(2);
        await foto('eixam-tret-hivernera-trenca.jpg');
      } else if (id === 'dalla') {
        // La volta remata els ferits, i les ànimes van cap a ella
        await colla([[40, -14], [-36, 26], [20, 46], [-24, -44], [56, 20]], { mass: 1e6 });
        await R(() => { for (const [x, y] of [[30, 20], [-46, -10], [-6, 50], [46, -36]]) window.posa(x, y, { hp: 3e5 }); window.rebot.EIXAM.estat().s.tret.t = 5; });
        must(await fins(0.3, 'E.s.tret.volta && E.s.tret.volta.k > 0.3'), 'la dalla no gira');
        await foto();
        must(await fins(1, '!E.s.tret.volta && window.vius().length === 5'), 'no remata els ferits');
        await foto('eixam-tret-dalla-animes.jpg');
        must(await fins(3, 'E.s.tret.n === 4 && !E.s.tret.L.length'), 'les ànimes no hi arriben');
      } else if (id === 'ofegat') {
        // L'aigua s'obre sota els més junts, els tentacles els agafen i estrenyen
        await colla([[46, -20], [58, -10], [40, 2], [-56, 26], [-46, 40], [-62, 44], [4, -66], [16, -58], [30, 66]], { stun: 1e9 });
        await R(() => { window.rebot.EIXAM.estat().s.tret.t = 5; });
        must(await fins(1, 'E.s.tret.L.length === 3'), 'no surten els tres tentacles');
        must(await fins(1.5, 'E.s.tret.L.length && E.s.tret.L.every((c) => c.k >= 1)'), 'els tentacles no agafen ningú');
        await passos(16);
        await foto();
        must((await tocats()) >= 6, 'els tentacles no fan mal');
        must(await fins(3, '!E.s.tret.L.length'), 'els tentacles no se’n tornen');
      } else if (id === 'filadora') {
        // Els lliga, els arrossega fins a la teranyina i l'agulla els travessa
        await colla([[64, -20], [80, 6], [52, 30], [96, 34], [70, 52], [40, -44], [-60, 10], [-40, 50], [10, 70]], { stun: 1e9 });
        await R(() => { window.rebot.EIXAM.estat().s.tret.t = 6; });
        must(await fins(1, 'E.s.tret.L.length === 1 && E.s.tret.L[0].t > 0.26'), 'no teixeix la teranyina');
        await foto('eixam-tret-filadora-fils.jpg');
        must(await fins(1.5, 'E.s.tret.L.length && E.s.tret.L[0].k === 1'), 'l’agulla no cau');
        await passos(14);
        await foto();
        must((await tocats()) === 9, 'l’agulla no els travessa');
        const lluny = await mira('Math.max(...window.vius().map((e) => Math.hypot(e.x - E.s.tret.L[0].x, e.y - E.s.tret.L[0].y) / E.s.tret.L[0].r))');
        must(lluny < 1.25, `no els ha arrossegat fins a la teranyina: ${lluny}`); // s'aparten entre ells, i el de més enfora pot quedar a la vora
        must(await fins(3, '!E.s.tret.L.length'), 'la teranyina no es desfà');
      } else must(false, `el tret de ${id} no té recorregut`);
    }
    must(!(await obert()), 'ha quedat un panell obert');
    return;
  }

  if (what === 'sencer') {
    // Un viatge sencer, del primer pas al resultat, amb el jugador automàtic: passa pels portals i s'acaba
    await pilot(true);
    const passats = [];
    const acabat = () => page.locator('.vel.on .final').count();
    for (let i = 0; i < 80 && !(await acabat()); i++) {
      await fins(30, 'E.pas');
      const m = await mira('E.pas ? E.pas.a : 0');
      if (m && !passats.includes(m)) passats.push(m), await fins(5, '!E.pas');
    }
    const r = await mira('({ fase: E.s.phase, t: Math.round(E.s.t), mapa: E.s.mapa, nivell: E.s.level, vencuts: E.s.vencuts.length, punts: Math.round(E.s.punts) })');
    console.log('viatge', JSON.stringify(r));
    must(['fi', 'mort'].includes(r.fase), `el viatge no s’acaba: ${JSON.stringify(r)}`);
    must(passats.length === r.mapa && r.mapa >= 1 && r.vencuts >= r.mapa && r.nivell >= 20, `el viatge: ${JSON.stringify([passats, r])}`);
    must(await R(() => window.rebot.save.stats.nits === 1), 'el viatge no es compta');
    return;
  }
  if (what === 'textos') {
    // Totes les pantalles del mode en un idioma (o amb la lletra més grossa), i que res no surti de lloc ni quedi sense traduir
    const falten = async (on) => {
      const L = (await R(() => window.rebot.I18N.missing())).filter((t) => t !== 'Rebot');
      must(!L.length, `${on}, sense traduir: ${JSON.stringify(L)}`);
      const f = await cap();
      must(!f.length, `${on}, fora de lloc: ${f.join(' · ')}`);
    };
    await pilot(false);
    await R(() => { const { s } = window.rebot.EIXAM.estat(); s.pending = 1; window.rebot.steps(1); });
    await page.waitForTimeout(500);
    await falten('tria');
    await shot(`eixam-${q.get('idioma') || 'gran'}-tria.jpg`);
    await page.locator('.vel.on .carta.eix').first().click();
    await page.waitForTimeout(400);
    await R(() => { const l = window.rebot.EIXAM.estat().s.lamps.find((o) => !o.lit); l.fill = l.need; });
    await fins(3);
    await page.waitForTimeout(450);
    await falten('fornal');
    await shot(`eixam-${q.get('idioma') || 'gran'}-fornal.jpg`);
    await page.locator('.vel.on .boto').last().click();
    await fins(1);
    await R(() => window.rebotBack());
    await page.waitForTimeout(400);
    await falten('pausa');
    await page.click('.vel.on .motxilla');
    await page.waitForTimeout(400);
    await falten('llista');
    await R(() => window.rebotBack());
    await page.waitForTimeout(300);
    await R(() => window.rebotBack());
    await R(() => { const E = window.rebot.EIXAM.estat(); E.pilot = () => ({ x: 0, y: 0 }); E.s.tornat = true; E.s.hero.maxHp = E.s.hero.hp = 1; E.s.hero.baseHp = 1; for (const a of E.s.slots) a.shield = false; E.s.slots.length = 1; });
    for (let i = 0; i < 6 && !(await page.locator('.vel.on .final').count()); i++) {
      await R(() => { const E = window.rebot.EIXAM.estat(); E.s.pending = 0; const v = document.querySelector('.vel.on'); if (v && v.querySelector('.eixam-tria')) v.querySelector('.carta').click(); });
      await page.waitForTimeout(350);
      await fins(40);
    }
    await page.waitForTimeout(700);
    await falten('resultat');
    await shot(`eixam-${q.get('idioma') || 'gran'}-resultat.jpg`);
    await analisi(page);
    await falten('anàlisi');
    await shot(`eixam-${q.get('idioma') || 'gran'}-analisi.jpg`);
  }
};
