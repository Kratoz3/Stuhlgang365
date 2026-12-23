// Spielernamen säubern. Die Liste lässt sich jederzeit ergänzen (klein, ohne Leerzeichen und Umlaute).
const TABU = ['hitler', 'himmler', 'goebbels', 'siegheil', 'heilh', 'nazi', 'ss88', '1488', 'hh88', 'neger', 'nigger', 'nigga', 'kanake', 'judensau', 'vergas', 'auschwitz', 'holocaust', 'terrorist',
  'fotze', 'hurensohn', 'schlampe', 'wichs', 'arschloch', 'ficken', 'ficker', 'fickdich', 'fickt', 'gefickt', 'schwuchtel', 'missgeburt', 'vergewalt', 'kinderf', 'paedo', 'titten', 'porno', 'sperma', 'fuck', 'bitch', 'whore', 'faggot', 'tranny'];
// Kurze Wörter, die auch in harmlosen Namen stecken (Thure, Mongolei): nur verboten, wenn sie allein stehen
const ALLEIN = ['hure', 'huren', 'nutte', 'nutten', 'fick', 'transe', 'spasti', 'spast', 'mongo', 'krueppel', 'pedo', 'penis', 'vagina', 'muschi', 'porn', 'isis', 'cunt', 'slut', 'retard', 'rapist'];
const KEIN_SPIELER = ['praktikant', 'intern', 'theintern', 'admin', 'moderator', 'bot', 'system'];
const LEET = {0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', '$': 's', '!': 'i'};
const flat = s => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export function cleanName(v) {
  const s = [...String(v ?? '').normalize('NFKC').replace(/[^\p{L}\p{N} ._\-!]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, 14).join('').trim();
  const a = flat(s).replace(/[^a-z0-9]/g, ''), b = [...flat(s)].map(c => LEET[c] ?? c).join('').replace(/[^a-z]/g, ''), once = b.replace(/(.)\1+/g, '$1');
  const words = flat(s).split(/[^a-z0-9]+/).map(w => [...w].map(c => LEET[c] ?? c).join('')); if ([...words, b].some(w => ALLEIN.includes(w))) return '';
  if (TABU.some(t => a.includes(t) || b.includes(t) || once.includes(t.replace(/(.)\1+/g, '$1')) && t.length > 4) || KEIN_SPIELER.includes(b)) return '';
  return s;
}
