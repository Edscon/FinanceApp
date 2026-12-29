// eixam-camp.js — el camp de la nit a L'Eixam: quines coses hi ha i on. No sap res de la pantalla ni de la partida: tot surt
// de la llavor i del lloc, i el mateix lloc de la mateixa nit sempre és igual.
//
// El camp és una graella de solars. Uns quants solars junts fan un barri (al Cementiri: tombes, bosc, ruïnes, batalla o camí),
// amb una cosa gran en un d'ells i escenes petites, compostes a mà, als altres. També hi ha solars buits, per poder córrer.
// Cada nit té el seu lloc, amb cinc barris (vegeu LLOCS): al Pantà, canyar, embarcador, bolets, ídols i arbres negats;
// a la Farga, obrador, carbonera, ferralla, fosa i martinet; a la Vila Buida, plaça, carrer, hort, safareig i mercat; a la Geoda, cambra gran, mina,
// bassa, sala dels miralls i taller dels menairons.

export const SOLAR = 150;

// Les coses que no es poden trepitjar. El peu és una barra de caps rodons: a, mitja llargada; r, gruix; dx i dy, on té el centre.
// alt: fins on puja el dibuix (amagaria qui passa pel darrere). ferm: no es trenca quan hi envesteixen. fusta: en trencar-se fa estelles.
// llums: [x, y, radi, color, força], la claror que fa. flames: [x, y, mida], espelmes que cremen.
export const COSES = {
  mas_pilar: { a: 3, r: 7, dy: -2, alt: 38, ferm: true },
  mas_mur: { a: 19, r: 5.5, dy: -2, alt: 48, ferm: true },
  mas_reixa: { a: 13, r: 5, dy: -1, alt: 22 },
  mas_gabia: { a: 2, r: 8.5, dy: -2, alt: 28, ferm: true },
  mas_ossos: { a: 6, r: 4.5, dy: -1, alt: 14 },
  mas_runes: { a: 9, r: 6.5, dy: -2, alt: 24, ferm: true },
  mas_cep: { a: 10, r: 4.5, dy: -1, alt: 28, fusta: true },
  mas_braser: { a: 1, r: 6, dy: -1, alt: 18, ferm: true },
  nit_tomba1: { a: 5.5, r: 5, dy: -1, alt: 24, llums: [[-3, -2, 34, '#ffb35a', 0.5]], flames: [[-3.9, 0.3, 1], [-1.7, 1.7, 0.8]] },
  nit_tomba2: { a: 10, r: 5, dy: -1, alt: 20 },
  nit_creu1: { a: 3, r: 5, dx: 1.5, dy: -2, alt: 32 },
  nit_creu2: { a: 3, r: 5, dy: -1, alt: 28, fusta: true },
  nit_angel: { a: 4.5, r: 6.5, dy: -2, alt: 48, ferm: true },
  nit_arbre1: { a: 2, r: 7, dy: -2, alt: 82, ferm: true, fusta: true },
  nit_arbre2: { a: 2, r: 6.5, dy: -2, alt: 30, ferm: true, fusta: true, llums: [[1, -13, 30, '#ff8a3a', 0.45]] },
  nit_tanca1: { a: 18, r: 3.2, dx: -1, dy: -1, alt: 24 },
  nit_tanca2: { a: 8, r: 3.2, dx: -11, dy: -1, alt: 22 },
  nit_tanca3: { a: 17, r: 3.2, dy: -1, alt: 16, fusta: true },
  nit_sarcofag: { a: 12, r: 6.5, dy: -2, alt: 20, ferm: true, llums: [[-9, -9, 30, '#7fd8ff', 0.4]] },
  nit_espelmes: { a: 2.5, r: 4.5, dy: -1, alt: 10, llums: [[0, -4, 52, '#ffb35a', 0.75]], flames: [[0, -9.6, 1.2], [-8, -2.6, 0.9], [-6, -3.6, 0.8], [6.3, -4, 0.8], [8.2, -3.2, 0.9], [4.6, 0, 0.9], [-4.3, 1.1, 0.9]] },
  nit_senyal: { a: 0, r: 3.6, dy: -1, alt: 32, fusta: true },
  nit_llances: { a: 4.5, r: 4, dx: -1.5, dy: -1, alt: 32, fusta: true },
  nit_pante: { a: 19, r: 11.5, dx: 2, dy: 3, alt: 80, ferm: true },
  nit_arc: { a: 22, r: 5, dx: -1, alt: 70, ferm: true, llums: [[-12, 10, 26, '#7fc46a', 0.3], [2, 12, 24, '#e0a34a', 0.28], [12, 9, 22, '#c8494a', 0.3]] },
  nit_pou: { a: 3, r: 10, alt: 44, ferm: true, llums: [[0, -9, 36, '#6fb7d8', 0.4]] },
  nit_carro: { a: 17, r: 6.5, dx: 4, dy: 1, alt: 30, ferm: true, fusta: true },
  nit_gabia: { a: 1, r: 5.5, dx: -7.5, dy: -1, alt: 58, ferm: true, fusta: true },
  roca: { a: 4, r: 5, dy: -2, alt: 11, ferm: true },
  roca_panta: { a: 4, r: 5, dy: -2, alt: 10, ferm: true, llums: [[2, -5, 24, '#d8e07a', 0.3]] },
  roca_vetlla: { a: 0, r: 5.5, dy: -1, alt: 16, fusta: true },
  runa: { a: 7, r: 4, dx: -2, dy: -2, alt: 10 },
  columna: { a: 2, r: 5.5, dy: -2, alt: 22, ferm: true },
  bota: { a: 0, r: 5, dy: -1, alt: 17, fusta: true },
  // El Pantà
  panta_canyes: { a: 5, r: 4.5, dy: -2, alt: 33, fusta: true },
  panta_nansa: { a: 10, r: 4, dx: -3, dy: -3, alt: 22, fusta: true },
  panta_pal: { a: 2, r: 4.5, dx: -2, dy: -2, alt: 30, ferm: true, fusta: true, llums: [[8.5, -17, 34, '#ffb35a', 0.6], [-3, -7, 16, '#b7f26a', 0.3]] },
  panta_bolets: { a: 8, r: 4.5, dx: 1, dy: -2, alt: 20, fusta: true, llums: [[-5, -14, 32, '#b7f26a', 0.45]] },
  panta_bol: { a: 3.5, r: 5, dy: -2, alt: 17, ferm: true, llums: [[0, -13, 40, '#b7f26a', 0.6]] },
  panta_soca: { a: 7, r: 5, dx: 2, dy: -2, alt: 14, ferm: true, fusta: true },
  panta_totem: { a: 1, r: 5, dy: -2, alt: 40, ferm: true, fusta: true, llums: [[1, -29, 22, '#b7f26a', 0.4]] },
  panta_passera: { a: 19, r: 4.5, dx: -1, dy: -3, alt: 20, fusta: true },
  panta_tronc: { a: 20, r: 5, dx: -3, dy: -3, alt: 13, ferm: true, fusta: true, llums: [[-3, -4, 30, '#b7f26a', 0.4], [21, -11, 16, '#b7f26a', 0.3]] },
  panta_xarxes: { a: 20, r: 3.5, dy: -2, alt: 27, fusta: true },
  panta_barca: { a: 19, r: 6, dx: 1, dy: -4, alt: 16, ferm: true, fusta: true, llums: [[26, -10, 36, '#ffb35a', 0.6]] },
  panta_cabana: { a: 12, r: 5, dx: -2, dy: -2, alt: 48, ferm: true, fusta: true, llums: [[6, -27, 40, '#ffc96a', 0.6]] },
  panta_idol: { a: 15, r: 8, dx: 1, dy: -2, alt: 42, ferm: true, llums: [[-6, -35, 26, '#ff9a3a', 0.5], [0, 2, 42, '#ffb35a', 0.55]], flames: [[-9.8, 0, 1], [-14.1, 3.6, 0.8], [-6.9, 3.6, 0.7], [17.3, -3.4, 1], [15.1, -0.1, 0.8], [0.3, -39.2, 0.9]] },
  panta_bolet_gros: { a: 5, r: 7, dy: -2, alt: 62, ferm: true, llums: [[2, -38, 60, '#b7f26a', 0.6], [0, -4, 34, '#b7f26a', 0.4]] },
  panta_arbre: { a: 9, r: 7, dx: 1, dy: -3, alt: 88, ferm: true, fusta: true, llums: [[-21, -52, 30, '#e6f08a', 0.5], [22, -49, 28, '#e6f08a', 0.45], [12, -34, 30, '#e6f08a', 0.5], [-13, -27, 28, '#e6f08a', 0.45], [20, -3, 18, '#e6f08a', 0.35]] },
  // La Farga
  farga_forn: { a: 15, r: 9.5, dx: -5, dy: 1, alt: 50, ferm: true, llums: [[3, 0, 48, '#ff8a3a', 0.6], [-5, -45, 18, '#ff8a3a', 0.3]], flames: [[2.2, 0.4, 1.9]] },
  farga_martinet: { a: 24, r: 6, dy: 2, alt: 30, ferm: true, fusta: true, llums: [[-21, -7, 30, '#ff8a3a', 0.5]] },
  farga_carbonera: { a: 16, r: 8.5, dy: 1, alt: 20, ferm: true, llums: [[3, -17, 30, '#ff8a3a', 0.5], [0, -2, 38, '#ff8a3a', 0.3]], flames: [[3.6, -18.4, 0.8]] },
  farga_ferralla: { a: 16, r: 8, dy: 2, alt: 26, ferm: true },
  farga_gresol: { a: 15, r: 6.5, dx: 2, dy: 1, alt: 30, ferm: true, llums: [[-9, -13, 34, '#ff8a3a', 0.55], [-9, 0, 30, '#ff8a3a', 0.45], [15, 0, 22, '#ff8a3a', 0.3]], flames: [[-11.6, -0.6, 1.1], [-7.2, 0, 1.3]] },
  farga_vagoneta: { a: 14, r: 5, dx: 1, alt: 13, ferm: true, fusta: true },
  farga_teiera: { a: 0, r: 4, dy: -1, alt: 38, ferm: true, llums: [[1, -30, 62, '#ffa24a', 0.7]], flames: [[0.8, -31.6, 1.7]] },
  farga_enclusa: { a: 2, r: 5.5, dy: -1, alt: 20, ferm: true, llums: [[2, -15, 30, '#ff8a3a', 0.5]] },
  farga_abeurador: { a: 12, r: 4.5, dy: -2, alt: 10, ferm: true, llums: [[0, -6, 22, '#7fd8ff', 0.22]] },
  farga_eines: { a: 11, r: 3.5, dy: -1, alt: 30, fusta: true },
  farga_mola: { a: 4, r: 5, dy: -1, alt: 17, fusta: true },
  farga_llenya: { a: 13, r: 5, dx: 1, dy: -1, alt: 14, fusta: true },
  farga_sacs: { a: 11, r: 4.5, dx: 1, dy: -2, alt: 13, fusta: true },
  farga_lingots: { a: 10, r: 4, dy: -1, alt: 7, ferm: true, llums: [[4, -4, 26, '#ff8a3a', 0.45]] },
  farga_espases: { a: 1, r: 5.5, dx: -2, dy: -1, alt: 28, fusta: true },
  // La Vila Buida
  vila_entaulat: { a: 24, r: 8, dy: 1, alt: 44, ferm: true, fusta: true, llums: [[-22, -30, 34, '#ffb35a', 0.55], [22, -30, 34, '#ffb35a', 0.55], [0, -10, 40, '#ffb35a', 0.35]] },
  vila_font: { a: 7, r: 9, alt: 40, ferm: true, llums: [[0, -8, 30, '#7fd8ff', 0.3]] },
  vila_taula: { a: 21, r: 4.5, dy: -1, alt: 18, fusta: true, llums: [[-9, -14, 34, '#ffb35a', 0.55], [11, -13, 34, '#ffb35a', 0.55]], flames: [[-9, -17.5, 0.9], [11, -17, 0.9]] },
  vila_banc: { a: 9, r: 3.5, dy: -1, alt: 10, fusta: true },
  vila_pal: { a: 0, r: 4, dy: -1, alt: 57, ferm: true, fusta: true, llums: [[-9, -34, 44, '#ffb35a', 0.6], [9, -37, 44, '#ff8a5a', 0.5]] },
  vila_casa: { a: 26, r: 8, dy: 1, alt: 80, ferm: true, llums: [[10, -34, 46, '#ffc96a', 0.6]] },
  vila_porta: { a: 8, r: 3.5, dy: -1, alt: 38, fusta: true },
  vila_carbassa: { a: 8, r: 7, dy: -1, alt: 19, ferm: true },
  vila_canyes: { a: 3, r: 4.5, dy: -1, alt: 40, fusta: true },
  vila_ninot: { a: 1, r: 4, dy: -1, alt: 40, fusta: true },
  vila_safareig: { a: 20, r: 8, alt: 22, ferm: true, llums: [[0, -8, 40, '#7fd8ff', 0.32]] },
  vila_roba: { a: 21, r: 3.2, dy: -1, alt: 35, fusta: true },
  vila_cubell: { a: 6, r: 4, dy: -1, alt: 14, fusta: true },
  vila_parada: { a: 18, r: 7, dy: 1, alt: 46, ferm: true, fusta: true, llums: [[-12, -26, 38, '#ffb35a', 0.55]] },
  vila_caixes: { a: 9, r: 5, dy: -1, alt: 18, fusta: true },
  vila_gerres: { a: 7, r: 4.5, dy: -1, alt: 18 },
  vila_carreto: { a: 13, r: 5.5, dx: 1, dy: -1, alt: 19, ferm: true, fusta: true },
  // La Geoda
  geoda_gran: { a: 19, r: 8.5, dy: 1, alt: 48, ferm: true, llums: [[0, -16, 62, '#b48cff', 0.6], [0, 0, 40, '#b48cff', 0.35]] },
  geoda_fulles: { a: 9, r: 7, dy: -1, alt: 58, ferm: true, llums: [[0, -14, 40, '#cdbcff', 0.4]] },
  geoda_ram: { a: 5, r: 5, dy: -1, alt: 23 }, // quars fumat: no fa llum, que els que en fan es poden trencar
  geoda_estintol: { a: 17, r: 4, dy: -1, alt: 57, ferm: true, fusta: true, llums: [[2, -27, 48, '#ffb35a', 0.6], [15, -4, 22, '#b48cff', 0.35]] },
  geoda_cabria: { a: 14, r: 8, dy: -1, alt: 34, ferm: true, fusta: true, llums: [[4, -12, 26, '#b48cff', 0.4]] },
  geoda_caixes: { a: 9, r: 5.5, dy: -1, alt: 22, fusta: true, llums: [[-1, -13, 24, '#b48cff', 0.4]] },
  geoda_bassa: { a: 15, r: 13, dy: -1, alt: 16, ferm: true, llums: [[0, -2, 58, '#5fe6e0', 0.55]] },
  geoda_estalagmites: { a: 7, r: 5.5, dy: -1, alt: 44, ferm: true, llums: [[-4, -6, 22, '#b48cff', 0.3]] },
  geoda_columna: { a: 5, r: 8, dy: -1, alt: 78, ferm: true, llums: [[0, -44, 34, '#c49cff', 0.5], [-9, -6, 26, '#b48cff', 0.35]] },
  geoda_mirall: { a: 10, r: 4, dy: -1, alt: 53, fusta: true, llums: [[0, -25, 26, '#a9b4ff', 0.35], [13, -5, 20, '#b48cff', 0.35]] },
  geoda_tocador: { a: 15, r: 6, dy: -1, alt: 46, ferm: true, fusta: true, llums: [[10, -24, 40, '#ffb35a', 0.55], [-13, -22, 30, '#ffb35a', 0.45]] },
  geoda_canelobre: { a: 0, r: 4, dy: -1, alt: 45, fusta: true, llums: [[0, -38, 58, '#ffb35a', 0.7]] },
  geoda_canut: { a: 14, r: 5.5, dy: -1, alt: 28, ferm: true, fusta: true, llums: [[-8, -4, 20, '#b48cff', 0.3]] },
  geoda_bastida: { a: 13, r: 7, dy: -1, alt: 58, ferm: true, fusta: true, llums: [[0, -24, 46, '#b48cff', 0.45], [-11, -34, 24, '#ffb35a', 0.45]] },
  geoda_munt: { a: 8, r: 6, dy: -1, alt: 24, ferm: true, llums: [[-6, -12, 28, '#ffb35a', 0.5]] },
  roca_brasa: { a: 4, r: 5, dy: -2, alt: 11, ferm: true, llums: [[1, -5, 24, '#ff8a3a', 0.35]] },
  carbo: { a: 2, r: 5.5, dy: -1, alt: 14, fusta: true, llums: [[0, -3, 18, '#ff8a3a', 0.3]] },
  armadura: { a: 0, r: 4.5, dy: -1, alt: 30, ferm: true, llums: [[0, -13, 20, '#ff9a3a', 0.35]] },
};

// Els barris. gran: les escenes amb la cosa gran. petites: les altres. terra: el que hi ha escampat pel terra, que es trepitja.
// to: el color que hi agafa la nit. Cada escena és una llista de [cosa, x, y, girada?], amb el (0, 0) al mig del solar.
const CEMENTIRI = {
  cementiri: {
    to: '#7a74a4',
    terra: ['terra_ossos', 'terra_plomes', 'terra_ossos', 'terra_petjades'],
    gran: [[['nit_pante', 0, -14], ['nit_espelmes', -44, 26], ['nit_creu1', 47, 32]]],
    petites: [
      [['nit_tomba1', -40, -22], ['nit_creu1', 2, -26], ['nit_tomba1', 42, -20, 1], ['nit_tomba2', -20, 26], ['nit_tomba1', 30, 28]],
      [['nit_tanca1', -22, -40], ['nit_tanca1', 19, -40], ['nit_tomba1', -26, -6], ['nit_creu1', 18, -4, 1], ['nit_espelmes', -4, 30]],
      [['nit_angel', 4, -12], ['nit_tomba2', -40, 24], ['nit_tomba1', 42, 26]],
      [['nit_tomba2', -14, 4], ['nit_creu1', 38, -28, 1]],
      [['nit_tanca2', -6, -26], ['nit_tomba1', -32, 14], ['nit_tomba1', 6, 18, 1]],
      [['nit_tomba1', -42, 0], ['nit_tomba1', 0, 4, 1], ['nit_tomba1', 42, 0]],
    ],
  },
  bosc: {
    to: '#66897f',
    terra: ['terra_fulles', 'terra_tardor', 'terra_cercle', 'terra_fulles', 'terra_petjades'],
    gran: [[['nit_arbre1', 22, -12, 1], ['nit_gabia', -34, 4], ['roca_vetlla', 22, 40]]],
    petites: [
      [['nit_arbre1', -18, -8], ['roca_panta', 34, 26]],
      [['nit_arbre2', 2, -4], ['roca_panta', -42, -28], ['roca_vetlla', 42, 26]],
      [['nit_arbre1', 26, -18, 1], ['nit_arbre2', -32, 22]],
      [['roca_panta', -8, 8], ['roca', 10, 4, 1]],
      [['nit_arbre1', -32, -30], ['nit_arbre1', 34, 20, 1]],
      [['nit_arbre2', -26, -14, 1], ['roca', 30, 18]],
    ],
  },
  ruines: {
    to: '#8b8076',
    terra: ['terra_ossos', 'terra_cera', 'terra_fulles', 'terra_petjades'],
    gran: [[['nit_arc', 0, -20], ['columna', -46, 18], ['nit_sarcofag', 30, 34]]],
    petites: [
      [['columna', -42, -24], ['columna', 0, -28], ['columna', 42, -24], ['runa', 26, 28]],
      [['nit_sarcofag', -8, -4], ['nit_espelmes', 40, 26]],
      [['runa', -30, 16], ['columna', 26, -20]],
      [['nit_angel', -30, -12, 1], ['runa', 28, 22, 1]],
      [['columna', -16, 6], ['roca', 13, 15]],
    ],
  },
  batalla: {
    to: '#8f6d72',
    terra: ['terra_ferros', 'terra_petjades', 'terra_ossos', 'terra_ferros', 'terra_cendra', 'terra_plomes'],
    gran: [[['nit_carro', 2, -14], ['nit_llances', -44, 30], ['nit_creu2', 44, 28]]],
    petites: [
      [['nit_llances', -28, -14], ['nit_creu2', 28, 14]],
      [['nit_creu2', -42, -20], ['nit_creu2', 0, -24], ['nit_creu2', 42, -20], ['nit_llances', 10, 28]],
      [['nit_arbre2', -28, 4], ['nit_llances', 34, -14, 1]],
      [['nit_tanca3', -4, -16], ['nit_llances', -36, 26]],
      [['nit_creu2', 6, 0]],
    ],
  },
  cami: {
    to: '#767c9e',
    terra: ['terra_petjades', 'terra_carro', 'terra_palla', 'terra_rotllo', 'terra_tardor', 'terra_petjades'],
    gran: [[['nit_pou', 0, -14], ['nit_senyal', -44, 22], ['nit_tanca3', 34, 40]]],
    petites: [
      [['nit_tanca3', -28, -30], ['nit_tanca3', 28, -30, 1], ['roca_vetlla', 32, 12]],
      [['nit_senyal', 0, -4], ['bota', 40, 24]],
      [['nit_tanca3', -18, 18, 1], ['nit_arbre2', 34, -22]],
      [['bota', -8, -2], ['bota', 0, 3], ['nit_tanca3', 36, -30]],
      [['nit_carro', -4, 4, 1]],
    ],
  },
};
// El Pantà: aigua quieta, canyes i llums que no són de ningú
const PANTA = {
  canyar: {
    to: '#6f9a86',
    terra: ['terra_canyes', 'terra_nenufars', 'terra_closques', 'terra_canyes', 'terra_petjades'],
    gran: [[['panta_barca', 0, -10], ['panta_canyes', -52, 28], ['panta_nansa', 46, 36]]],
    petites: [
      [['panta_canyes', -38, -20], ['panta_canyes', 4, -28, 1], ['panta_canyes', 40, -14], ['panta_nansa', -6, 28]],
      [['panta_nansa', -24, -6], ['panta_canyes', 30, 18, 1]],
      [['panta_canyes', -40, 4], ['panta_canyes', -8, -10, 1], ['roca_panta', 34, 22]],
      [['panta_pal', 0, -6], ['panta_canyes', -40, 26], ['panta_canyes', 42, -26, 1]],
      [['panta_canyes', -20, 20], ['panta_canyes', 24, -18, 1]],
    ],
  },
  embarcador: {
    to: '#93906e',
    terra: ['terra_raspa', 'terra_petjades', 'terra_canyes', 'terra_rotllo', 'terra_raspa'],
    gran: [[['panta_cabana', 0, -16], ['panta_pal', -46, 28], ['panta_soca', 40, 34]]],
    petites: [
      [['panta_passera', 0, -10], ['panta_pal', 44, 26]],
      [['panta_xarxes', -4, -14], ['panta_soca', 30, 28, 1]],
      [['panta_pal', -30, -16], ['panta_nansa', 28, 14]],
      [['panta_passera', -6, 8, 1], ['panta_canyes', 44, -26]],
      [['panta_soca', -6, 0], ['bota', 34, 20]],
    ],
  },
  bolets: {
    to: '#7fa06a',
    terra: ['terra_rotllana', 'terra_fulles', 'terra_closques', 'terra_rotllana', 'terra_fulles'],
    gran: [[['panta_bolet_gros', 0, -12], ['panta_bolets', -46, 28], ['panta_tronc', 34, 42]]],
    petites: [
      [['panta_bolets', -30, -16], ['panta_bolets', 26, 18, 1], ['roca_panta', 40, -28]],
      [['panta_tronc', 0, -4], ['panta_bolets', -40, 28]],
      [['roca_panta', -32, -20], ['panta_bolets', 4, 2], ['roca_panta', 38, 24, 1]],
      [['panta_tronc', -8, 12, 1], ['panta_bolets', 40, -24]],
      [['panta_bolets', -8, -4], ['panta_canyes', 34, 20]],
    ],
  },
  idols: {
    to: '#8a8290',
    terra: ['terra_ossos', 'terra_cera', 'terra_closques', 'terra_petjades', 'terra_nenufars'],
    gran: [[['panta_idol', 0, -12], ['panta_totem', -50, 24], ['panta_bol', 48, 30]]],
    petites: [
      [['panta_totem', -34, -18], ['panta_totem', 34, -18, 1], ['panta_bol', 0, 16]],
      [['panta_bol', -6, -2], ['roca_panta', 36, 22], ['roca', -38, 24]],
      [['panta_totem', 0, -8], ['roca', -34, 20], ['roca', 36, 16, 1]],
      [['roca', -30, -20], ['panta_totem', 28, 8, 1]],
      [['panta_bol', -28, 10], ['panta_canyes', 30, -16]],
    ],
  },
  negats: {
    to: '#5f8a94',
    terra: ['terra_nenufars', 'terra_fulles', 'terra_plomes', 'terra_nenufars', 'terra_ossos'],
    gran: [[['panta_arbre', 0, -8], ['panta_xarxes', -8, 46], ['roca_panta', 52, 6]]],
    petites: [
      [['panta_arbre', -20, -6], ['roca_panta', 40, 26]],
      [['panta_xarxes', 0, -10], ['panta_canyes', -44, 26], ['panta_canyes', 46, 22, 1]],
      [['panta_arbre', 24, -12, 1], ['panta_soca', -34, 26]],
      [['panta_tronc', -4, 0], ['panta_canyes', 40, -26]],
      [['panta_canyes', -30, -10], ['roca_panta', 6, 12], ['panta_canyes', 36, 6, 1]],
    ],
  },
};
// La Farga: focs que no s'apaguen i la feina a mitges
const FARGA = {
  obrador: {
    to: '#a8785a',
    terra: ['terra_claus', 'terra_cendra', 'terra_oli', 'terra_petjades', 'terra_carbo'],
    gran: [[['farga_forn', 4, -14], ['farga_enclusa', -42, 34], ['farga_abeurador', 40, 38]]],
    petites: [
      [['farga_enclusa', -6, -8], ['farga_eines', 36, -26], ['farga_abeurador', -30, 28]],
      [['farga_eines', -4, -18], ['farga_enclusa', 34, 20, 1]],
      [['farga_abeurador', 0, -6], ['farga_sacs', -40, 26], ['farga_teiera', 44, -24]],
      [['farga_enclusa', -30, -12], ['farga_enclusa', 28, 14, 1]],
      [['farga_teiera', 0, -8], ['farga_eines', -38, 22], ['bota', 40, 20]],
    ],
  },
  carbonera: {
    to: '#8a7a70',
    terra: ['terra_carbo', 'terra_encenalls', 'terra_cendra', 'terra_carbo', 'terra_petjades'],
    gran: [[['farga_carbonera', 0, -12], ['farga_llenya', -46, 34], ['farga_sacs', 44, 36]]],
    petites: [
      [['farga_llenya', -4, -14], ['farga_sacs', 36, 24]],
      [['farga_sacs', -34, -16], ['carbo', 6, 2], ['farga_sacs', 38, 20, 1]],
      [['farga_llenya', -28, 10], ['farga_llenya', 26, -18, 1]],
      [['carbo', -30, -14], ['farga_llenya', 14, 16], ['carbo', 46, -22]],
      [['farga_teiera', -2, -6], ['farga_sacs', -40, 24], ['carbo', 38, 18]],
    ],
  },
  ferralla: {
    to: '#7d8490',
    terra: ['terra_ferros', 'terra_claus', 'terra_oli', 'terra_ferros', 'terra_petjades'],
    gran: [[['farga_ferralla', 0, -12], ['farga_espases', -48, 30], ['armadura', 46, 32]]],
    petites: [
      [['farga_espases', -30, -14], ['armadura', 4, -22], ['farga_espases', 36, 12, 1]],
      [['farga_mola', -4, -6], ['farga_espases', 38, 24]],
      [['armadura', -36, -18], ['armadura', 0, -22], ['armadura', 36, -18], ['farga_mola', -8, 26]],
      [['farga_espases', -10, -6], ['farga_vagoneta', 30, 26]],
      [['farga_mola', 28, -14, 1], ['armadura', -30, 18]],
    ],
  },
  fosa: {
    to: '#b0704a',
    terra: ['terra_cendra', 'terra_claus', 'terra_carbo', 'terra_cendra', 'terra_oli'],
    gran: [[['farga_gresol', 0, -12], ['farga_lingots', -46, 32], ['roca_brasa', 48, 28]]],
    petites: [
      [['farga_lingots', -8, -10], ['roca_brasa', 36, 22]],
      [['roca_brasa', -32, -18], ['farga_lingots', 6, 8, 1], ['roca_brasa', 40, -24, 1]],
      [['farga_teiera', 0, -10], ['farga_lingots', -38, 22], ['farga_sacs', 38, 24]],
      [['farga_lingots', -30, -10], ['farga_teiera', 8, -22], ['roca_brasa', 36, 18]],
      [['roca_brasa', -8, 3], ['roca_brasa', 9, 0, 1]],
    ],
  },
  martinet: {
    to: '#96805e',
    terra: ['terra_carro', 'terra_claus', 'terra_petjades', 'terra_carbo', 'terra_ferros'],
    gran: [[['farga_martinet', 0, -10], ['farga_vagoneta', -44, 40], ['farga_teiera', 52, 28]]],
    petites: [
      [['farga_vagoneta', 0, -8], ['farga_teiera', 42, 24]],
      [['farga_vagoneta', -24, -16], ['farga_vagoneta', 26, 12, 1]],
      [['farga_eines', -6, -14], ['farga_lingots', 34, 22]],
      [['farga_teiera', -34, -18], ['farga_enclusa', 6, 4], ['farga_teiera', 42, -18]],
      [['farga_llenya', -6, 2], ['farga_vagoneta', 40, -32]],
    ],
  },
};
// La Vila Buida: les taules parades, els fanalets encesos i ningú enlloc
const VILA = {
  placa: {
    to: '#9a8478',
    terra: ['terra_confeti', 'terra_llambordes', 'terra_penons', 'terra_palla', 'terra_petjades'],
    gran: [[['vila_entaulat', 0, -16], ['vila_pal', -50, 18], ['vila_pal', 50, 22, 1], ['vila_banc', -16, 44]]],
    petites: [
      [['vila_taula', 0, -10], ['vila_banc', -34, 20], ['vila_banc', 32, 24, 1]],
      [['vila_font', -4, -10], ['vila_banc', 42, 26]],
      [['vila_pal', -30, -14], ['vila_taula', 14, 18]],
      [['vila_pal', 0, -8, 1], ['vila_banc', -38, 22], ['vila_banc', 38, 14, 1]],
      [['vila_taula', -14, 12, 1], ['vila_pal', 42, -20]],
    ],
  },
  carrer: {
    to: '#8a7a80',
    terra: ['terra_llambordes', 'terra_confeti', 'terra_carro', 'terra_toll', 'terra_petjades'],
    gran: [[['vila_casa', 0, -18], ['vila_banc', -42, 34], ['vila_gerres', 40, 36]]],
    petites: [
      [['vila_porta', -8, -14], ['vila_gerres', 32, 18]],
      [['vila_porta', 24, -10, 1], ['vila_carreto', -28, 20]],
      [['vila_pal', -4, -10], ['vila_gerres', -40, 24], ['vila_cubell', 40, 20]],
      [['vila_casa', 10, -14, 1], ['vila_banc', -42, 30]],
      [['vila_gerres', -30, -16, 1], ['vila_gerres', 8, 14], ['vila_banc', 42, -14, 1]],
    ],
  },
  hort: {
    to: '#8c8a5c',
    terra: ['terra_palla', 'terra_solcs', 'terra_petjades', 'terra_carro', 'terra_palla'],
    gran: [[['vila_carbassa', -8, -10], ['vila_ninot', 36, -20], ['vila_canyes', -46, 26], ['vila_canyes', 44, 32, 1]]],
    petites: [
      [['vila_canyes', -32, -14], ['vila_canyes', 2, -18, 1], ['vila_canyes', 36, -12]],
      [['vila_ninot', 0, -10], ['vila_carbassa', -34, 22]],
      [['vila_carbassa', 22, -12, 1], ['vila_canyes', -26, 12]],
      [['vila_ninot', -30, -10, 1], ['vila_canyes', 16, 14], ['vila_caixes', 46, -12]],
      [['vila_carreto', -10, -8], ['vila_carbassa', 38, 22]],
    ],
  },
  safareig: {
    to: '#7c868c',
    terra: ['terra_toll', 'terra_llambordes', 'terra_petjades', 'terra_toll', 'terra_palla'],
    gran: [[['vila_safareig', 0, -8], ['vila_cubell', -42, 28], ['vila_roba', 38, 44]]],
    petites: [
      [['vila_roba', 0, -10], ['vila_cubell', 34, 20]],
      [['vila_roba', -16, -18], ['vila_roba', 18, 16, 1]],
      [['vila_cubell', -30, -12], ['vila_font', 12, 6]],
      [['vila_cubell', 0, -12, 1], ['vila_gerres', -34, 18], ['vila_cubell', 38, 22]],
      [['vila_roba', 10, 2, 1], ['vila_canyes', -44, -20]],
    ],
  },
  mercat: {
    to: '#a08a6a',
    terra: ['terra_palla', 'terra_confeti', 'terra_carro', 'terra_llambordes', 'terra_penons'],
    gran: [[['vila_parada', 0, -14], ['vila_caixes', -44, 28], ['vila_carreto', 44, 34, 1]]],
    petites: [
      [['vila_caixes', -10, -12], ['vila_gerres', 34, 18]],
      [['vila_carreto', 0, -8], ['vila_caixes', -40, 24], ['vila_pal', 46, -22]],
      [['vila_parada', -10, -10, 1], ['vila_cubell', 38, 26]],
      [['vila_gerres', -34, -14], ['vila_caixes', 4, 10, 1], ['vila_gerres', 42, -10, 1]],
      [['vila_taula', 0, -6, 1], ['vila_caixes', -42, 28]],
    ],
  },
};
// La Geoda: una mina que va anar a parar a dins d'una geoda. Tothom qui hi ha passat hi ha deixat alguna cosa, i els cristalls ho van cobrint tot
const GEODA = {
  cambra: {
    to: '#8a7ab4',
    terra: ['terra_esquerdills', 'terra_llesca', 'terra_esquerdills', 'terra_petjades', 'terra_vidres'],
    gran: [[['geoda_gran', 0, -14], ['geoda_fulles', 48, 26], ['geoda_ram', -44, 34]]],
    petites: [
      [['geoda_fulles', -4, -12], ['geoda_ram', 36, 22]],
      [['geoda_ram', -28, -14], ['geoda_ram', 14, 8, 1], ['geoda_ram', 44, -18]],
      [['geoda_columna', 0, -10], ['geoda_ram', -36, 24, 1]],
      [['geoda_fulles', 20, -14, 1], ['geoda_estalagmites', -30, 18]],
      [['geoda_ram', 0, -6], ['geoda_fulles', -42, 22, 1]],
    ],
  },
  mina: {
    to: '#94806e',
    terra: ['terra_via', 'terra_pic', 'terra_petjades', 'terra_esquerdills', 'terra_via'],
    gran: [[['geoda_estintol', 0, -18], ['geoda_cabria', -40, 30], ['geoda_caixes', 42, 26]]],
    petites: [
      [['geoda_estintol', -4, -12], ['geoda_caixes', 38, 22]],
      [['geoda_cabria', 0, -8], ['geoda_ram', 42, 24]],
      [['geoda_caixes', -30, -12, 1], ['geoda_caixes', 18, 12]],
      [['geoda_estintol', 14, -10, 1], ['geoda_munt', -38, 22]],
      [['geoda_caixes', -6, -14], ['geoda_estalagmites', 36, 16]],
    ],
  },
  bassa: {
    to: '#6f9aa4',
    terra: ['terra_llesca', 'terra_toll', 'terra_esquerdills', 'terra_petjades', 'terra_toll'],
    gran: [[['geoda_bassa', 0, -6], ['geoda_estalagmites', -46, 30], ['geoda_columna', 44, -26]]],
    petites: [
      [['geoda_estalagmites', -26, -14], ['geoda_estalagmites', 24, 10, 1]],
      [['geoda_columna', 6, -12], ['geoda_estalagmites', -36, 22]],
      [['geoda_bassa', 0, 0, 1]],
      [['geoda_ram', -30, -10], ['geoda_columna', 28, 6, 1]],
      [['geoda_estalagmites', 0, -12], ['geoda_ram', 40, 20, 1]],
    ],
  },
  miralls: {
    to: '#8f7f9c',
    terra: ['terra_vidres', 'terra_petjades', 'terra_vidres', 'terra_esquerdills', 'terra_llesca'],
    gran: [[['geoda_tocador', 0, -16], ['geoda_mirall', -48, 16], ['geoda_mirall', 48, 20, 1], ['geoda_canelobre', 14, 46]]],
    petites: [
      [['geoda_mirall', -22, -12], ['geoda_mirall', 24, -6, 1]],
      [['geoda_canelobre', 0, -10], ['geoda_mirall', 38, 20]],
      [['geoda_tocador', -8, -10, 1], ['geoda_canelobre', 38, 18]],
      [['geoda_mirall', 0, -14, 1], ['geoda_ram', -38, 20]],
      [['geoda_canelobre', -30, -8], ['geoda_caixes', 20, 14, 1]],
    ],
  },
  taller: {
    to: '#a08a76',
    terra: ['terra_petjades', 'terra_encenalls', 'terra_esquerdills', 'terra_pic', 'terra_claus'],
    gran: [[['geoda_bastida', 0, -16], ['geoda_canut', -44, 32], ['geoda_munt', 42, 28]]],
    petites: [
      [['geoda_canut', 0, -8], ['geoda_munt', 40, 22]],
      [['geoda_munt', -30, -12], ['geoda_munt', 22, 10, 1]],
      [['geoda_bastida', 8, -12, 1], ['geoda_caixes', -36, 22]],
      [['geoda_canut', -16, -12, 1], ['geoda_ram', 34, 16]],
      [['geoda_munt', 6, -8], ['geoda_estintol', -34, 26, 1]],
    ],
  },
};
// La masmorra dels safirs: les cel·les, la sala dels turments, l'ossera, el cos de guàrdia i el que ja s'ha ensorrat
const MASMORRA = {
  celles: {
    to: '#5d6a82',
    terra: ['terra_ferros', 'terra_palla', 'terra_petjades', 'terra_ferros', 'terra_palla'],
    gran: [[['mas_mur', 0, -16], ['mas_ossos', 50, 30]]],
    petites: [
      [['mas_reixa', -4, -12], ['mas_ossos', 40, 26]],
      [['mas_gabia', 0, -10]],
      [['mas_mur', 6, -14, 1]],
      [['mas_pilar', -26, -10], ['mas_reixa', 34, 20, 1]],
      [['mas_ossos', -8, -4]],
    ],
  },
  turments: {
    to: '#7a5a5c',
    terra: ['terra_claus', 'terra_cendra', 'terra_ferros', 'terra_carbo', 'terra_claus'],
    gran: [[['mas_cep', 0, -12], ['mas_braser', -44, 26], ['mas_gabia', 46, 22]]],
    petites: [
      [['mas_braser', 4, -6]],
      [['mas_cep', -4, -10, 1], ['mas_ossos', 40, 24]],
      [['mas_gabia', -14, -10, 1], ['mas_braser', 34, 20]],
      [['mas_pilar', 0, -12]],
      [['mas_cep', 8, -8]],
    ],
  },
  ossera: {
    to: '#79725f',
    terra: ['terra_ossos', 'terra_ossos', 'terra_cendra', 'terra_ossos', 'terra_petjades'],
    gran: [[['nit_sarcofag', 0, -14], ['mas_ossos', -46, 24], ['mas_ossos', 44, 30, 1]]],
    petites: [
      [['mas_ossos', -18, -8], ['mas_ossos', 28, 16, 1]],
      [['nit_sarcofag', 2, -8, 1]],
      [['mas_ossos', 0, -6]],
      [['mas_pilar', -20, -12], ['mas_ossos', 24, 18]],
      [['mas_runes', 0, -6, 1], ['mas_ossos', -38, 20]],
    ],
  },
  guardia: {
    to: '#566078',
    terra: ['terra_claus', 'terra_petjades', 'terra_carbo', 'terra_claus', 'terra_cendra'],
    gran: [[['mas_braser', 0, -10], ['mas_pilar', -46, -16], ['mas_pilar', 46, -16, 1]]],
    petites: [
      [['mas_pilar', 0, -12]],
      [['mas_braser', -22, -8], ['mas_pilar', 30, 6, 1]],
      [['mas_reixa', 0, -10, 1]],
      [['mas_braser', 6, 0]],
      [['mas_pilar', -30, -14], ['mas_pilar', 30, 18, 1]],
    ],
  },
  ensorrada: {
    to: '#5a5f6c',
    terra: ['terra_cendra', 'terra_ferros', 'terra_cendra', 'terra_ossos', 'terra_petjades'],
    gran: [[['nit_pou', 0, -14], ['mas_runes', -46, 26], ['mas_mur', 40, 34, 1]]],
    petites: [
      [['mas_runes', 0, -8], ['mas_ossos', 40, 22, 1]],
      [['mas_mur', -4, -14]],
      [['mas_runes', -26, -10, 1], ['mas_runes', 26, 16]],
      [['mas_pilar', 10, -12, 1], ['mas_runes', -34, 18]],
      [['mas_reixa', 0, -6]],
    ],
  },
};
// Els llocs: un per nit, cadascun amb cinc barris. fons: la imatge del terra, que es repeteix. nit: el color de la fosca.
export const LLOCS = {
  cementiri: { fons: 'camp_nit', base: '#545864', nit: '#a2a5b0', barris: CEMENTIRI },
  panta: { fons: 'camp_panta', base: '#525b4e', nit: '#a0aba2', barris: PANTA },
  farga: { fons: 'camp_farga', base: '#655650', nit: '#aea19b', barris: FARGA },
  vila: { fons: 'camp_vila', base: '#5b5363', nit: '#a8a0b0', barris: VILA },
  geoda: { fons: 'camp_geoda', base: '#544f72', nit: '#a4a0b8', barris: GEODA },
  masmorra: { fons: 'camp_masmorra', base: '#444a58', nit: '#23252e', barris: MASMORRA }, // la dels safirs
  arena: { fons: 'camp_arena', base: '#6b5a48', nit: '#a89c8e', barris: {} }, // sorra neta, i la paret al voltant (eixam-arena-dibuix.js)
  far: { fons: 'camp_far', base: '#17324a', nit: '#3e4c84', barris: {} }, // dalt d'una torre: no hi ha barris (eixam-far-dibuix.js)
};
const NOMS = {};
for (const id in LLOCS) NOMS[id] = Object.keys(LLOCS[id].barris);
const BUITS = 0.66; // part dels solars que queden buits: el que s'ha de veure són l'heroi i els enemics
const [AMPLE, ALT] = [3, 4]; // solars que fa un barri

export const hash = (a, b, c) => {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export const solarDe = (v) => Math.floor(v / SOLAR + 0.5);

// El barri de la casella (a, b): de quina mena és i a quin solar té la cosa gran. Els veïns sempre són de menes diferents.
function casella(seed, a, b, lloc) {
  const gir = hash(seed, 3, 11) < 0.5 ? 1 : -1;
  const nom = NOMS[lloc][(((gir * a + 2 * b + Math.floor(hash(seed, 5, 13) * 5)) % 5) + 5) % 5];
  let i = Math.floor(hash(a, b, seed + 21) * 2);
  const j = Math.floor(hash(a, b, seed + 22) * 3) - 2;
  if (!a && !b) i = hash(seed, 7, 17) < 0.5 ? -1 : 1; // la nit comença al solar (0, 0), que ha de ser buit
  return { nom, i: a * AMPLE + i, j: b * ALT + j };
}
// De quin barri és un solar: del que té la cosa gran més a prop
export function barri(seed, i, j, lloc = 'cementiri') {
  const a0 = Math.floor((i + 1) / AMPLE);
  const b0 = Math.floor((j + 2) / ALT);
  let best = null;
  let bd = 1e9;
  for (let a = a0 - 1; a <= a0 + 1; a++) {
    for (let b = b0 - 1; b <= b0 + 1; b++) {
      const c = casella(seed, a, b, lloc);
      const d = (c.i - i) ** 2 + (c.j - j) ** 2;
      if (d < bd) {
        bd = d;
        best = c;
      }
    }
  }
  return best;
}

// Les coses d'un solar. id: per recordar quines s'han trencat.
export function solar(seed, i, j, lloc = 'cementiri') {
  if ((!i && !j) || !NOMS[lloc].length) return [];
  const b = barri(seed, i, j, lloc);
  const B = LLOCS[lloc].barris[b.nom];
  const gran = b.i === i && b.j === j;
  if (!gran && hash(i, j, seed + 31) < BUITS) return [];
  const L = gran ? B.gran : B.petites;
  const E = L[Math.floor(hash(i, j, seed + 32) * L.length)];
  const m = hash(i, j, seed + 33) < 0.5 ? -1 : 1;
  const x0 = i * SOLAR + (hash(i, j, seed + 34) - 0.5) * 16;
  const y0 = j * SOLAR + (hash(i, j, seed + 35) - 0.5) * 16;
  const coses = E.map(([nom, x, y, girada], n) => {
    const c = COSES[nom];
    const g = m * (girada ? -1 : 1);
    const px = x0 + x * m;
    const py = y0 + y;
    const cx = px + (c.dx || 0) * g;
    return { id: `c${i},${j},${n}`, nom, x: px, y: py, m: g < 0, a: c.a, r: c.r, cx, cy: py + (c.dy || 0), x0: cx - c.a - c.r, x1: cx + c.a + c.r };
  });
  // x0 i x1: per on es pot voltar. Les que es toquen (dues tanques de costat) es volten juntes.
  for (let k = 1; k < coses.length; k++) {
    for (const a of coses) {
      for (const b of coses) {
        if (a === b || Math.abs(a.cy - b.cy) > a.r + b.r + 9 || a.x0 > b.x1 + 11 || b.x0 > a.x1 + 11) continue;
        a.x0 = b.x0 = Math.min(a.x0, b.x0);
        a.x1 = b.x1 = Math.max(a.x1, b.x1);
      }
    }
  }
  return coses;
}

// Distància d'un punt a la vora d'una cosa (negativa si hi és a dins), i cap on cau la sortida més curta
const surt = { d: 0, x: 0, y: 0 };
export function vora(c, x, y) {
  const dx = x - c.cx;
  const px = dx - Math.max(-c.a, Math.min(c.a, dx));
  const py = y - c.cy;
  const q = Math.sqrt(px * px + py * py);
  surt.d = q - c.r;
  surt.x = q > 0.001 ? px / q : 0;
  surt.y = q > 0.001 ? py / q : 1;
  return surt;
}

// Si una cosa alta amagaria el que hi ha en un punt, perquè li queda just al darrere
export const amaga = (c, x, y, m = 12) => COSES[c.nom].alt > 26 && y < c.cy && y > c.y - COSES[c.nom].alt && Math.abs(x - c.x) < c.a + m;

// Quant d'espai lliure hi ha al voltant d'un punt, sense comptar el que ja és trencat
export function espai(seed, x, y, trencades, lloc = 'cementiri') {
  let d = 99;
  const i0 = solarDe(x);
  const j0 = solarDe(y);
  for (let i = i0 - 1; i <= i0 + 1; i++) {
    for (let j = j0 - 1; j <= j0 + 1; j++) for (const c of solar(seed, i, j, lloc)) if (!trencades.has(c.id)) d = Math.min(d, vora(c, x, y).d);
  }
  return d;
}
