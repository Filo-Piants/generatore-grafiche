# Generatore grafiche per città

Strumento web che genera grafiche personalizzate per città a partire da modelli PSD.
Usa Photopea (incorporato nella pagina) per sostituire i testi ed esportare in PNG, JPG o PDF.

## Usarlo online

Apri: **https://filo-piants.github.io/generatore-grafiche/**

Non serve installare né scaricare nulla. Funziona in **Chrome**, **Edge** e **Firefox**
(con Chrome o Edge si possono anche leggere i font installati sul computer e sostituire sul disco i PSD modificati).
Serve una connessione a internet, perché Photopea viene caricato da photopea.com.

## Come si usa

1. **Font**: scegli i font di sistema o una cartella di font.
2. **Modelli**: aggiungi uno o più file PSD e scegli per ciascuno il livello di testo da modificare.
I modelli a posto si riducono a una riga (▾ per aprirli); resta aperto quello con un problema, ad esempio un font mancante.

3. **Città**: scrivi città, ore e piazza, oppure collega un foglio Google (vedi sotto). Il pulsante a griglia nella scatola Città passa dalla griglia delle città a una scheda per città con i testi di ogni modello; i modelli con lo stesso testo hanno una casella sola («Testi diversi» li separa).
4. **Esporta** (barra in basso): scegli «Uno ZIP per città» oppure «Solo i file» e premi «Genera tutto»: i file vengono scaricati dal browser, con il nome in minuscolo.

Scorciatoie: `Ctrl+N` nuova città, `Ctrl+Maiusc+N` nuovo modello, `Ctrl+D` genera
(in alternativa con `Alt` al posto di `Ctrl`), `Alt+W` elimina la città in cui stai scrivendo.

## Collegare un foglio Google (facoltativo)

Nella scatola Città puoi incollare il link di un foglio Google condiviso con «Chiunque abbia il link» (basta la sola lettura).
Nella prima riga servono le intestazioni **Città**, **Ore** e **Piazza** (in qualsiasi ordine). Il foglio non viene mai modificato dal generatore.

- Il foglio viene riletto a ogni apertura, prima di ogni generazione e quando torni sulla pagina. La freccia circolare lo rilegge subito.
- Le righe senza ora o piazza restano visibili con il bordo rosso e non vengono generate.
- Una città ripetuta con gli stessi dati viene unita. Se i dati sono diversi, appare una scatola unica con la ✕ su ogni versione, per togliere quella sbagliata. Se le lasci entrambe, i file si chiamano `nome` e `nome-2`.
- Con **+ Città** aggiungi città che nel foglio non ci sono; con la ✕ (o Alt+W) nascondi una riga del foglio. Sono cambiamenti solo di questo browser: restano anche dopo aver riletto il foglio. Eliminando o nascondendo compare «Annulla» per qualche secondo, e le righe nascoste si possono rimostrare con «Mostra di nuovo». Se nel foglio una riga nascosta viene modificata, ricompare.
- Una città risulta «fatta» quando è partito il suo download: alla generazione successiva si rifanno solo le città nuove e quelle con ora, piazza o modelli cambiati. Un clic sul tag «fatta» la rimette da fare. Questa memoria sta nel browser e vale per quel foglio, quindi telefono e PC non la condividono.
- La catena spezzata scollega il foglio e torna alle città scritte a mano (non si perde niente).
- Negli orari il punto diventa due punti (8.30 → 8:30), anche per le città scritte a mano.

**Download multipli:** se il browser chiede conferma a ogni download, consenti al sito di scaricare più file senza chiedere
(per esempio in Brave o Chrome: impostazioni del sito, «Download automatici»). Altrimenti un file bloccato risulterebbe comunque «fatto».

## Cosa resta salvato

Le impostazioni (città, testi, preset, font scelti) restano nella memoria **del tuo browser**,
non vengono condivise con altre persone né salvate su GitHub. I file PSD non vengono mai
caricati online: restano sul tuo computer e vanno riscelti a ogni apertura.

## Uso in locale

Basta scaricare `index.html` e aprirlo con il browser.
