// Karten für die Prüfung auf dem Server. Jede wird erst geladen, wenn der erste Lauf auf ihr ankommt
export const LADEN = {
  bergstadt: () => import('../public/karten/bergstadt.js'),
  stau: () => import('../public/karten/stau.js'),
  geschrumpft: () => import('../public/karten/geschrumpft.js'),
  weihnacht: () => import('../public/karten/weihnacht.js'),
};
