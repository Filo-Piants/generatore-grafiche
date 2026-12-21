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

Nella scatola Città puoi incollare il link di un foglio Google condiviso con «Chiunque abbia il link».
Nella prima riga del foglio servono le intestazioni **Città**, **Ore** e **Piazza** (in qualsiasi ordine).

- Il foglio viene riletto a ogni apertura e prima di ogni generazione.
- Le righe senza ora o piazza vengono saltate.
- Una città ripetuta con gli stessi dati si genera una volta sola. Se i dati sono diversi, prima di generare viene chiesta conferma e i file si chiamano `nome` e `nome-2`.
- Una città risulta «fatta» quando è partito il suo download: alla generazione successiva si rifanno solo le città nuove e quelle con ora, piazza o modelli cambiati. Questa memoria sta nel browser, non nel foglio, e vale per quel foglio.
- La freccia circolare rilegge il foglio. La catena spezzata lo scollega e torna alle città scritte a mano, senza perdere nulla.
- Negli orari il punto diventa due punti (8.30 → 8:30), anche per le città scritte a mano.

**Download multipli:** se il browser chiede conferma a ogni download, consenti al sito di scaricare più file senza chiedere
(per esempio in Brave o Chrome: impostazioni del sito, «Download automatici»). Altrimenti un file bloccato risulterebbe comunque «fatto».

## Cosa resta salvato

Le impostazioni (città, testi, preset, font scelti) restano nella memoria **del tuo browser**,
non vengono condivise con altre persone né salvate su GitHub. I file PSD non vengono mai
caricati online: restano sul tuo computer e vanno riscelti a ogni apertura.

## Uso in locale

Basta scaricare `index.html` e aprirlo con il browser.
