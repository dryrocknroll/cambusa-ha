# Cambusa

La dispensa di casa dentro Home Assistant.

## Primo avvio

Apri **Cambusa** dalla barra laterale. Se il database è vuoto compare in basso il pulsante
**Importa backup**: scegli il file `.json` della dispensa per caricare tutti i prodotti.

## Configurazione

- **Chiave API di Claude**: serve per leggere foto e scontrini. La crei su
  [console.anthropic.com](https://console.anthropic.com). Senza chiave l'app funziona lo stesso,
  ma solo con l'inserimento a mano.
- **Modello / Modello veloce**: lasciali come sono, salvo indicazioni diverse.
- **Token del connettore MCP**: lascialo vuoto. All'avvio Cambusa ne genera uno e lo scrive nel **Registro**.

## Connettore MCP

Sulla porta `8765` Cambusa espone un connettore MCP per Claude e per Assist:

```
http://<IP di Home Assistant>:8765/mcp/<token>
```

Il token è nel registro dell'app. Chi conosce questo indirizzo può leggere e modificare la dispensa:
non condividerlo.

## Abitudini giornaliere

Le abitudini (tè, camomilla, detersivi…) vengono scalate dal server ogni giorno, anche se nessuno apre l'app.

## App Spesa (telefoni)

Sulla porta `8766` Cambusa pubblica la lista della spesa in versione telefono:
prodotti divisi per reparto, spunta con un tocco, scorri a sinistra per eliminare, ⋯ per modificare.
Funziona anche senza rete: le modifiche partono appena il telefono torna online.

Per collegare un telefono apri l'indirizzo che trovi nel **Registro** alla riga "App Spesa":

```
http://<IP di Home Assistant>:8766/?k=<chiave>
```

La chiave resta salvata sul telefono. Poi installa l'app sulla schermata Home:

- **Android (Chrome)**: menu ⋮ → *Aggiungi a schermata Home* / *Installa app*.
- **iPhone (Safari)**: pulsante Condividi → *Aggiungi alla schermata Home*. Al primo avvio
  dall'icona l'app può chiedere di nuovo la chiave: incollala una volta sola.

L'installazione come app e il funzionamento offline richiedono HTTPS, quindi un accesso da fuori
casa tramite tunnel (per esempio Cloudflare Tunnel con Cloudflare Access davanti). Non aprire la
porta `8766` direttamente su internet. Chi conosce la chiave può modificare la lista: non condividerla
se non con chi fa la spesa con te.

## App Cambusa (telefoni)

Sulla porta `8767` Cambusa si può installare come app, con la sua icona. I dati sono protetti da una chiave
diversa da quella della Spesa: la trovi nel **Registro** alla riga "App Cambusa". Da fuori casa pubblicala solo
con un tunnel HTTPS e un login davanti (per esempio Cloudflare Access), mai aprendo la porta sul router.

Da qui si vedono e si modificano prodotti, lista, consumi e spese. Backup, ripristino, foto e scontrini letti
da Claude restano disponibili solo aprendo Cambusa da Home Assistant.
