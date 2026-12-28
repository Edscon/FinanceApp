// anuncis.js — Els anuncis amb premi. De moment estan apagats: qui en demana un té el premi de seguida i no se'n veu cap.
// Quan el joc surti a la venda, `ACTIUS` serà cert i `mira` cridarà l'anunci de l'aplicació d'Android.
export const ACTIUS = false;

// motiu: per a què és ('tornar', 'doble'…). Compleix amb cert si s'ha vist sencer, i llavors es dona el premi
export function mira(motiu) {
  const app = window.RebotApp;
  if (!ACTIUS || !app || !app.anunci) return Promise.resolve(true);
  return new Promise((fet) => {
    window.rebotAnunci = (vist) => {
      window.rebotAnunci = null;
      fet(!!vist);
    };
    app.anunci(motiu);
  });
}

// La marca dels botons que porten a un anunci: un cercle negre amb el triangle blanc, que surt per la banda esquerra. Amb els anuncis apagats, res
export function marca(boto) {
  if (!ACTIUS) return;
  const m = document.createElement('span');
  m.className = 'marca-anunci';
  m.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17.5"/><path d="M15 11.5 29 20 15 28.5Z"/></svg>';
  boto.classList.add('amb-anunci');
  boto.append(m);
}
