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
3. **Città**: scrivi città, ore e piazza, oppure collega un foglio Google (vedi sotto). Il pulsante con l'occhio nella scatola Città passa dalla griglia delle città alle colonne con i testi di ogni modello.
4. **Esporta**: scegli «Uno ZIP per città» oppure «Solo i file» e premi «Genera tutto»: i file vengono scaricati dal browser, con il nome in minuscolo.

Scorciatoie: `Ctrl+N` nuova città, `Ctrl+Maiusc+N` nuovo modello, `Ctrl+D` genera
(in alternativa con `Alt` al posto di `Ctrl`), `Alt+W` elimina la città in cui stai scrivendo.

## Collegare un foglio Google (facoltativo)

Nella scatola Città puoi collegare un foglio Google. Nella prima riga servono le intestazioni **Città**, **Ore** e **Piazza** (in qualsiasi ordine).
Ci sono due modi:

- **Solo lettura (link):** incolli il link del foglio, condiviso con «Chiunque abbia il link». Le città si aggiungono e si tolgono nel foglio; il generatore le legge. La memoria di cosa è già stato fatto sta nel browser.
- **Completa (script):** un piccolo script collegato al foglio permette anche di aggiungere, modificare ed eliminare le città dal generatore, e salva nel foglio cosa è già stato fatto (quindi lo vedi uguale da telefono e PC).

### Installare lo script (una volta sola)

1. Nel foglio: **Estensioni → Apps Script**. Cancella il contenuto e incolla `apps-script.gs`.
2. In cima allo script cambia `TOKEN` con una parola segreta lunga (almeno 20 caratteri) e salva.
3. **Distribuisci → Nuova distribuzione → App web**. «Esegui come»: **Me**. «Chi ha accesso»: **Chiunque**.
4. Alla richiesta di autorizzazione: «Avanzate» → «Vai a …» → Consenti. È il tuo stesso script e vede solo questo foglio.
5. Ricarica il foglio: compare il menu **Generatore → Mostra codice di collegamento**. Copia il codice e incollalo nel generatore (modalità «Completa»).

Se in seguito modifichi lo script devi creare una nuova versione della distribuzione. Lo script aggiunge al foglio due colonne nascoste, **Fatta** e **ID**: non vanno toccate.
L'indirizzo dello script e la parola segreta restano solo nel browser di chi li incolla, non nel codice.

### Come funziona

- Il foglio viene riletto a ogni apertura, prima di ogni generazione e quando torni sulla pagina.
- Nella modalità completa le modifiche si vedono subito e si salvano nel foglio dopo un istante. Eliminando una città compare «Annulla» per qualche secondo.
- Le città senza ora o piazza restano visibili con il bordo rosso e non vengono generate.
- Una città ripetuta con gli stessi dati viene unita (nella modalità completa le righe in più si eliminano dal foglio). Se i dati sono diversi, appare una scatola unica con la ✕ su ogni versione, per eliminare quella sbagliata. Se le lasci entrambe, i file si chiamano `nome` e `nome-2`.
- Una città risulta «fatta» quando è partito il suo download: alla generazione successiva si rifanno solo le città nuove e quelle con ora, piazza o modelli cambiati. Un clic sul tag «fatta» la rimette da fare.
- La freccia circolare rilegge il foglio, la catena spezzata lo scollega e torna alle città scritte a mano (non si perde niente).
- Negli orari il punto diventa due punti (8.30 → 8:30).

**Download multipli:** se il browser chiede conferma a ogni download, consenti al sito di scaricare più file senza chiedere
(per esempio in Brave o Chrome: impostazioni del sito, «Download automatici»). Altrimenti un file bloccato risulterebbe comunque «fatto».

## Cosa resta salvato

Le impostazioni (città, testi, preset, font scelti) restano nella memoria **del tuo browser**,
non vengono condivise con altre persone né salvate su GitHub. I file PSD non vengono mai
caricati online: restano sul tuo computer e vanno riscelti a ogni apertura.

## Uso in locale

Basta scaricare `index.html` e aprirlo con il browser.
