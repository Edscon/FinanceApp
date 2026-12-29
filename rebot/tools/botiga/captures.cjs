// captures.cjs — les vuit captures de la botiga: què s'hi veu, com s'hi arriba i què hi diu, en cada idioma.
//   consulta: com s'obre el joc      fes: el que hi passa fins al moment de la foto      net: sense marcador ni palanca (vegeu joc.cjs)
//   fons: el terra de darrere        llum: el color que l'envolta                        figura: qui surt al davant; banda, a quin costat
//   zoom, alt i mira: quina part de la pantalla s'ensenya (el punt que queda al mig, de 0 a 1) i com de llarg és el mòbil; sense, la pantalla sencera
const camp = 'mode=eixam&fet=no&mercat=no&indret=no&cofre=no&herois=tots';
const combat = (secs, cond) => async (j) => {
  await j.pilot();
  await j.senseConsells();
  await j.fins(secs, cond);
};

module.exports = [
  {
    id: '1-eixam', fons: 'camp_panta', llum: '#ff9a3c', figura: 'art/fanaler', net: true, zoom: 1.32, mira: { x: 0.5, y: 0.47 },
    ca: 'Un fanal contra tota la nit', es: 'Un farol contra toda la noche', en: 'One lantern against the night', ko: '밤 전체에 맞서는 등불 하나',
    consulta: `${camp}&nit=panta&seed=5&hp=40&heroi=fanaler&fusio=vendaval,pluja&arts=orbes:3,tall:2&temps=262&fanals=4&nivell=26`,
    fes: combat(10),
  },
  {
    id: '2-cap', fons: 'camp_farga', llum: '#ff8a3c', figura: '', net: true, zoom: 1.32, mira: { x: 0.5, y: 0.5 },
    ca: 'Caps finals sense pietat', es: 'Jefes finales sin piedad', en: 'Bosses without mercy', ko: '자비 없는 보스들',
    consulta: `${camp}&nit=farga&seed=5&hp=60&heroi=dalla&cap=si&fanals=4&arts=orbes:2,tall:2&nivell=20`,
    fes: combat(8),
  },
  {
    id: '3-pujades', fons: 'camp_nit', llum: '#b072ff', figura: '', alt: 800, mira: { x: 0.5, y: 0 },
    ca: 'Tria un poder a cada nivell', es: 'Elige un poder en cada nivel', en: 'A new power every level', ko: '레벨마다 새로운 힘',
    consulta: `${camp}&nit=cementiri&seed=3&heroi=dalla&arts=orbes:1&temps=100&nivell=9`,
    fes: async (j) => {
      await j.R(async (base) => {
        const X = await import(`${base}js/eixam.js`);
        const { s } = window.rebot.EIXAM.estat();
        window.rebot.manual(true);
        for (let i = 0; i < 4; i++) X.take(s, X.carta(s, 'tall', i % 3));
        s.level = 10;
        s.pending = 1;
        window.rebot.steps(2);
      }, j.BASE);
      await j.page.waitForSelector('.vel.on .carta.eix');
      await j.page.waitForTimeout(3200); // que les mostres de les targetes ja facin el seu atac
    },
  },
  {
    id: '4-fusions', fons: 'camp_geoda', llum: '#c98bff', figura: 'art/astrologa', net: true, zoom: 1.32, mira: { x: 0.5, y: 0.47 },
    ca: 'Fusiona’ls: gairebé 500 combinacions', es: 'Fusiónalos: casi 500 combinaciones', en: 'Fuse them: nearly 500 combinations', ko: '융합하세요: 거의 500가지 조합',
    consulta: `${camp}&nit=geoda&seed=8&hp=40&heroi=astrologa&fusio=constellacio,volca,vendaval&arts=pic:2,botes:3&temps=262&fanals=4&nivell=30`,
    fes: combat(22),
  },
  {
    id: '5-herois', fons: 'camp_nit', llum: '#ffb04a', figura: 'art/vibria',
    ca: '30 herois de fantasia fosca', es: '30 héroes de fantasía oscura', en: '30 dark fantasy heroes', ko: '다크 판타지 영웅 30명',
    consulta: 'herois=tots&heroi=arnau&nivell=9&granats=480&safirs=1250',
    fes: async (j) => {
      await j.page.click('.canvia');
      await j.page.waitForSelector('.galeria');
      await j.R(() => {
        const g = document.querySelector('.galeria');
        let caixa = g;
        while (caixa.scrollHeight <= caixa.clientHeight + 4) caixa = caixa.parentElement;
        const rar = g.querySelector('.carta.heroi[data-id=rei]') || g.lastElementChild;
        caixa.scrollTop += rar.getBoundingClientRect().top - 500;
      });
      await j.page.waitForTimeout(1200);
    },
  },
  {
    id: '6-equip', fons: 'camp_farga', llum: '#ff7a3c', figura: '',
    ca: 'Forja el teu equip', es: 'Forja tu equipo', en: 'Forge your gear', ko: '장비를 벼려라',
    consulta: 'herois=tots&heroi=rei&equip=6,14&peces=14&granats=480&safirs=1250',
    fes: async (j) => {
      await j.page.click('.pestanya[data-va=equip]');
      await j.page.waitForTimeout(1500);
    },
  },
  {
    id: '7-mapes', fons: 'camp_vila', llum: '#7ab6ff', figura: '',
    ca: 'Sis mapes i un Abisme de 440 nivells', es: 'Seis mapas y un Abismo de 440 niveles', en: 'Six maps and a 440-level Abyss', ko: '여섯 개의 맵과 440레벨의 심연',
    consulta: 'herois=tots&heroi=dalla&granats=480&safirs=1250&mapes=cementiri:4,panta:3,farga:2,vila:1&abisme=cementiri:12&cobrats=cementiri:4,panta:3,farga:2,vila:1',
    fes: async (j) => {
      await j.page.click('.boto.baixa');
      await j.page.waitForSelector('.finestra.tria');
      await j.page.waitForTimeout(1200);
    },
  },
  {
    id: '8-arena', fons: 'camp_arena', llum: '#ff5a4a', figura: 'art/arlequi', net: true, zoom: 1.32, mira: { x: 0.5, y: 0.47 },
    ca: 'Quant aguantes a l’Arena?', es: '¿Cuánto aguantas en la Arena?', en: 'How long can you last in the Arena?', ko: '아레나에서 얼마나 버틸 수 있을까?',
    consulta: 'mode=eixam&nit=arena&herois=tots&fet=no&arena=300,arlequi,1&hp=40',
    fes: combat(300),
  },
];
