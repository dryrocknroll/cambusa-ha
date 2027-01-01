// Icone dei tipi di prodotto: un solo file, usato sia da Cambusa sia dalla Spesa.
// Disegno 24x24, solo linea, colore del testo intorno (currentColor).
(() => {
'use strict';
const SET = {
  "latticini": ["Latticini", "<path d=\"M7 10 9.200 5.500h5.600L17 10v11H7z\"/><path d=\"M7 10h10M9.200 5.500V3h5.600v2.500\"/>"],
  "uova": ["Uova", "<path d=\"M12 3.500c3.500 0 6.500 5.500 6.500 10a6.500 6.500 0 0 1-13 0c0-4.500 3-10 6.500-10z\"/>"],
  "carne": ["Carne", "<path d=\"M4.200 12.500C3.200 8 6.500 4.500 11.500 4.500c5 0 8.800 2.800 8.800 6.800 0 3-2.300 4.200-4.800 4.700-2.600.500-3.300 3.500-6.300 3.500-3 0-4.400-3.900-5-7z\"/><circle cx=\"9.500\" cy=\"10.500\" r=\"2\"/>"],
  "salumi": ["Salumi", "<g transform=\"rotate(-45 12 12)\"><path d=\"M18 8.200H7.300a3.800 3.800 0 0 0 0 7.600H18M3.500 12H1M8.300 8.200v7.600M12.800 8.200v7.600\"/><ellipse cx=\"18\" cy=\"12\" rx=\"2\" ry=\"3.800\"/></g>"],
  "pesce": ["Pesce", "<path d=\"M2.500 12c3.500-6 10.500-6 14 0-3.500 6-10.500 6-14 0z\"/><path d=\"M16.500 12 21.500 7.500v9z\"/><path d=\"M7 11.300v.010\"/>"],
  "frutta": ["Frutta", "<path d=\"M12 8c-1.600-1.500-6.700-2-7.200 3.500-.4 4.500 2.700 9 5.200 9 .9 0 1.200-.5 2-.5s1.100.5 2 .5c2.500 0 5.600-4.500 5.200-9C18.700 6 13.600 6.500 12 8z\"/><path d=\"M12 8c0-2.200.9-4 2.700-5\"/>"],
  "verdura": ["Verdura", "<path d=\"M14.800 9.200c2 2 1.100 3.900-.4 4.900L3.500 20.500 9.900 9.600c1-1.500 2.900-2.400 4.900-.4z\"/><path d=\"M14.800 9.200 20 4M14.800 9.200V3.500M14.800 9.200h5.700M9 13.500l1.700 1.700\"/>"],
  "pane": ["Pane", "<path d=\"M3.500 9.500C3.500 6.500 7 5 12 5s8.500 1.500 8.500 4.500c0 1.300-.7 2.200-1.700 2.600V19.500H5.200v-7.400c-1-.4-1.700-1.300-1.700-2.600z\"/>"],
  "pasta e riso": ["Pasta e riso", "<path d=\"M3.500 6 10.500 10h3l7-4-1.200 2 1.200 2-1.200 2 1.200 2-1.200 2 1.200 2-7-4h-3l-7 4 1.200-2-1.200-2 1.200-2-1.200-2 1.200-2z\"/>"],
  "conserve": ["Conserve", "<ellipse cx=\"12\" cy=\"6\" rx=\"6.500\" ry=\"2.500\"/><path d=\"M5.500 6v12c0 1.400 2.900 2.500 6.500 2.500s6.500-1.100 6.500-2.500V6M5.500 10.500c0 1.400 2.900 2.500 6.500 2.500s6.500-1.100 6.500-2.500\"/>"],
  "condimenti": ["Condimenti", "<path d=\"M10 3h4v4.500l2.800 3.500v10H7.200V11L10 7.500z\"/><path d=\"M12 12.500c1.300 1.600 1.900 2.500 1.900 3.400a1.900 1.900 0 0 1-3.800 0c0-.9.6-1.800 1.900-3.400z\"/>"],
  "dolci": ["Dolci", "<path d=\"M6.500 13.500 8 21h8l1.500-7.500M10.500 13.500l.5 7.500M13.500 13.500 13 21\"/><path d=\"M6.300 13.500c-2.300-.3-2.300-4 .5-4.500C7.300 6 9.500 4.500 12 4.500S16.700 6 17.200 9c2.800.5 2.800 4.200.5 4.500z\"/>"],
  "surgelati": ["Surgelati", "<path d=\"M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500M4.200 11 7.600 10.100 6.700 6.700M19.800 13l-3.400.9.900 3.400M19.800 11l-3.400-.9.900-3.400M4.200 13l3.400.9-.9 3.400\"/>"],
  "bevande": ["Bevande", "<path d=\"M6 8h12l-1.400 13H7.400zM6.600 13h10.800M12 8l1.500-5H17\"/>"],
  "infusi": ["Tè, caffè e infusi", "<path d=\"M4 10h12.500v5.500a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16.500 11.500H18a2.500 2.500 0 0 1 0 5h-1.600M8 3.500c-1 1.200 1 2.300 0 3.500M12.500 3.500c-1 1.200 1 2.300 0 3.500\"/>"],
  "alcolici": ["Vino e alcolici", "<path d=\"M7.300 3h9.400c.8 5.500-.9 10-4.700 10S6.500 8.500 7.300 3zM7.100 7.500h9.800M12 13v8M8.500 21h7\"/>"],
  "detersivi e casa": ["Detersivi e casa", "<path d=\"M9.500 11.500V8M14 11.500V8M9 8V4h7.500L18 7h-3l-1 1zM8.500 11.500H15c1.200 1 1.500 2 1.500 3.500v6H7v-6c0-1.500.3-2.500 1.500-3.500zM20.500 3.500h1M20.500 6.500h1\"/>"],
  "altro": ["Altro", "<path d=\"M4 7.800 12 3.800l8 4v8.500l-8 4-8-4zM4 7.800l8 4 8-4M12 11.800v8.500\"/>"]
};
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const RX = {
  infusi: /\bte\b|\bthe\b|\btea\b|tisan|camomill|infus|caffe|orzo solubile|ginseng/,
  alcolici: /\bvin[oi]\b|birra|spumant|prosecco|franciacort|champagne|grapp|\bgin\b|\brum\b|\bron\b|\bamaro\b|mirto|\bporto\b|vermouth|liquor|vodka|whisk|bitter|limoncell|aperol|campari/,
  frutta: /\bmel[ae]\b|\bper[ae]\b|banan|aranc|limon|mandarin|clementin|kiwi|\buva\b|fragol|lampon|mirtill|frutta|frutti|ananas|melon|anguri|\bpesch|albicocc|prugn|susin|ciliegi|avocado|mango|castagn|melogran/,
  uova: /\buov[ao]\b/,
  pesce: /pesce|salmon|tonno|merluzz|gamber|orat[ae]|branzin|sgombr|acciug|alici|cozze|vongol|calamar|polpo|seppi/,
  salumi: /prosciutt|speck|salam|mortadell|bresaol|guancial|pancett|wurstel|coppa|salum|cotto|crudo/,
  pane: /\bpan(e|ini|ino|carre|grattat\w*|bauletto)?\b|pagnott|puccia|focacc|piadin|cracker|grissin|tarall|fette biscottate|spuntinell/,
  condimenti: /olio|aceto|\bsale\b|spezi|pepe|zafferan|dado|brodo|maiones|ketchup|senape|salsa|origano/,
  altro: /farina|lievit/
};
const REP = {frutta: ['frutta', 'verdura'], latticini: ['latticini', 'uova'], carne: ['carne', 'pesce', 'salumi'], pane: ['pane', 'pasta e riso'],
  dispensa: ['conserve', 'condimenti'], surgelati: ['surgelati'], bevande: ['bevande'], dolci: ['dolci'], casa: ['detersivi e casa'], altro: ['altro']};
const bev = (n, loc) => RX.infusi.test(n) ? 'infusi' : RX.alcolici.test(n) || loc === 'cantinetta' || loc === 'cantina' ? 'alcolici' : 'bevande';
// stesse parole di REPARTO_PAROLE in server.py: il reparto si capisce dal nome anche senza rete
const PAROLE = [
  ['dolci', /panetton|pandoro|colomba|patatine dolci|\bgelatin|zucchero a velo|\bbudin|crostat|plumcake|crema pastic|wafer|cracker dolci/],
  ['dispensa', /patatin|\bmais\b|piselli in|pan ?grattat|passata|pelati|polpa di pomodor|concentrato|\bsug(o|hi)\b|\bpesto\b/],
  ['casa', /acchiappacolor|fazzolett|coton|\bsacch[ei]\b|cuki|fondotint|\bcrema (viso|mani|corpo)|collutor|cerott|carta forno|carta igienic|assorbent|rasoi|lametti|struccant|cotton|dischetti|\bpile\b|batteri[ae]|lampadin|candel[ae]|insetticid|ammoniac|napisan|detergent|balsamo|profum|detersiv|ammorbid|sapone|shampoo|dentifric|spazzolin|carta igien|scottex|rotolon|swiffer|guant|sacchett|pannolin|salviet|spugn|candegg|anticalc|sgrassat|deodorant|bagnoschiuma|lavastovigl|pril|pellicol|alluminio|tovagliol|piatti di carta|bicchieri/],
  ['surgelati', /surgelat|gelat|bastoncin|sofficin|findus|ghiacciol|barattolin/],
  ['bevande', /\bacqua\b|vino|birra|succo|coca|aranciat|tonica|\bte\b|\bthe\b|tisan|camomill|infus|caffe|latte di|spremut|prosecco|spumant/],
  ['latticini', /latte|yogurt|kefir|mozzarell|formagg|burro|ricott|panna|parmigian|grana|pecorin|stracchin|mascarpon|scamorz|provol|gorgonzol|uova|\buovo\b/],
  ['carne', /\blardo\b|coppa|bistecc|arrosto|polpett|spiedin|\btrota\b|orat[ae]|branzin|vongol|cozze|calamar|polpo|alici|acciug|cotechin|zampon|pollo|tacchin|manzo|maiale|vitell|hamburger|salsicc|prosciutt|speck|salam|mortadell|bresaol|guancial|pancett|wurstel|pesce|salmone|tonno fresco|merluzz|gamber|cotolett|macinat|fesa|petto/],
  ['pane', /\bpan\b|focacc|\bpinsa|puccia|tarall|cous ?cous|\bfarro\b|\borzo\b|quinoa|polenta|pane|pasta|spaghett|penne|fusill|rigaton|maccheron|farfall|midollin|pastin|gnocch|tortell|ravioli|lasagn|riso|piadin|crackers|grissin|fette biscottate|sfogli|spatzle|trofie|paccher/],
  ['frutta', /\blime\b|ananas|melon|anguri|pesch[ea]\b|albicocc|prugn|ciliegi|avocado|mango|castagn|noci\b|asparag|carciof|radicch|\bverza|zenzero|menta\b|timo\b|mel[ae]\b|pere\b|banan|aranc|limon|mandarin|clementin|kiwi|uva\b|frag|lampon|mirtill|insalat|lattug|pomodor|zucchin|carot|patat|cipoll|aglio|basilic|prezzemol|salvia|rosmarin|funghi|champignon|spinaci|broccol|cavol|finocch|peperon|melanzan|sedan|porr|zucca|rucola|verdur|frutta/],
  ['dolci', /frollin|cornflake|corn flakes|muesli|confettur|snack|barrett|biscott|cioccolat|nutella|merendin|torta|panetton|pandoro|marmellat|miele|brioche|cereali|zucchero|caramell|dolc/],
  ['dispensa', /origano|zafferan|curry|paprik|cannella|besciamell|salsa|aceto|olio|aceto|sale\b|farina|lievit|passata|polpa|pelati|legum|fagiol|ceci|lentic|tonno|sughi|sugo|pesto|maionese|ketchup|senape|spezie|pepe|dado|brodo|olive|capperi|conserv/]
];
const dalNome = s => { const n = norm(s), p = PAROLE.find(x => x[1].test(n)); return p ? p[0] : '' };
// tipo da mostrare: prima la categoria del prodotto, poi il reparto della Spesa, poi il nome
function tipo({name, category, location, reparto}) {
  const n = norm(name), c = String(category || '').toLowerCase();
  if (SET[c] && (!reparto || (REP[reparto] || []).includes(c))) return c === 'bevande' ? bev(n, location) : c;
  switch (reparto) {
    case 'frutta': return RX.frutta.test(n) ? 'frutta' : 'verdura';
    case 'latticini': return RX.uova.test(n) ? 'uova' : 'latticini';
    case 'carne': return RX.pesce.test(n) ? 'pesce' : RX.salumi.test(n) ? 'salumi' : 'carne';
    case 'pane': return RX.pane.test(n) ? 'pane' : 'pasta e riso';
    case 'dispensa': return RX.condimenti.test(n) ? 'condimenti' : RX.altro.test(n) ? 'altro' : 'conserve';
    case 'bevande': return bev(n, location);
    case 'surgelati': case 'dolci': return reparto;
    case 'casa': return 'detersivi e casa';
  }
  return 'altro';
}
const svg = (t, cls) => `<svg class="${cls || 'ico'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${(SET[t] || SET.altro)[1]}</svg>`;
window.ICONE = {reparto: dalNome, ordine: Object.keys(SET), nome: t => (SET[t] || SET.altro)[0], tipo, svg, di: x => svg(tipo(x))};
})();
