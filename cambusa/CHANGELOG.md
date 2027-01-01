# Novità

## 0.5.2

- Nuove parole nelle schede: Aperto, Finito, Sprecato. "Sprecato" vale solo per il cibo non consumato (scaduto o andato a male).
- Jarvis: "ho buttato la bottiglia vuota" conta come finito, non come spreco.
- Dopo un aggiornamento Cambusa sul telefono si ricarica da sola e non mostra più la versione vecchia.
- Temi sale nel menu, sotto Consumi.

## 0.5.1

- Nuova sezione Temi: Smeraldo (standard), Laguna, Palcoscenico, Velluto, Miele e Torii, in chiaro e scuro. La scelta resta sul dispositivo.
- Anche i mobili della cucina seguono il tema.
- Gli stessi temi anche in Spesa, dal pulsante con la tavolozza in alto.

## 0.5.0

- Cambusa si installa come app sul telefono, con la sua icona e a schermo intero (porta 8767, chiave propria).
- Da quell'app restano bloccati backup, ripristino, foto e scontrini: si usano da Home Assistant.
- Tolta la pagina pubblica `/app/` con la sola icona.

## 0.4.4

- Connettore: cambusa_consuma accetta "pezzi" (bustine, capsule, vasetti, lavaggi, uova) e aggiorna il "ne restano N" nel formato; a zero segna finito.
- Se il prodotto ha un consumo ricorrente attivo non scala due volte e dice quanti ne restano.
- Se non si sa quanti pezzi restano, risponde che va chiesto.
- Icona di Cambusa per il telefono, che apre la dispensa nell'app di Home Assistant.
- L'icona di Spesa ha un nome di file nuovo, così i telefoni si accorgono che è cambiata.

## 0.4.3

- Icona di Spesa: una spunta gialla, come la bottiglia nell'icona di Cambusa.

## 0.4.2

- Icone nuove: lista puntata su verde scuro per Spesa, mobile della dispensa per Cambusa.

## 0.4.1

- App Spesa con la stessa grafica di Cambusa: palette verde, schede per reparto, barra di avanzamento, tema scuro.
- Spesa riconosce reparto e icona dal nome anche senza rete, con molte parole in più; lo stesso vale per l'aggiunta a mano in Cambusa.
- Nuovi disegni in Cambusa per sacchi, alluminio e dentifricio.
- Icone verdi per Cambusa e Spesa; corretto il logo tagliato.

## 0.4.0

- Sul telefono una versione semplice, con menu laterale e barra in basso: Home, Cerca, Lista e "+" per aggiungere a mano.
- Home: cosa scade entro 3 giorni, cosa portare su da garage e cantina, scorte di acqua, latte, tè e limoni.
- "Portato su" sposta la confezione in casa; una cassa d'acqua diventa bottiglie.
- Cucina, garage e cantina ridisegnati in stile illustrato, con i prodotti registrati sui ripiani.
- Consumi: nuova schermata per impostare, regolare o mettere in pausa i consumi ricorrenti.
- I consumi passano da soli alla confezione successiva già in casa e rispettano le correzioni fatte a mano.
- Nuova palette verde, anche nella versione completa.

## 0.3.8

- Disegnate sette confezioni nuove: mozzarella Vallelata, Fiordifrutta pesca, zucchero Zefiro, mais Bonduelle, farina Caputo, Acchiappacolore e Listerine.

## 0.3.7

- Disegnata la mozzarella senza lattosio Primia.

## 0.3.6

- Disegnate 15 confezioni nuove, fra cui pasta fresca Piccinini e Rana, kefir Teddi, ricottine, stinco, patè, gallette e bruschetta.
- Nuovi cibi riconosciuti: passatelli, gallette e bruschette.

## 0.3.5

- Disegnate le confezioni dello speck Senfter e dello speck Recla, con le fette a vista.

## 0.3.4

- Nuovo stile dei disegni: colori pieni, contorno e ombre nette.
- Le confezioni più comuni hanno forma, colori e fasce simili a quelle vere; si riconoscono da marca e nome.
- Acqua Flavia: naturale rosa in bottiglia quadrata, frizzante azzurra in bottiglia tonda.

## 0.3.3

- Acqua: la naturale è azzurra, la frizzante è verde con le bollicine, e la confezione lo dice.
- Latte Granarolo disegnato in bottiglia, azzurro come la marca.

## 0.3.2

- Zoom degli spazi: ogni cibo è disegnato per quello che è (carote, limoni, porri, salumi, formati di pasta, biscotti, pane…), sciolto o dentro la sua confezione.
- Uova, limoni e zucchine seguono il numero che resta, se è scritto nel formato.
- Corretta la scritta dei prodotti scaduti, che nello zoom usciva dal suo spazio.

## 0.3.1

- Tolte le foto delle etichette: le bottiglie hanno l'etichetta disegnata con marca e nome.

## 0.3.0

- Casa: in cima alla Dispensa c'è il prospetto della cucina, con garage e cantina. Mostra dove sono i prodotti e colora quelli da consumare.
- Tocca uno spazio per aprirlo: ogni prodotto è un oggetto in rilievo sul ripiano, con nome, scadenza e categoria.
- Vini, birre e liquori possono avere l'etichetta vera: si aggiunge dalla scheda della bottiglia, ritagliando una foto, o caricando un file di etichette. Non usa credito API.
- Tre nuove posizioni: Pasta e riso, Farine e torte, Acqua latte e bevande.
- Le etichette sono comprese nel backup; ripristinare un backup più vecchio non le cancella.

## 0.2.7

- Tolta la sezione Ricette: Cambusa non usa più credito API per proporle.

## 0.2.6

- Ricette, foto e scontrini: le risposte di Claude non vengono più tagliate a metà (il limite era troppo basso per i modelli recenti).
- Se qualcosa non va, l'app mostra il motivo vero: credito finito, chiave non valida, modello non disponibile.
- Ricette: i prodotti già scaduti non vengono più proposti come ingredienti.

## 0.2.5

- Avviso quando il telefono non è collegato a casa: dice a che ora risalgono i dati e che le modifiche non vengono salvate.
  Le modifiche fatte senza collegamento vengono rifiutate subito; al ritorno della rete la dispensa si aggiorna da sola.

## 0.2.4

- Icone per tipo di prodotto (18, solo linea) nelle schede, nella ricerca, nelle abitudini e nell'app Spesa.
- Nuovi filtri per tipo sopra l'elenco dei prodotti, da combinare con quelli per posizione.
- "Bevande" si divide da sola in bevande, tè/caffè/infusi e vino/alcolici: i dati non cambiano.
- Spesa: passata, pelati, sughi e pesto vanno nel reparto Dispensa, non più in Frutta e verdura.

## 0.2.3

- Due nuove posizioni per gli alcolici: **Cantinetta casa** e **Cantinetta cantina**, nei filtri, nelle schede,
  nella Tabella, nella lettura delle foto e nel connettore MCP.
- Una posizione sconosciuta ora compare con il suo nome, non più come "Dispensa salato".
- Nuova spesa: il pulsante "Salva" non compare più quando non c'è niente da salvare.

## 0.2.2

- App Spesa: ora si può installare come app anche dietro il login di Cloudflare Access
  (il manifest viene richiesto insieme al login).

## 0.2.1

- App Spesa: se la chiave è sbagliata ora compare "Chiave non valida"; si può incollare anche il link intero.
- Nuovo pulsante **Ripristina backup** nella vista Tabella: sostituisce tutti i dati con quelli di un file di
  backup, dopo aver salvato una copia di sicurezza dei dati attuali.

## 0.2.0

- Nuova app **Spesa** per i telefoni (porta `8766`): lista della spesa in stile Keep, con prodotti
  raggruppati per reparto, spunta con un tocco, scorrimento a sinistra per eliminare, modifica di
  nome, nota e reparto, funzionamento offline e sincronizzazione automatica con Cambusa.
- La stessa app è raggiungibile anche dentro Home Assistant all'indirizzo `spesa/` di Cambusa.
- Nuova opzione **Chiave dell'app Spesa** (generata in automatico se vuota).

## 0.1.0

- Prima versione: l'app della dispensa portata in Home Assistant, con database locale,
  importazione del backup, Claude per foto/scontrini/ricette e connettore MCP per Claude e Assist.
- Le abitudini giornaliere ora le scala il server.
