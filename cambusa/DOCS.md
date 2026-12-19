# Cambusa

La dispensa di casa dentro Home Assistant.

## Primo avvio

Apri **Cambusa** dalla barra laterale. Se il database è vuoto compare in basso il pulsante
**Importa backup**: scegli il file `.json` della dispensa per caricare tutti i prodotti.

## Configurazione

- **Chiave API di Claude**: serve per leggere foto e scontrini e per le ricette. La crei su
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
