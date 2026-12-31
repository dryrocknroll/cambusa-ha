// Confezioni: forma, proporzioni, colori e fasce dei pacchi più comuni, disegnate in modo schematico.
// La marca è scritta in carattere semplice: niente loghi né illustrazioni originali.
// Scheda: r riconosce "marca nome"; t forma; w,h misure; c fondo; f fasce [da,a,colore,(x0,x1)];
// b marca [y,colore,(targa),(larghezza),(testo)]; n scritta [y,testo,colore,(targa)]; i figura [cibo,y,misura,(tondo),(x)];
// v finestra [x0,y0,x1,y1] con il cibo k; tp tappo. Le posizioni sono frazioni dell'altezza o della larghezza.
window.CONFEZIONI = H => {
'use strict';
const {scritta, ritaglio, p_, ombra, f1, bordo} = H, W = '#ffffff', N = '#1b1a18';
const S = [
  // pasta fresca, freschi e dispensa aggiunti con la 0.3.6
  {r: /piccinini .*(tortell|passatell)/, t: 'vaschetta', et: W, s: .68, passo: 21},
  {r: /rana .*duetto/, t: 'busta', w: 68, h: 84, c: '#24382F', f: [[0, 1, '#D3382E', .5, 1]], b: [.16, W, 0, .6, 'Rana'], n: [.33, 'Duetto', W], i: ['pomodoro', .67, 24, 0, .26], i2: ['mozzarella', .67, 24, 0, .74]},
  {r: /rana .*sfogliagrezz/, t: 'busta', w: 66, h: 84, c: '#DDB981', n: [.17, 'Sfogliagrezza', '#8A2433'], b: [.35, '#8A2433', 0, .6, 'Rana'], i: ['tortello', .69, 38]},
  {r: /gigante .*pollo/, t: 'lastra', w: 90, h: 66, c: '#F4F5F6', v: [.05, .07, .95, .93], k: 'pollo', f2: [[.2, .78, W, .1, .42], [.16, .84, '#1F2F6B', .52, .88]], b: [.34, W, '#2A62B8', .34, 0, .7], n: [.64, 'Pollo', W, 0, .7, .32], n3: [.48, 'Finissime', N, 0, .26, .3]},
  {r: /granarolo .*ricottin/, t: 'coppia', c: '#F1F4F7', cop: '#FFFFFF', man: '#2A8FD8', n: ['Ricottine', W]},
  {r: /teddi .*kefir.*vanigl/, t: 'pouch', w: 48, h: 74, c: '#F7E3A6', b: [.35, W, '#1F4FA0', .7, 'Teddi'], i: ['latte', .64, 20, W], n: [.86, 'Vaniglia', '#1F4FA0'], tp: '#F2D21E'},
  {r: /teddi .*frutti rossi/, t: 'pouch', w: 48, h: 74, c: '#F3A9B2', b: [.35, W, '#1F4FA0', .7, 'Teddi'], i: ['fragola', .64, 20, W], n: [.86, 'Frutti rossi', '#A81F36'], tp: '#D3202A'},
  {r: /panbisco/, t: 'lastra', w: 90, h: 68, c: '#DDE4E6', v: [.04, .05, .96, .95], k: 'bruschetta', f2: [[.4, 1, W, .24, .78], [.4, .6, '#E0581E', .24, .78]], b: [.5, W, 0, .5, 0, .51], n: [.72, 'Bruschetta', '#E0581E', 0, .51, .5], n3: [.88, 'grano duro', W, '#8DB63A', .51, .44]},
  {r: /negroni/, t: 'scatola', w: 58, h: 66, d: 24, c: '#4A3A33', b: [.2, '#D3202A', W, .8], n: [.43, 'Stinco', W], n3: [.59, 'alle erbette', '#B9D23C', 0, .5, .9], i: ['rosmarino', .81, 20]},
  {r: /^matt gallett/, t: 'busta', w: 46, h: 88, c: '#D3343A', f: [[0, .3, W]], b: [.19, W, '#1F3F8F', .72], n: [.42, 'Gallette', W], i: ['galletta', .7, 28]},
  {r: /biffi .*(pate|oliv)/, t: 'vetro', w: 50, h: 70, c: '#8A6A5C', f: [[.34, .88, '#5A2A2E'], [.34, .88, W, .16, .84], [.34, .6, '#16264F', .16, .84]], b: [.47, '#F2E21E', 0, .6], n: [.74, 'Patè olive', '#3A1F2A', 0, .5, .64], tp: '#1F2F7F'},
  {r: /piazza .*linguin/, t: 'busta', w: 34, h: 108, c: '#F4F1EA', f: [[0, .15, '#1F3060'], [.84, 1, '#E8B52A']], b: [.09, W, 0, .8, 'Piazza'], n: [.24, 'Sua Maestà', '#1F3060'], v: [.2, .34, .8, .8], k: 'spaghetti'},
  {r: /grissin ?bon/, t: 'scatola', w: 72, h: 52, d: 18, c: '#7FAEE3', f: [[.58, 1, '#F4EFE6']], b: [.17, '#3A2A22', 0, .7], n: [.41, 'Fette biscottate', W], i: ['fettaPane', .79, 17]},
  {r: /bonomelli .*magnes/, t: 'scatola', w: 68, h: 56, d: 16, c: '#1F6FB5', f: [[0, .34, '#F5C518'], [.34, .56, W], [.92, 1, '#7A2F6B']], b: [.18, '#1F3F8F'], n: [.45, 'Melatonina', '#7A2F6B'], i: ['camomilla', .75, 20]},
  // pasta, riso, farina
  {r: /rummo spagh|rummo ling/, t: 'busta', w: 28, h: 104, c: '#F2EEE2', b: [.17, '#D9472E', 0, .8], n: [.29, 'Spaghetti', N], v: [.26, .42, .74, .9], k: 'spaghetti'},
  {r: /rummo/, t: 'busta', w: 62, h: 92, c: '#F2EEE2', b: [.24, '#D9472E'], n: [.43, 0, N], v: [.14, .58, .86, .9]},
  {r: /garofalo/, t: 'busta', w: 62, h: 92, c: '#E3C98A', v: [.05, .1, .95, .84], b: [.46, N, '#F3E3BC', .8], f: [[.85, 1, '#1E1E1E']], n: [.925, 'Ristorante', W]},
  {r: /barilla .*al bronzo.*|barilla .*bronzo/, lunga: /spagh|lingu/, t: 'busta', w: 62, h: 90, c: '#A52A33', n: [.17, 'Al Bronzo', '#F0CF7E'], b: [.35, '#F0CF7E'], v: [.27, .48, .73, .82], f: [[.85, 1, '#1F2F7F']]},
  {r: /barilla .*(farfall|emilian)/, t: 'scatola', w: 56, h: 84, c: '#F7BE12', n: [.14, 'Emiliane', '#1F2F6B'], b: [.31, W, '#C8202F', .62], i: ['farfalla', .67, 38]},
  {r: /barilla (spagh|lingu)/, t: 'scatola', w: 26, h: 104, d: 9, c: '#1F2A66', b: [.3, W, '#C8202F', .9], i: ['spaghetti', .64, 22], n: [.13, 0, W]},
  {r: /barilla/, t: 'scatola', w: 46, h: 90, c: '#1F2D6E', n: [.12, 0, W], b: [.31, W, '#C8202F', .74], i: [0, .67, 32]},
  {r: /plasmon .*pastin/, t: 'scatola', w: 54, h: 82, c: '#EE8322', b: [.15, W, '#C8305A', .6], n: [.34, 'la Pastina', '#1F5A3A', W], i: ['pastina', .6, 28, W], f: [[.82, 1, '#8FC05A']]},
  {r: /\bscotti\b/, t: 'scatola', w: 66, h: 70, d: 16, c: '#1F4FA0', f: [[.26, .62, '#F2F0EA']], b: [.13, W], n: [.44, 'Carnaroli', '#B5893F'], i: ['chicco', .8, 22]},
  {r: /gigante farina/, t: 'busta', w: 62, h: 84, c: '#F1E8DE', b: [.2, W, '#1F2F7F', .66], n: [.42, 'Farina 00', '#9A6A2A'], i: ['farina', .72, 34]},
  // pasta fresca
  {r: /rana sfoglia/, t: 'busta', w: 84, h: 50, c: '#1C8FC4', b: [.2, W], v: [.1, .42, .9, .88], k: 'sfoglia', fig: 1},
  {r: /casa milo trof/, t: 'busta', w: 60, h: 90, c: '#BFD3A2', b: [.18, '#C8483A', W, .8], n: [.4, 'Trofie bio', '#3F5A2A'], v: [.02, .6, .98, .97]},
  {r: /casa milo/, t: 'busta', w: 60, h: 90, c: '#F1ECE2', b: [.18, '#C8583A'], n: [.38, 'Maccheroni al ferretto', '#C8583A'], v: [.02, .58, .98, .97]},
  {r: /primia spatz/, t: 'busta', w: 62, h: 84, c: '#F2F1EC', b: [.14, '#9A2A2F'], n: [.36, 'Spätzle', W, '#1F4A35'], v: [.02, .54, .98, .97]},
  {r: /gnocchitime/, t: 'lastra', w: 64, h: 84, c: '#F4F4F1', b: [.14, '#E8772E'], f: [[.6, 1, '#1F7F45']], v: [.42, .3, .92, .78], n: [.88, 'Spätzle', W], i: ['spinaci', .42, 22, 0, .22]},
  {r: /menini/, t: 'vaschetta', k: 'tortello', et: W, s: .68, passo: 21},
  // salumi e carne
  {r: /citterio .*merenda/, t: 'lastra', w: 62, h: 84, c: '#FFFFFF', f: [[0, .26, '#1F7A45'], [.4, 1, '#F6C4CB']], n: [.13, 'la Merenda', W], b: [.33, '#D7261E'], i: ['panino', .69, 44]},
  {r: /citterio/, t: 'lastra', w: 74, h: 74, c: '#FFFFFF', f: [[0, .26, '#1F7A45'], [.26, .44, '#D9402F']], n: [.13, 'Sofficette', W], b: [.35, W], i: ['panino', .72, 40]},
  {r: /\bparma\b/, t: 'lastra', w: 84, h: 64, c: '#1E1D1F', v: [.46, .06, .96, .72], k: 'crudo', n: [.38, 'Parma', '#D9B25A', 0, .23, .4], b: [.86, W, '#3B2233', .46]},
  {r: /guancial/, t: 'lastra', w: 86, h: 52, c: '#B5403A', f: [[.12, .88, '#F1E7EC', .05, .48], [.12, .88, '#F1E7EC', .52, .95]], b: [.32, W, '#1F2F6B', .43, 0, .265], n: [.66, 'Guanciale', '#B22A35', 0, .265, .4], i: ['pancetta', .5, 26, 0, .735]},
  {r: /casa vercelli/, t: 'lastra', w: 52, h: 96, c: '#BCD6CF', v: [.06, .03, .94, .97], k: 'hamburger', f2: [[.29, .73, '#CDBFA8']], b: [.45, W, '#1F5A3A', .8], n: [.63, 'Il Piemontese', '#3A2A22']},
  {r: /senfter/, t: 'lastra', w: 88, h: 68, c: '#E9EFF1', v: [.05, .13, .95, .97], k: 'speck', f: [[0, .13, '#DCEBF5']], f2: [[.39, .62, '#1F4F3A'], [.62, .66, '#EFE6C8'], [.84, .97, '#A5633A', .05, .95]], b: [.505, W, '#143C2B', .46], n: [.75, 'Speck', W, '#1F4F3A', .5, .4]},
  {r: /recla speck/, t: 'lastra', w: 88, h: 68, c: '#DDE4E6', v: [.04, .05, .96, .95], k: 'speck', f2: [[.12, .88, '#FFFFFF', .1, .5], [.55, .78, '#1F4F3A', .14, .46]], n: [.25, 'Speck', N, 0, .3, .36], n3: [.4, 'Alto Adige', N, 0, .3, .36], b: [.665, W, 0, .3, 0, .3]},
  {r: /recla|felinese|rialto|assaggi e paesaggi/, t: 'vaschetta', et: '#F4EDE0', fette: 1},
  // latticini
  {r: /ferrari .*granmix|ferrari granmix/, t: 'zip', w: 60, h: 88, c: '#F0B51C', f: [[.3, .8, '#7E1F2B']], b: [.19, W, '#1F6B3A', .6], n: [.42, 'GranMix', W], i: ['grattugiato', .655, 21, W]},
  {r: /ferrari/, t: 'zip', w: 60, h: 88, c: '#2A272B', f: [[.12, .16, '#C48BB8'], [.32, .5, '#C48BB8']], b: [.24, W, '#1F6B3A', .6], n: [.41, 'Pecorino', N], i: ['formaggio', .74, 40]},
  {r: /iperal grana/, t: 'zip', w: 60, h: 88, c: '#FFFFFF', f: [[0, .46, '#7A2035']], b: [.2, W], n: [.35, 'Grana Padano', '#F2C230'], i: ['formaggio', .74, 42]},
  {r: /iperal burro/, t: 'panetto', c: '#D3B187', est: '#E8940F', n: [.5, 'Burro', '#4A3428']},
  {r: /burro/, t: 'panetto', c: '#F7F4E9', est: '#8FB4D9', n: [.5, 'Burro', '#2F5E9E']},
  {r: /milk .*kefir/, t: 'cluster', c: '#F7F5F6', tp: '#F2F2F2', b: [.5, '#C8202F'], n: [.72, 'Kefir', '#5E9E3A'], i: ['albicocca', .62, 18, 0, .84], f: [[0, 1, '#B8429A', .68, 1]]},
  {r: /valcolatte/, t: 'coppia', c: '#C2186B', cop: '#D42A80', man: '#FFFFFF', n: ['Riccottine', '#C2186B']},
  {r: /scaldasole|teddi/, t: 'coppia', c: '#F7F7F2', cop: '#E4E7E0', man: '#FFFFFF', righe: '#7DB43C', b: '#1F3F7F', i: 'pera', n: ['Teddi', '#1F3F7F']},
  {r: /bella ?vita/, t: 'vasetto', c: '#1F8FCB', cop: '#1F8FCB', fa: '#E87722', b: W, i: 'pesca'},
  {r: /castelmagno/, t: 'spicchio'},
  {r: /primia .*mozzarella/, t: 'busta', w: 72, h: 66, c: '#E8791E', f: [[0, .1, W], [.92, 1, W]], b: [.24, W, '#B3202C', .5, 'Primia'], n: [.45, 'Senza lattosio', W], i: ['mozzarella', .7, 22]},
  {r: /vallelata/, t: 'busta', w: 80, h: 78, c: '#FAFAF6', f: [[0, .11, '#E08A2C'], [.6, 1, '#DB8828'], [.95, 1, '#F2F1EC']], b: [.23, '#1F5A34', 0, .8], n: [.4, 'latte di bufala', '#D9661E'], i: ['mozzarella', .69, 28]},
  {r: /santa lucia/, t: 'busta', w: 68, h: 68, c: '#C8175F', q: [[0, .16], [.84, 1]], b: [.36, '#1F3F8F', W, .8], i: ['mozzarella', .64, 24]},
  // latte e bevande
  {r: /zymil .*magro|zymil magro/, t: 'latte', w: 40, h: 78, c: '#F2F3F6', f: [[.48, .92, '#FDFDFD'], [.78, .92, '#4F8F3A']], b: [.6, '#E8872A', 0, 1, 'Zymil'], n: [.72, 'Magro', '#4F8F3A'], tp: '#1F7F5A'},
  {r: /zymil/, t: 'latte', w: 36, h: 100, c: '#F2F3F6', f: [[.48, .92, '#FDFDFD'], [.78, .92, '#A9C6DE']], b: [.6, '#E8872A', 0, 1, 'Zymil'], n: [.72, '1%', '#4F7FA8'], tp: '#E8872A'},
  {r: /granarolo/, t: 'latte', w: 36, h: 104, c: '#F4F5F7', f: [[.58, .92, '#2384C6'], [.6, .612, W], [.89, .9, W]], b: [.68, W], n: [.79, 'Piacere Leggero', W], tp: '#4FA3CF'},
  {r: /coca cola.*(lattin)/, t: 'lattina', w: 38, h: 72, c: '#D11F2A', b: [.5, W, 0, 1, 'Coca-Cola']},
  {r: /coca cola/, t: 'pet', w: 36, h: 106, c: '#2A1512', f: [[.46, .72, '#D11F2A']], b: [.59, W, 0, .98], tp: '#D11F2A'},
  {r: /schweppes/, t: 'pet', w: 32, h: 108, c: '#DDE8E6', f: [[.44, .78, '#F5D800']], b: [.55, N], n: [.69, 'Tonica', N], tp: '#F5D800', bolle: 1},
  {r: /san benedetto .*baby/, t: 'pet', w: 32, h: 86, c: '#CFE6F5', f: [[.45, .72, '#8CC4E8'], [.72, .82, '#E8A6C8']], b: [.54, '#1F3F8F'], n: [.65, 'Baby', '#1F3F8F'], tp: '#C5CFE8'},
  {r: /premium juice/, t: 'pet', w: 38, h: 100, c: '#34182A', f: [[.6, .92, '#F3F0F2']], b: [.68, '#3F4F7F'], i: ['mirtillo', .82, 16], tp: '#F5F5F5'},
  // infusi e caffè
  {r: /pompadour .*zenzer/, t: 'scatola', w: 70, h: 48, d: 16, c: '#F0DB62', b: [.28, W, '#B8243F', .52, 0, .32], n: [.6, 'Zenzero', N, 0, .32, .55], n2: 0, n3: [.76, 'e limone', N, 0, .32, .55], i: ['limone', .4, 20, 0, .8], i2: ['zenzero', .76, 18, 0, .78]},
  {r: /pompadour/, t: 'scatola', w: 70, h: 48, d: 16, c: '#F0D23A', b: [.28, W, '#B8243F', .56], n: [.52, 'Limone', '#8A5A2B'], i: ['limone', .78, 20]},
  {r: /lipton .*sleep/, t: 'scatola', w: 64, h: 52, d: 16, c: '#F3F4F8', b: [.2, W, '#C8202F', .56], n: [.48, 'Sleep', '#3A4F9A'], f: [[.74, 1, '#3A4F9A']], n2: [.87, '+ Melatonina', W]},
  {r: /lipton/, t: 'scatola', w: 66, h: 52, d: 18, c: '#F7C815', b: [.36, W, '#C8202F', .62], n: [.62, 'Yellow Label', N], i: ['te', .84, 14]},
  {r: /twinings/, t: 'scatola', w: 74, h: 44, d: 16, c: '#EFDDB4', f: [[.1, .46, '#A39A7E', .16, .84]], b: [.28, N], n: [.7, 'Earl Grey Tea', N]},
  {r: /winston .*bridgerton/, t: 'scatola', w: 74, h: 46, d: 16, c: '#3A2B1E', b: [.2, W], n: [.5, 'Bridgerton', '#D9A83A'], f: [[0, 1, '#B98A2E', .74, 1]], i: ['limone', .36, 15, 0, .87], i2: ['te', .74, 15, 0, .87]},
  {r: /winston/, t: 'scatola', w: 64, h: 52, d: 16, c: '#262322', f: [[.36, .39, '#C89A5A']], b: [.2, W], n: [.52, 'Zenzero e limone', '#E8C62A'], i: ['limone', .8, 18]},
  {r: /sognid ?oro .*(melat|meliss)/, t: 'scatola', w: 64, h: 54, d: 16, c: '#1F6B5C', b: [.18, '#F0D25A'], f: [[.32, .54, '#FFFFFF']], n: [.43, 'Melatonina', '#1F6B5C'], i: ['te', .77, 20]},
  {r: /sognid ?oro/, t: 'scatola', w: 64, h: 54, d: 16, c: '#1F3F7F', b: [.18, '#F0C94A'], f: [[.33, .5, '#F3DC2A']], n: [.415, 'Camomilla', '#1F3F7F'], i: ['camomilla', .75, 24]},
  {r: /bonomelli .*(solubil|melat|griff)/, t: 'scatola', w: 68, h: 56, d: 16, c: '#1F6FB5', f: [[0, .34, '#F5C518'], [.34, .56, '#3FA37A'], [.93, 1, '#3FA37A']], b: [.18, '#1F3F8F'], n: [.45, 'Melatonina', W], i: ['camomilla', .75, 20]},
  {r: /bonomelli/, t: 'scatola', w: 64, h: 54, d: 16, c: '#1F4496', b: [.18, '#F5C518'], n: [.38, 'Filtrofiore', W], i: ['camomilla', .68, 26], f: [[.92, 1, '#F5C518']]},
  {r: /nescafe/, t: 'scatola', w: 46, h: 84, c: '#C9B27A', f: [[0, .46, '#3A241C']], b: [.2, W], n: [.36, 'Gold', '#E8CF8E'], i: ['caffe', .72, 28]},
  {r: /1882|vergnano/, t: 'scatola', w: 74, h: 48, d: 16, c: '#DCC78A', f: [[.84, 1, '#1E1C1A']], b: [.28, W, '#1E1C1A', .7, 'Vergnano'], n: [.6, 'Granaroma', '#8A2A3A']},
  // dolci
  {r: /iperal frollin/, t: 'vaschetta', k: 'frollino', et: '#EFE3D0', s: .62, passo: 19},
  {r: /merba/, t: 'busta', w: 34, h: 104, c: '#1F2F86', f: [[0, 1, '#EDEFF2', .56, .8]], i: ['cookie', .3, 26], n: [.58, 'Chocolate Cookies', W, '#1F2F86'], b: [.84, W, '#1F4FB5', .96]},
  {r: /bahlsen .*(choco|milk|latte)/, t: 'scatola', w: 74, h: 50, d: 13, c: '#6F95D9', n: [.24, 'PiCK UP!', W], i: ['pickup', .56, 25], b: [.88, W, 0, .6]},
  {r: /bahlsen/, t: 'scatola', w: 74, h: 50, d: 13, c: '#1F9AD0', diag: '#E8622A', n: [.24, 'PiCK UP!', W], i: ['pickup', .56, 25], b: [.88, W, 0, .6]},
  {r: /cameo/, t: 'scatola', w: 60, h: 80, c: '#1F3F78', q: [[0, .06]], b: [.17, '#1F3F78', W, .46], n: [.36, 'Ciobar', W], i: ['tazza', .68, 28, '#1FA0DC']},
  {r: /rigoni .*pesca/, t: 'vetro', w: 52, h: 72, c: '#C48F22', f: [[.36, .9, '#FBFAF6', .1, .9], [.36, .46, '#E4606A', .1, .9]], b: [.54, '#A81F36', 0, .7, 'Rigoni'], n3: [.65, 'Fiordifrutta', '#1b1a18', 0, .5, .72], i: ['pesca', .79, 14], tp: '#F6F5F0'},
  {r: /caputo .*farina/, t: 'busta', w: 56, h: 82, c: '#F7F6F3', f: [[.72, 1, '#D3222C'], [.42, .54, '#D3222C', 0, .1]], b: [.23, '#2B2320', '#F2BE2A', .72], n: [.43, 'Pizzeria', '#C8202F'], i: ['pizza', .68, 30], n3: [.88, 'tipo 00', '#FFFFFF', 0, .5, .8]},
  {r: /bonduelle .*mais/, t: 'duelatte', w: 78, h: 44, d: 12, c: '#F5F0E4', ov: [.62, '#2E9BE0', .27], b: [.25, '#1F4A34', 0, .52], n: [.67, 'Mais', W, 0, .5, .36], i: ['chicchi', .4, 21, 0, .13], i2: ['chicchi', .62, 23, 0, .87]},
  {r: /acchiappacolore/, t: 'scatola', w: 56, h: 80, d: 14, c: '#D3202A', f2: [[.42, .8, W, .14, .86], [.42, .46, '#8A3FA0', .14, .86], [.46, .5, '#2A78C8', .14, .86], [.5, .54, '#4FA83A', .14, .86], [.54, .58, '#F5D21E', .14, .86], [.58, .62, '#EE7A22', .14, .86]], b: [.13, W, '#A81822', .42, 'Grey'], n: [.31, 'Acchiappacolore', W, '#1F4FA0'], n3: [.71, '40 fogli', '#1F4FA0', 0, .5, .6]},
  {r: /listerine/, t: 'flacone', w: 50, h: 96, c: '#4DBE93', f2: [[.28, .365, '#23272E', .1, .9], [.365, .405, '#1F9468', .1, .9], [.465, .715, '#EEF1F5', .09, .91], [.715, .745, '#BCC2C8', .09, .91], [.745, .78, '#259B70', .09, .91]], n2: [.322, 'classico', W], b: [.515, '#1b1a18', 0, .84], n: [.635, 'Denti e gengive', '#1F8A4C', 0, .5, .8], tp: '#23272E'},
  {r: /eridania/, t: 'scatola', w: 54, h: 78, d: 18, c: '#1F5FB0', f: [[0, .25, '#C4202E']], ov: [.13, '#FFFFFF', .115], b: [.175, '#1b1a18', 0, .62], n: [.45, 'Zefiro', '#FFFFFF', 0, .5, .86], n3: [.61, 'extrafine', '#FFFFFF', 0, .5, .66], i: ['sale', .81, 22]},
  {r: /^hero\b/, t: 'vetro', w: 48, h: 66, c: '#4A1A32', f: [[.3, .82, '#FFFFFF'], [.76, .82, '#6FB8E5']], b: [.42, W, '#1F3F8F', .6], i: ['bosco', .64, 16], tp: '#6FB8E5'},
  {r: /tre marie/, t: 'trapezio', c: '#6F8F35', man: '#F4F1E6', b: '#3A241C'},
  {r: /stella choco/, t: 'busta', w: 52, h: 94, c: '#E9DDCF', v: [.05, .08, .95, .95], k: 'fioccoCioc', b: [.42, W, '#8A2A35', .74], n: [.6, 'Choco', W, '#8A2A35', .5, .7]},
  {r: /piu cereali/, t: 'busta', w: 60, h: 88, c: '#F3E6C6', v: [.05, .08, .95, .95], k: 'fiocco', b: [.42, W, '#2B2B2B', .74], n: [.61, 'Corn flakes', W, '#D9981E']},
  {r: /plasmon .*(spremi|pouch)/, t: 'pouch', w: 48, h: 74, c: '#EE8322', b: [.35, W, '#D3305A', .7], i: ['mela', .64, 20, W], n: [.86, 'Spremiegusta', '#1F4F45'], tp: '#F0801E'},
  {r: /plasmon .*biscott/, t: 'scatola', w: 56, h: 74, c: '#F2A33A', b: [.18, W, '#D3305A', .66], n: [.38, 'Biscotto', '#5A2F18'], i: ['biscotto', .7, 30, W]},
  {r: /mellin/, t: 'pouch', w: 48, h: 74, c: '#2A2F8A', b: [.35, W, '#5FA0D9', .66], i: ['pera', .64, 20, W], n: [.86, '100% pera', W], tp: '#4FB53A'},
  // pane
  {r: /mulino bianco pagnott/, t: 'busta', w: 86, h: 46, c: '#EADFCB', f: [[0, 1, '#B5202F', 0, .13], [0, 1, '#B5202F', .87, 1]], v: [.16, .46, .84, .94], k: 'pagnotta', b: [.2, '#B5202F', 0, .7]},
  {r: /mulino bianco puccia/, t: 'busta', w: 82, h: 56, c: '#F1ECE3', f: [[0, 1, '#3F6FB5', 0, .11]], v: [.16, .44, .94, .94], k: 'puccia', b: [.17, '#4A3428', 0, .7], n: [.33, 'Puccia', '#3F6FB5']},
  {r: /mulino bianco pan/, t: 'busta', w: 58, h: 86, c: '#F3E8D8', v: [.04, .12, .96, .82], k: 'briciole', f2: [[.26, .66, '#F3E8D8', .16, .84]], f: [[0, .11, '#C01F3A'], [.82, 1, '#C01F3A']], b: [.37, '#4A2E26', 0, .64], n: [.55, 'Pangrattato', '#4A2E26', 0, .5, .64]},
  {r: /primia pan/, t: 'vetro', w: 58, h: 60, c: '#E3C48E', gr: 'briciole', f: [[.26, .76, '#E0552A', .14, .86]], b: [.4, W], n: [.54, 'Pane', W], n3: [.66, 'grattugiato', W, 0, .5, .72], tp: '#E8E8E8'},
  {r: /morato/, t: 'busta', w: 62, h: 88, c: '#EE9A1E', f: [[0, .1, '#F5C81E'], [.9, 1, '#F5C81E']], b: [.24, W], n: [.4, 'Spuntinelle', W], v: [.12, .52, .88, .86], k: 'fettaPane'},
  {r: /piccinini/, t: 'busta', w: 44, h: 104, c: '#E8772E', f: [[.12, .5, '#F5E8DC', .1, .9]], b: [.24, '#E8772E'], n: [.38, 'Pinsa', '#3A2A22'], v: [.1, .56, .9, .92], k: 'pinsa'},
  // conserve e condimenti
  {r: /mutti .*(tubo|concentr)/, t: 'tubo', c: '#CFE0A8', f: [[.06, .32, '#D3202A', .12, .88]], b: [.19, W], n: [.42, 'Doppio', '#D3202A'], n3: [.52, 'concentr.', '#D3202A', 0, .5, .9], i: ['pomodoro', .72, 20], tp: '#C8232C'},
  {r: /calve/, t: 'tubo', c: '#F5C518', i: ['uovo', .24, 17], ov: [.62, '#FFFFFF'], b: [.6, '#D7261E'], n: [.75, 'classica', '#1E4D3A'], tp: '#F2C200', largo: 1},
  {r: /mutti/, t: 'manica', c: '#BFDCEB', c2: '#7DA83A', l: '#C8202F', n: ['Polpa', '#1F2F6B']},
  {r: /^petti\b/, t: 'latta', w: 54, h: 70, c: '#C8202F', b: [.26, W, '#A31722', .72], f: [[.42, .58, '#1F5F9A']], n: [.5, 'Polpa', W], i: ['pomodoro', .77, 22]},
  {r: /rana pesto/, t: 'vasetto', c: '#F4ECD8', cop: '#E07A12', fa: '#E07A12', b: '#3A2A22', i: 'pomodoro'},
  {r: /primia oliv/, t: 'vetro', w: 46, h: 74, c: '#3A1F2A', gr: 'olivaNera', f: [[.2, .52, '#8A2433'], [.52, .8, '#FFFFFF']], b: [.29, W], n: [.42, 'Taggiasche', W], i: ['olivaNera', .66, 16], tp: '#C5C7C9'},
  {r: /sacla/, t: 'vetro', w: 42, h: 82, c: '#A9B04A', gr: 'oliva', f: [[.12, .54, '#6FB52E'], [.12, .54, '#FFFFFF', .16, .84]], b: [.23, N], n: [.4, 'OlivOlì', '#4F9A1E'], tp: '#B87333'},
  {r: /knorr/, t: 'latta', w: 56, h: 58, c: '#EFE9DC', f: [[0, .24, '#C9905A']], b: [.34, W, '#1F7A45', .6], n: [.56, 'Vegetale', N], i: ['brodo', .8, 18], tp: '#2E9A7A'},
  {r: /primia zaffer/, t: 'busta', w: 50, h: 66, c: '#F2BE1E', b: [.16, '#A8243F', W, .6], n: [.34, 'Zafferano', '#A8243F'], i: ['rigatone', .7, 24, '#2B2B2B']},
  {r: /chef besciam/, t: 'brick', w: 40, h: 78, c: '#F4F4F2', b: [.2, N, '#F2C21E', .7], n: [.42, 'Besciamella', '#1F2F6B'], i: ['sfoglia', .74, 24]},
  {r: /primia aceto/, t: 'pet', w: 32, h: 108, c: '#E9DFA8', f: [[.52, .9, '#F6F4EA']], b: [.61, '#9A2A3A'], n: [.72, 'Aceto', '#8A6A2F'], i: ['uvaBianca', .83, 10], tp: '#F2F2F2'},
  {r: /^sasso\b/, t: 'scatola', w: 50, h: 82, c: '#1F5236', f: [[.36, .56, '#FFFFFF', .08, .92]], b: [.46, N], i: ['oliva', .2, 22], n: [.72, 'Olio di oliva', '#D9B25A'], bordi: '#C9CBCE'},
  {r: /^dante\b/, t: 'pet', w: 32, h: 108, c: '#3B3A16', f: [[.44, .92, '#FFFFFF'], [.56, .68, '#F2DE1F'], [.68, .76, '#B5302E']], b: [.62, N], n: [.72, 'Olio EVO', W], i: ['oliva', .84, 10], tp: '#C9A24B', alto: 1},
  {r: /topazio/, t: 'pet', w: 38, h: 104, c: '#1F2F6B', f: [[.1, .34, '#F2C21E'], [.78, 1, '#F2C21E']], b: [.55, '#F2C21E', '#2A8FD0', .9], n: [.69, 'Girasole', W], i: ['girasole', .87, 16], tp: '#F5CC00'},
  {r: /italkali/, t: 'scatola', w: 36, h: 92, d: 12, c: '#E4D9C2', f: [[0, 1, '#E8A24A', .08, .2], [0, 1, '#E8A24A', .8, .92]], n: [.2, 'SALE', N, 0, .5, .56], b: [.42, '#3A3A3A', 0, .72], i: ['sale', .7, 20]},
  {r: /iper sale/, t: 'scatola', w: 40, h: 90, d: 13, c: '#1F3A96', b: [.18, W], n: [.42, 'Sale grosso', W], i: ['sale', .72, 24]},
  {r: /primia sale .*lavast/, t: 'scatola', w: 40, h: 90, d: 13, c: '#2A3A8F', f: [[0, .5, '#CFE3F2']], b: [.16, '#A82A3A'], n: [.36, 'Sale', '#2A3A8F'], n2: [.66, 'per lavastoviglie', W]},
  {r: /primia sale/, t: 'scatola', w: 40, h: 90, d: 13, c: '#FFFFFF', f: [[0, .36, '#A82A3A']], b: [.18, W], n: [.5, 'Sale grosso', '#3A6F9A'], i: ['sale', .76, 22]},
  {r: /lievital/, t: 'cubetti'},
  // surgelati
  {r: /mccain rosti/, t: 'busta', w: 64, h: 86, c: '#F1E6C5', f: [[0, .34, '#F2B52A'], [.93, 1, '#7A1F2B']], b: [.19, '#F2D01E', '#1E1E1E', .72], n: [.42, 'Rösti', '#7A1F2B'], i: ['rosti', .7, 34]},
  {r: /mccain/, t: 'busta', w: 64, h: 86, c: '#F3EAD0', f: [[.93, 1, '#7A1F2B']], b: [.19, W, '#1E1E1E', .72], n: [.36, 'Patatine', '#D9552E'], i: ['patatina', .67, 38]},
  {r: /findus soffic/, t: 'scatola', w: 74, h: 52, d: 13, c: '#1F7A40', b: [.16, W, '#D3202A', .36], n: [.42, 'Sofficini', W], i: ['sofficino', .76, 24]},
  {r: /findus pisell/, t: 'scatola', w: 74, h: 52, d: 13, c: '#1F3F2E', b: [.2, W, '#D3202A', .4, 0, .3], n: [.48, 'Pisellini', '#A4CF4A', 0, .3, .5], i: ['pisello', .54, 32, 0, .74]},
  {r: /findus (bieta|spin)/, t: 'busta', w: 62, h: 90, c: '#1F5A3E', f: [[.4, .92, '#C9D9A0', .08, .92]], b: [.16, W, '#D3202A', .56], n: [.31, 0, W], i: ['spinaci', .66, 34]},
  {r: /in ?s .*asparag/, t: 'busta', w: 48, h: 96, c: '#DCDCE0', b: [.16, W, '#2F5F45', .5], n: [.32, 'Asparagi', '#2F5F45'], i: ['asparago', .66, 24]},
  {r: /in ?s .*spinac/, t: 'busta', w: 62, h: 90, c: '#F4F4F2', f: [[0, 1, '#8DB82A', .5, 1]], b: [.16, W, '#1F6B4A', .5], n: [.33, 'Spinaci bio', '#1F6B4A', W], i: ['spinaci', .67, 34]},
  {r: /esselunga pizz/, t: 'scatola', w: 60, h: 82, c: '#D9541E', b: [.46, W, 0, .9], n: [.6, 'Pizzette', W], i: ['pizza', .2, 22, 0, .3], i2: ['pizza', .2, 22, 0, .72], i3: ['pizza', .82, 22, 0, .3], i4: ['pizza', .82, 22, 0, .72]},
  {r: /sammontana .*crem/, t: 'gelato', c: '#F3DDA0', cop: '#FFFFFF', an: '#F0B51E', b: '#1F3F86', g: 0},
  {r: /sammontana/, t: 'gelato', c: '#1F4FA0', cop: '#2A5FB5', an: '#2A8FD9', b: W, g: 1},
  {r: /yogurteria/, t: 'gelato', c: '#C8283F', cop: '#C8283F', an: '#F2A9BD', b: W, g: 2},
  // casa
  {r: /pril .*(excell|5in1)/, t: 'gel', w: 42, h: 96, c: '#C8202F', f: [[.5, 1, '#F2D01E', 0, .5], [.5, 1, '#1F4FA8', .5, 1]], b: [.3, W, '#1F5FB5', .8], n: [.44, '5in1', W], goccia: ['#F2D01E', '#1F4FA8']},
  {r: /pril/, t: 'gel', w: 42, h: 96, c: '#4A1F4F', f: [[0, .56, '#C81F3A']], b: [.3, W, '#1F5FB5', .8], n: [.44, 'Power Gel', W], goccia: ['#F2C21E', '#F2C21E'], i: ['limone', .87, 14]},
  {r: /coccolino .*(xxl|fresh)/, t: 'manico', w: 66, h: 88, c: '#A9CBEA', f: [[.22, .34, '#1F2747']], n: [.28, 'XXL', W, 0, .44, .5], b: [.52, '#1F2747', W, .64, 0, .36], i: ['fiore', .8, 22, 0, .4], tp: '#C9CDD2'},
  {r: /coccolino/, t: 'manico', w: 58, h: 92, c: '#7FB2E5', b: [.54, '#1F2F6B', W, .64, 0, .36], i: ['fiore', .8, 22, 0, .4], tp: '#D5D9DE'},
  {r: /^ace /, t: 'manico', w: 58, h: 92, c: '#2F6FD0', b: [.5, W, '#D9263A', .56, 0, .36], n: [.76, 'Igienizzante', W, 0, .5, .8], tp: '#4F86D8'},
  {r: /quasar .*(ammon|ricar)/, t: 'pet', w: 30, h: 104, c: '#F6F7F9', f: [[.4, .62, '#1F2F6B'], [.62, .92, '#1F9A84']], b: [.52, W], n: [.76, 'Vetri', W], tp: '#1F2F6B'},
  {r: /quasar/, t: 'spray', w: 34, h: 104, c: '#F6F7F9', f: [[.5, .94, '#1F66B8'], [.8, .94, '#7FC5F0']], b: [.62, W], n: [.74, 'Vetri', W], tp: '#F6F7F9', gr2: '#1F3F9A'},
  {r: /napisan/, t: 'spray', w: 44, h: 98, c: '#F5E65A', f: [[.34, .4, '#D3263A'], [.84, .94, '#D3263A']], b: [.6, '#1F3F8F', W, .9], n: [.76, 'Sgrassatore', '#1F3F8F'], tp: '#FFFFFF', gr2: '#D3263A'},
  {r: /viakal/, t: 'spray', w: 42, h: 98, c: '#F2F2F5', f: [[.54, .94, '#E8A6C5']], b: [.64, W, '#1F4FA8', .92], n: [.82, 'Bagno', '#C8325A'], tp: '#F5F5F5', gr2: '#1F4FA8'},
  {r: /^smac\b/, t: 'spray', w: 42, h: 98, c: '#C5DB3A', f: [[.5, .94, '#FFFFFF', .1, .9], [.5, .58, '#D3202A', .1, .9]], b: [.68, '#1F1F4F'], n: [.82, 'Sgrassatore', '#D3202A'], tp: '#2A2F8F', gr2: '#D3202A'},
  {r: /nonna papera/, t: 'manico', w: 64, h: 84, c: '#F2CC14', f: [[.46, .72, '#E8932A', .06, .82], [.72, .9, '#5F7A2F', .06, .82]], b: [.59, N, 0, .58, 0, .36], n: [.81, 'Ammoniaca', W, 0, .44, .7], tp: '#1F5A3A'},
  {r: /primia ammon/, t: 'pet', w: 34, h: 98, c: '#F4F4F4', f: [[.42, .88, '#D83F8F'], [.84, .9, '#1F2F6B']], b: [.54, W], n: [.69, 'Ammoniaca', W], tp: '#1F2F6B'},
  {r: /svelto/, t: 'ricarica', w: 66, h: 84, c: '#1F7A3F', f: [[0, .26, '#D9262E']], n: [.13, 'Ricarica 1,7 L', '#F5E11E', 0, .42, .6], b: [.4, N, '#F5E11E', .74], i: ['lime', .72, 32], tp: '#F2F2F2'},
  {r: /milmil/, t: 'ricarica', w: 60, h: 88, c: '#C5B5DC', f: [[.08, .3, '#1F2A5F'], [.42, .64, '#7A5FA8', .1, .9]], b: [.2, W, 0, .56, 0, .36], n: [.53, 'Sapone liquido', W], i: ['iris', .82, 24], tp: '#F2F2F2', sx: 1},
  {r: /wc net/, t: 'wc', c: '#1F6B4A', b: '#D3202A', tp: '#D3202A'},
  {r: /glade/, t: 'scatola', w: 56, h: 76, c: '#4A2F7F', f: [[0, .16, '#F2D01E', .52, 1]], b: [.38, W], n: [.54, 'Lavanda', '#CDBCEB'], i: ['iris', .79, 24]},
  {r: /tenderly/, t: 'rotoli', c: '#1F3F86', c2: '#8CC0E5', b: '#1F3F86'},
  {r: /smart tovagl/, t: 'lastra', w: 74, h: 72, c: '#D3204A', b: [.16, '#2B2B2B', W, .5], n: [.52, 'Merry Christmas', W], d: 9},
  {r: /primia vaschett/, t: 'alluminio', c: '#8FA82A', b: '#A82A3A'},
  {r: /dolorelax|\bdm cerott/, t: 'scatola', w: 60, h: 82, d: 8, c: '#E8432E', f: [[0, .22, '#FFFFFF'], [.22, .5, '#F2A21E'], [.64, .68, '#1F2F6B']], b: [.11, '#C8202F', 0, .95, 'Dolorelax'], n: [.8, 'Cerotti', W], cerchio: [.44, '#1F6FC0', '#F2C81E']},
  {r: /mustela/, t: 'scatola', w: 36, h: 90, d: 11, c: '#F7F9F7', f: [[.08, .26, '#1F4FA8', .1, .9], [.9, 1, '#7FC5EA']], b: [.17, W], n: [.38, 'Hydra Bébé', '#1F4FA8'], i: ['avocado', .66, 24]}
];
const trova = n => S.find(s => s.r.test(n));
// ---- pezzi del disegno
const targa = (x, y, w, h, c) => `<rect x="${f1(x - w / 2)}" y="${f1(y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(Math.min(h / 2, 7))}" fill="${c}"/>`;
function fronte(s, x, y, w, h, it, k) {
  const Y = a => y + a * h, X = a => x + a * w, fascia = ([a, b, c, x0 = 0, x1 = 1]) => `<rect x="${f1(X(x0))}" y="${f1(Y(a))}" width="${f1((x1 - x0) * w)}" height="${f1((b - a) * h)}" fill="${c}"/>`;
  let o = `<rect x="${f1(x - 3)}" y="${f1(y - 3)}" width="${f1(w + 6)}" height="${f1(h + 6)}" fill="${s.c}"/>`;
  if (s.gr) o += ritaglio(x, y, w, h, s.c, H.CIBI.sparsi(s.gr, 3, 5, w, h, .55, 11));
  if (s.diag) o += p_(`M${f1(X(.62))} ${y - 3}H${x + w + 3}V${y + h + 3}H${f1(X(.38))}z`, s.diag);
  o += (s.f || []).map(fascia).join('');
  for (const [a, b] of s.q || []) { const l = w / 12; for (let i = 0; i < 12; i++) for (let j = 0, n = Math.max(1, Math.round((b - a) * h / l)); j < n; j++) if ((i + j) % 2) o += `<rect x="${f1(x + i * l)}" y="${f1(Y(a) + j * l)}" width="${f1(l)}" height="${f1(l)}" fill="#fff" opacity=".85"/>` }
  if (s.v) {
    const [a, b, c, d] = s.v, vw = (c - a) * w, vh = (d - b) * h, q = s.k || k || 'penna', C = H.CIBI;
    const dentro = q === 'spaghetti' ? Array.from({length: Math.ceil(vh / 34)}, (_, i) => C.g(vw / 2, 16 + i * 34, 1, 0, C.pezzo(q))).join('') : q === 'hamburger' ? C.g(vw / 2, vh * .16, 1.15, 0, C.pezzo(q)) + C.g(vw / 2, vh * .87, 1.15, 0, C.pezzo(q)) : q === 'speck' ? [0, 1, 2, 3, 4, 5].map(i => C.g(vw * (.08 + i * .17), vh / 2, 1.5, -72, C.pezzo(q))).join('') : q === 'crudo' ? [0, 1, 2].map(i => C.g(8 + i * 13, vh / 2, 1.05, -70, C.pezzo(q))).join('') : q === 'pagnotta' ? [0, 1, 2].map(i => C.g(vw * (.18 + i * .32), vh * .55, .72, 0, C.pezzo(q))).join('') : q === 'puccia' || q === 'pinsa' ? C.g(vw / 2, vh * .55, vw / 46, q === 'pinsa' ? 0 : 0, C.pezzo(q)) : q === 'fettaPane' || q === 'bruschetta' ? [2, 1, 0].map(i => C.g(vw * (.24 + i * .2), vh * .55, vh / 38, 0, C.pezzo(q))).join('') : s.fig ? C.g(vw / 2, vh / 2, 1.25, 0, C.pezzo(q)) : C.sparsi(q, 4, 5, vw, vh, .5, 12);
    o += ritaglio(X(a), Y(b), vw, vh, '#f7efdc', dentro) + `<rect x="${f1(X(a))}" y="${f1(Y(b))}" width="${f1(vw)}" height="${f1(vh)}" fill="none" stroke="#3b2a20" stroke-opacity=".35" stroke-width=".8"/>`;
  }
  o += (s.f2 || []).map(fascia).join('');
  if (s.ov) o += `<ellipse cx="${f1(X(.5))}" cy="${f1(Y(s.ov[0] + .04))}" rx="${f1(w * .42)}" ry="${f1(h * (s.ov[2] || .2))}" fill="${s.ov[1]}"/>`;
  if (s.cerchio) o += `<circle cx="${f1(X(.5))}" cy="${f1(Y(s.cerchio[0]))}" r="${f1(w * .22)}" fill="${s.cerchio[1]}"/><circle cx="${f1(X(.5))}" cy="${f1(Y(s.cerchio[0]))}" r="${f1(w * .1)}" fill="${s.cerchio[2]}"/>`;
  for (const i of [s.i, s.i2, s.i3, s.i4]) if (i) { const cx = X(i[4] ?? .5), cy = Y(i[1]); if (i[3]) o += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(i[2] * .66)}" fill="${i[3]}"/>`; o += extra(i[0] || k, cx, cy, i[2]) }
  if (s.goccia) { const cx = X(.5), cy = Y(.64); o += p_(`M${cx} ${cy - 13}C${cx - 13} ${cy + 2} ${cx - 9} ${cy + 12} ${cx} ${cy + 12}z`, s.goccia[0]) + p_(`M${cx} ${cy - 13}C${cx + 13} ${cy + 2} ${cx + 9} ${cy + 12} ${cx} ${cy + 12}z`, s.goccia[1]) + p_(`M${cx} ${cy - 13}C${cx - 13} ${cy + 2} ${cx - 9} ${cy + 12} ${cx} ${cy + 12}C${cx + 9} ${cy + 12} ${cx + 13} ${cy + 2} ${cx} ${cy - 13}z`, 'none', 'stroke="#fff" stroke-width="1.500"') }
  const testo = (yc, t, c, tg, xc, lw, max) => { const cw = lw * w, ch = Math.min(h * .17, cw * .42, 15); return (tg ? targa(X(xc), Y(yc), cw, ch + 2, tg) : '') + scritta(t, X(xc), Y(yc), cw - (tg ? 5 : 2), ch, c, max) };
  if (s.n) o += testo(s.n[0], s.n[1] || nome(it.name), s.n[2], s.n[3], s.n[4] ?? .5, s.n[5] || .94, 10);
  if (s.n2) o += testo(s.n2[0], s.n2[1], s.n2[2], 0, .5, .94, 9);
  if (s.n3) o += testo(...s.n3, 10);
  if (s.b) o += testo(s.b[0], s.b[4] || String(it.brand || '').replace(/\s*\(.*/, ''), s.b[1], s.b[2], s.b[5] ?? .5, s.b[3] || .94, 13);
  return o;
}
const nome = n => String(n).replace(/\bn\.?\s*\d+.*/i, '').replace(/\(.*/, '').split(' ').slice(0, 2).join(' ').replace(/ (in|di|al|alla|e|con|da)$/i, '');
// figure che non sono tra i cibi
function extra(k, x, y, w) {
  const z = w / 40, G = t => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(z * 100) / 100})">${t}</g>`, petali = (n, c, a, b, d) => Array.from({length: n}, (_, i) => `<ellipse transform="rotate(${f1(i * 360 / n)})" cy="-${d}" rx="${a}" ry="${b}" fill="${c}"/>`).join('');
  if (k === 'panino') return G(p_('M-20 -3C-20 -17 20 -17 20 -3z', '#e3a04a', bordo('#e3a04a')) + p_('M-22 -3q5 7 11 1q5 7 11 0q5 7 11 0q6 6 11 -1v5h-44z', '#f0a3ac', bordo('#f0a3ac')) + p_('M-19 4H19V8Q19 13 13 13H-13Q-19 13-19 8z', '#d9923c', bordo('#d9923c')));
  if (k === 'chicchi') return G([[-8, -14, 20], [5, -13, -25], [-13, -4, -15], [0, -3, 35], [12, -4, 10], [-7, 6, 5], [6, 7, -30], [-13, 15, 30], [1, 16, -10], [13, 15, 20]].map(([a, b, c]) => `<g transform="translate(${a} ${b}) rotate(${c})">` + p_('M-5 -4Q0 -7 5 -4L4 4Q0 6.500 -4 4z', '#f8c81c', bordo('#e0a512')) + '</g>').join(''));
  if (k === 'girasole') return G(petali(12, '#f7b81e', 4, 8, 12) + '<circle r="9" fill="#5a321a"/>');
  if (k === 'fiore') return G(`<g transform="translate(-10 4)">${petali(5, '#5f93d8', 4.5, 6, 6)}<circle r="3.500" fill="#fff"/></g><g transform="translate(10 -3) scale(1.100)">${petali(5, '#8fb8ec', 4.5, 6, 6)}<circle r="3.500" fill="#f7e08c"/></g>`);
  if (k === 'iris') return G('<path d="M0 18V2" stroke="#4c8a3a" stroke-width="2.500"/>' + p_('M0 4C-14 4-18 -4-14 -10C-8 -10-3 -5 0 0C3 -5 8 -10 14 -10C18 -4 14 4 0 4z', '#7a4fb5', bordo('#7a4fb5')) + p_('M0 0C-7 -6-6 -16 0 -19C6 -16 7 -6 0 0z', '#9a72d0', bordo('#9a72d0')) + '<path d="M0 1v-6" stroke="#f2cf3a" stroke-width="2.500" stroke-linecap="round"/>');
  if (k === 'uvaBianca') return `<g>${H.CIBI.figura('uva', x, y, w * 1.4).replace(/#[0-9a-f]{6}/gi, c => /^#6a3a72$/i.test(c) ? '#b9cf5a' : c)}</g>`;
  return H.CIBI.figura(k, x, y, w);
}
const taglio = (id, d, t) => `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${t}</g>`;
const R = (x, y, w, h, r, c) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${r}" fill="${c}" ${H.BORDO}/>`;
const cap = (x, y, w, h, c, r = 2) => R(x, y, w, h, r, c) + `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${r}" fill="url(#csC)"/>`;
function sagoma(t, w, h) { // contorni, appoggiati a y=126 e centrati a x=50
  const x = 50 - w / 2, y = 126 - h, X = 50 + w / 2;
  switch (t) {
    case 'busta': case 'zip': { const a = Math.min(12, h * .16); return `M${x + 2} ${y}H${X - 2}q-1 ${f1(a * .5)} 1 ${f1(a)}q3 ${f1(h * .4)} 1 ${f1(h - a - 5)}q-1 5-5 5H${x + 5}q-4 0-5-5q-2 -${f1(h * .4)} 1 -${f1(h - a - 5)}q2 -${f1(a * .5)} 1 -${f1(a)}z` }
    case 'lastra': return `M${x + 4} ${y}H${X - 4}q4 0 4 4V122q0 4-4 4H${x + 4}q-4 0-4-4V${y + 4}q0-4 4-4z`;
    case 'pet': return `M43 ${y + 7}V${f1(y + h * .13)}C43 ${f1(y + h * .24)} ${x} ${f1(y + h * .22)} ${x} ${f1(y + h * .38)}V122q0 4 4 4H${X - 4}q4 0 4-4V${f1(y + h * .38)}C${X} ${f1(y + h * .22)} 57 ${f1(y + h * .24)} 57 ${f1(y + h * .13)}V${y + 7}z`;
    case 'latte': return `M41 ${y + 9}V${f1(y + h * .17)}C41 ${f1(y + h * .27)} ${x} ${f1(y + h * .25)} ${x} ${f1(y + h * .4)}V121q0 5 5 5H${X - 5}q5 0 5-5V${f1(y + h * .4)}C${X} ${f1(y + h * .25)} 59 ${f1(y + h * .27)} 59 ${f1(y + h * .17)}V${y + 9}z`;
    case 'vetro': return `M${x + 3} ${y + 8}H${X - 3}q3 3 3 7V120q0 6-6 6H${x + 6}q-6 0-6-6V${y + 15}q0-4 3-7z`;
    case 'flacone': { const Y = v => f1(y + v * h); return `M42 ${Y(.19)}H58L${X - 7} ${Y(.225)}L${X} ${Y(.28)}V${Y(.42)}L${X - 4} ${Y(.46)}V${Y(.785)}L${X} ${Y(.82)}V${Y(.95)}L${X - 6} 126H${x + 6}L${x} ${Y(.95)}V${Y(.82)}L${x + 4} ${Y(.785)}V${Y(.46)}L${x} ${Y(.42)}V${Y(.28)}L${x + 7} ${Y(.225)}z` }
    case 'pouch': return `M${x + 9} ${y + 16}H${X - 9}L${X} 118q0 8-8 8H${x + 8}q-8 0-8-8z`;
    case 'gel': return `M${x + 9} ${y + 6}q0-6 6-6H${X - 15}q6 0 6 6L${X - 4} ${f1(y + h * .4)}Q${X} ${f1(y + h * .55)} ${X} ${f1(y + h * .7)}V120q0 6-6 6H${x + 6}q-6 0-6-6V${f1(y + h * .7)}Q${x} ${f1(y + h * .55)} ${x + 4} ${f1(y + h * .4)}z`;
    case 'spray': return `M44 ${f1(y + h * .22)}H56V${f1(y + h * .3)}Q${X} ${f1(y + h * .36)} ${X} ${f1(y + h * .48)}V121q0 5-5 5H${x + 5}q-5 0-5-5V${f1(y + h * .48)}Q${x} ${f1(y + h * .36)} 44 ${f1(y + h * .3)}z`;
    case 'manico': return `M${f1(x + w * .22)} ${y + 12}H${f1(x + w * .62)}Q${X} ${y + 14} ${X} ${f1(y + h * .4)}V119q0 7-7 7H${x + 7}q-7 0-7-7V${f1(y + h * .36)}Q${x} ${y + 18} ${f1(x + w * .22)} ${y + 12}zM${f1(X - w * .2)} ${f1(y + h * .3)}q-6 1-6 8v${f1(h * .2)}q0 6 5 6t6-6v-${f1(h * .18)}q0-6-5-8z`;
    case 'ricarica': return `M${x + 4} ${y}H${X - 4}q4 0 4 4L${X + 1} 119q0 7-7 7H${x + 6}q-7 0-7-7L${x} ${y + 4}q0-4 4-4z`;
    case 'tubo': return `M${x} ${y}H${X}L${X - 4} 112H${x + 4}z`;
  }
}
const scuro = c => H.CIBI.scuro ? H.CIBI.scuro(c, .7) : c;
function scatola(s, it, k) { // con fianco in prospettiva
  const {w, h} = s, d = s.d || 14, u = d * .5, x = 50 - w / 2 - d / 2, y = 126 - h, lato = `M${x + w} ${y}l${d} ${-u}v${h}l${-d} ${u}z`, sopra = `M${x} ${y}l${d} ${-u}h${w}l${-d} ${u}z`, fr = `M${x} ${y}h${w}v${h}h${-w}z`;
  const cl = (s.f || []).filter(f => (f[4] ?? 1) === 1 && !f[3]).map(([a, b, c]) => p_(`M${x + w} ${f1(y + a * h)}l${d} ${-u}v${f1((b - a) * h)}l${-d} ${u}z`, c)).join(''), alto = (s.f || []).find(f => f[0] === 0 && !f[3] && (f[4] ?? 1) === 1);
  return ombra(w + d) + p_(lato, s.diag || s.c) + cl + p_(lato, '#000', 'opacity=".26"') + p_(sopra, alto ? alto[2] : s.c) + p_(sopra, '#fff', 'opacity=".3"') + taglio(`cf${w}_${h}_${d}`, fr, fronte(s, x, y, w, h, it, k)) + p_(fr, 'none', H.BORDO) + p_(lato, 'none', H.BORDO) + p_(sopra, 'none', H.BORDO);
}
const vaso = (x, z, s, t, n) => `<g transform="translate(${x} ${f1(126 - 126 * z)}) scale(${z})">` + p_('M26 78h48l-6 45q-1 3-4 3h-28q-3 0-4-3z', s.c) + (s.fa ? p_('M27.500 90h45l-3.500 26h-38z', s.fa) : '') + (t ? scritta(t, 50, 98, 38, 11, s.b, 9) : '') + (s.i && n !== 0 ? `<circle cx="50" cy="111" r="9.500" fill="#fff"/>` + extra(s.i, 50, 111, 15) : '') + p_('M26 78h48l-6 45q-1 3-4 3h-28q-3 0-4-3z', 'url(#csC)') + `<ellipse cx="50" cy="77" rx="26" ry="5.500" fill="#eef0f0" ${H.BORDO}/><ellipse cx="50" cy="76.500" rx="23" ry="4" fill="${s.cop}"/></g>`;
function disegna(s, it, k) {
  const C = H.CIBI, m = String(it.brand || '').replace(/\s*\(.*/, '');
  if (s.lunga && s.lunga.test(String(it.name).toLowerCase())) s = {...s, w: 30, h: 104, v: [.24, .46, .76, .82]}, k = 'spaghetti';
  const x = 50 - (s.w || 0) / 2, y = 126 - (s.h || 0);
  switch (s.t) {
    case 'scatola': return scatola(s, it, k);
    case 'duelatte': { const q = 50 - s.w / 2 - s.d / 2, tondo = (a, b, g) => `<path d="M${f1(a)} ${b}a10 3.500 0 0 ${g} 20 0z" fill="#2f3336" ${H.BORDO}/>`, due = (b, g) => tondo(q + s.w * .13, b, g) + tondo(q + s.w * .87 - 20, b, g); return scatola(s, it, k) + due(126 - s.h, 1) + due(126, 0) }
    case 'vaschetta': return H.vaschetta(s.k || k || 'cotto', m, s.et, {fette: s.fette, s: s.s, passo: s.passo, testo: N});
    case 'spicchio': return null;
    case 'panetto': { const g = scatola({w: 72, h: 28, d: 20, c: s.c, n: s.n, f: [[0, 1, s.est, 0, .14], [0, 1, s.est, .86, 1]], b: m ? [.24, s.n[2], 0, .6] : 0}, it, k); return m ? g.replace('zz', '') : g }
    case 'brick': return scatola({...s, d: 14}, it, k) + R(50 - 8, y - 11, 12, 7, 1.5, '#1F2F6B');
    case 'latta': case 'lattina': {
      const e = s.w * .11, d = `M${x} ${y}V${124 - e}a${s.w / 2} ${f1(e)} 0 0 0 ${s.w} 0V${y}z`, met = s.tp || '#d5d5d1';
      return ombra(s.w) + taglio(`cl${s.w}_${s.h}`, d, fronte(s, x, y + e * .6, s.w, s.h - e, it, k)) + p_(d, 'url(#csC)') + (s.tp ? cap(x - 1.5, y - 5, s.w + 3, 9, s.tp) : `<path d="M${x} ${y}a${s.w / 2} ${f1(e)} 0 0 0 ${s.w} 0" fill="none" stroke="#c9c9c4" stroke-width="3"/>`) + `<ellipse cx="50" cy="${y - (s.tp ? 5 : 0)}" rx="${s.w / 2 + (s.tp ? 1.5 : 0)}" ry="${f1(e)}" fill="${met}" ${H.BORDO}/><ellipse cx="50" cy="${y - (s.tp ? 5 : 0)}" rx="${s.w / 2 - 4}" ry="${f1(e - 1.6)}" fill="#000" opacity=".1"/>`;
    }
    case 'vasetto': return ombra(54) + vaso(-10, 1.2, s, m);
    case 'coppia': return ombra(84) + vaso(-15, .95, s, '', 0) + vaso(20, .95, s, '', 0) + R(16, 88, 68, 27, 2, s.man) + (s.righe ? `<rect x="16.500" y="109" width="67" height="5.500" fill="${s.righe}"/>` : '') + scritta(s.n[0], s.i ? 42 : 50, 100, s.i ? 42 : 64, 17, s.n[1], 12) + (s.i ? extra(s.i, 73, 99, 16) : '');
    case 'cluster': { const fl = (a, b) => `<g transform="translate(${a} ${b})">` + p_('M4 8Q0 12 0 18V44H18V18Q18 12 14 8z', '#fbfbfb') + p_('M4 8Q0 12 0 18V44H18V18Q18 12 14 8z', 'url(#csC)') + cap(3, 0, 12, 9, s.tp) + '</g>', n = H.quanti(it) || 6, L = [[16, 54], [40, 54], [64, 54], [12, 64], [36, 64], [60, 64]].slice(-Math.min(n, 6)); return ombra(80) + L.map(a => fl(...a)).join('') + scatola({...s, w: 74, h: 42, d: 10}, it, k) }
    case 'manica': { const la = a => `<rect x="${a}" y="66" width="28" height="60" fill="#cfcfcb" ${H.BORDO}/><ellipse cx="${a + 14}" cy="66" rx="14" ry="3.500" fill="#e6e6e2" ${H.BORDO}/><path d="M${a} 126a14 3 0 0 0 28 0" fill="#bdbdb8" ${H.BORDO}/>`; return ombra(88) + [6, 35, 64].map(la).join('') + `<rect x="5" y="73" width="88" height="46" fill="${s.c}"/><rect x="52" y="73" width="41" height="46" fill="${s.c2}"/><circle cx="30" cy="96" r="17" fill="#fff"/>` + scritta(s.n[0], 30, 96, 29, 16, s.n[1], 11) + `<rect x="60" y="78" width="24" height="33" rx="2" fill="${s.l}" ${H.BORDO}/>` + scritta(m, 72, 88, 22, 12, W, 8) + extra('pomodoro', 72, 102, 11) + `<rect x="5" y="73" width="88" height="46" fill="none" ${H.BORDO}/>` }
    case 'gelato': { const d = 'M17 70h66l-6 50q-1 5-5 5h-44q-4 0-5-5z'; return ombra(66) + p_(d, s.c) + `<circle cx="50" cy="106" r="15" fill="#fff"/>` + C.g(50, 105, .62, 0, C.pezzo('gelato', s.g)) + scritta(m, 50, 83, 56, 15, s.b, 11) + p_(d, 'url(#csC)') + cap(14, 57, 72, 12, s.cop) + `<rect x="14" y="65" width="72" height="4" fill="${s.an}"/><ellipse cx="50" cy="57" rx="36" ry="7.500" fill="${s.cop}" ${H.BORDO}/><ellipse cx="50" cy="57" rx="29" ry="5" fill="${s.an}" opacity=".55"/>` }
    case 'trapezio': { const d = 'M20 58H80L92 126H8z'; return ombra(88) + `<path d="M34 58q16-24 32 0" fill="none" stroke="#4A2E26" stroke-width="4"/>` + p_(d, s.c) + p_('M34 58H66L71 126H29z', s.man) + scritta(m, 50, 70, 32, 16, s.b, 10) + H.mini(H.panettone(true, '#a8743c', ''), 31, 78, .38) + p_(d, 'none', H.BORDO) }
    case 'cubetti': { const cu = (a, b) => { const q = [0, 1, 2, 3, 4, 5].map(i => `<rect x="${a + i * 6}" y="${b}" width="3" height="30" fill="#F2D21B" opacity=".8"/><rect x="${a}" y="${b + i * 5}" width="36" height="2" fill="#A9BBD6" opacity=".9"/>`).join(''); return p_(`M${a + 36} ${b}l11-6v30l-11 6z`, '#d9d3b8') + p_(`M${a} ${b}l11-6h36l-11 6z`, '#fbf8e8') + `<rect x="${a}" y="${b}" width="36" height="30" fill="#F4F1DC"/>` + q + p_(`M${a} ${b}h36v30h-36zM${a + 36} ${b}l11-6v30l-11 6zM${a} ${b}l11-6h36l-11 6`, 'none', H.BORDO) }; return ombra(60) + cu(26, 96) + cu(26, 65) + R(28, 104, 32, 13, 2, '#fff') + scritta(m, 44, 110.5, 30, 12, '#2B3A78', 9) }
    case 'rotoli': return H.rotoli(m, s);
    case 'alluminio': { const v = i => p_(`M10 ${72 + i * 8}h80l-7 16h-66z`, '#cfd2d5', H.BORDO); return ombra(82) + [4, 3, 2, 1, 0].map(v).join('') + `<path d="M10 72h80" stroke="#f3f4f5" stroke-width="3"/><rect x="29" y="64" width="42" height="58" fill="${s.c}" ${H.BORDO}/>` + targa(50, 76, 34, 11, s.b) + scritta(m, 50, 76, 30, 10, W, 9) + scritta('6 vaschette', 50, 96, 38, 22, W, 10) + '<rect x="29" y="110" width="42" height="5" fill="#1F2F6B"/>' }
    case 'wc': { const f = a => `<g transform="translate(${a} 0)">` + p_('M14 126h22q5 0 5-5V78q0-10-8-13V48l9-14-7-5-11 17v19q-15 4-15 15v41q0 5 5 5z', s.c) + p_('M35 29l7 5 5-9-6-4z', s.tp) + R(11, 84, 28, 26, 3, '#fff') + scritta(m, 25, 97, 26, 24, s.b, 11) + p_('M14 126h22q5 0 5-5V78q0-10-8-13V48l9-14-7-5-11 17v19q-15 4-15 15v41q0 5 5 5z', 'url(#csC)') + '</g>'; return ombra(76) + f(2) + f(42) + R(20, 66, 58, 11, 2, '#F2D81E') + scritta('2 pezzi', 49, 71.5, 54, 10, N, 8) }
  }
  const d = sagoma(s.t, s.w, s.h), id = `cp${s.t}${s.w}_${s.h}`, mostra = s.t === 'manico' ? taglio(id, d, '').replace('<path d', '<path clip-rule="evenodd" d') : '';
  let o = ombra(s.w) + (s.t === 'manico' ? mostra.replace('"></g>', `">${fronte(s, x, y, s.w, s.h, it, k)}</g>`) : taglio(id, d, fronte(s, x, y, s.w, s.h, it, k))) + p_(d, 'url(#csC)', 'fill-rule="evenodd"');
  const tp = s.tp || '#f4f4f2';
  if (s.t === 'busta') o += `<path d="M${x + 4} ${y + 4.500}H${x + s.w - 4}" stroke="#000" stroke-opacity=".18" stroke-width="1" stroke-dasharray="2 2"/>`;
  if (s.t === 'zip') o += `<path d="M${x + 4} ${y + 9}H${x + s.w - 4}" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>`;
  if (s.t === 'pet') o += s.alto ? cap(42, y - 1, 16, s.h * .15, tp) : cap(41.5, y, 17, 9, tp);
  if (s.bolle) o += [[42, 62], [56, 58], [46, 54], [54, 117], [44, 114]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.600" fill="#fff" stroke="#9fb8b5" stroke-width=".5"/>`).join('');
  if (s.t === 'flacone') o += cap(41, y, 18, s.h * .2, tp, 2);
  if (s.t === 'latte') o += cap(39.5, y, 21, 11, tp);
  if (s.t === 'vetro') o += cap(x + 1, y - 3, s.w - 2, 12, tp, 2.5);
  if (s.t === 'pouch') o += R(45, y + 9, 10, 8, 0, '#eee') + cap(40, y - 1, 20, 11, tp, 3);
  if (s.t === 'manico') o += cap(x + s.w * .24, y, s.w * .36, 14, tp);
  if (s.t === 'tubo') o += R(x - 1, y - 1, s.w + 2, 7, 0, '#fff') + (s.largo ? cap(x + 2, 111, s.w - 4, 14, tp) : cap(43, 111, 14, 14, tp));
  if (s.t === 'ricarica') o += cap(s.sx ? x + 4 : x + 6, y - 8, 12, 9, tp) + R(x + s.w - 21, y + 6, 14, 7, 3.5, 'var(--bg)');
  if (s.t === 'spray') { const q = `M43 ${f1(y + s.h * .23)}V${f1(y + s.h * .13)}H27V${y + 1}H57Q66 ${y + 1} 66 ${y + 11}V${f1(y + s.h * .23)}z`; o += p_(`M36 ${f1(y + s.h * .12)}l-6 14 4 2 9-13z`, s.gr2, H.BORDO) + p_(q, tp) + p_(q, 'url(#csC)') }
  return o;
}
S.forEach(s => { if (s.t === 'tubo') { s.w = 34; s.h = 98 } });
return {trova, disegna};
};
