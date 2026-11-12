# SignatureMap

An Adobe InDesign script that shows which sheet and which side each page lands on after imposition, so that pages sharing the same inks can be planned directly in the layout.

*[Versione italiana più sotto](#italiano)*

## The problem

When a publication mixes colour and black-and-white pages, the colour pages should sit on as few sheets as possible: every sheet printed in four colours costs more than one printed in black. In the layout, though, the pages of a sheet are not next to each other. In a 16-page saddle-stitched booklet folded in 4-page sheets, pages 1, 2, 15 and 16 share the outer sheet, pages 7, 8, 9 and 10 the inner one. Working out these groups by hand is slow, and has to be redone whenever pages are added or moved.

SignatureMap computes the groups and marks them on the document.

## What it does

A dialog asks for three settings:

| Setting | Options |
|---|---|
| **Pages per sheet** | 4, 8, 16 or 32 |
| **Binding** | Saddle stitch (sheets nested one inside the other) or perfect binding (sheets gathered one after the other) |
| **Colour pages by** | Sheet, or side (front and back get different colours) |

The script then marks every page in two ways:

- **a colour label in the Pages panel**, the same for all pages of a sheet (or of a side);
- **a note on the pasteboard** above the page, such as `S3 · front · 3/8`: sheet 3, front side, third page of an 8-page sheet. The notes sit on a locked, non-printing layer named *Signatures*.

Run the script again after adding or moving pages: the previous marks are replaced. The **Remove** button clears colours and notes.

## How sheets are computed

- **Saddle stitch:** each sheet takes half its pages from the front of the document and half from the back. With 4-page sheets in a 16-page booklet, sheet 1 holds pages 1, 2, 15, 16; sheet 4 holds pages 7, 8, 9, 10.
- **Perfect binding:** each sheet takes consecutive pages (1–16, 17–32 and so on).
- **Front and back** follow the standard fold: pages 1, 4, 5, 8, 9… of each sheet are on the front.

The page count must be a multiple of 4. If it is not a multiple of the sheet size, the last sheet is smaller: with saddle stitching it becomes the innermost sheet, with perfect binding the last one. The script reports this at the end.

The calculation uses the position of pages in the document, not section numbering.

## Before relying on it

The actual imposition is decided by the printer. Check two things against the printer's imposition scheme:

- **Signature and press sheet may differ.** A press sheet often carries more than one signature (for example 16 pages on a 70 × 100 cm sheet). The choice of inks applies to the whole press sheet: set *Pages per sheet* to that number.
- **Fold and plate scheme.** The front/back split assumes the standard fold. If the printer uses work-and-turn (one set of plates for both sides), both sides carry the same inks: colour by sheet, not by side.

## Installation

1. In InDesign, open **Window › Utilities › Scripts**.
2. Right-click the **User** folder and choose **Reveal in Finder** (macOS) or **Reveal in Explorer** (Windows).
3. Copy `SignatureMap.jsx` into that folder.

Double-click the script in the Scripts panel to run it. All changes can be undone with a single Cmd/Ctrl+Z.

## Language

The interface, the notes and the layer name follow the language of InDesign: Italian if InDesign runs in Italian, English for any other language. **Remove** finds the layer in either language.

## Limitations

- All signatures have the same size, except a smaller last one. Mixed schemes such as 16 + 8 + 16 cannot be set.
- Several signatures on the same press sheet are shown as separate sheets.
- Applying the script replaces any page colour labels set by hand.

---

<a id="italiano"></a>

# SignatureMap (italiano)

Script per Adobe InDesign che mostra su quale foglio e su quale lato finisce ogni pagina dopo l'imposizione, così da progettare direttamente nell'impaginato le pagine che condividono gli stessi inchiostri.

## Il problema

Quando una pubblicazione alterna pagine a colori e in bianco e nero, conviene concentrare le pagine a colori sul minor numero di fogli: ogni foglio stampato in quadricromia costa più di uno stampato in nero. Nell'impaginato, però, le pagine di uno stesso foglio non sono vicine. In un opuscolo di 16 pagine a punto metallico, con fogli da 4 pagine, le pagine 1, 2, 15 e 16 formano il foglio esterno, le pagine 7, 8, 9 e 10 quello interno. Calcolare questi gruppi a mano è lento, e va rifatto ogni volta che si aggiungono o spostano pagine.

SignatureMap calcola i gruppi e li segna sul documento.

## Cosa fa

Una finestra chiede tre impostazioni:

| Impostazione | Opzioni |
|---|---|
| **Pagine per foglio** | 4, 8, 16 o 32 |
| **Legatura** | Punto metallico (fogli uno dentro l'altro) o brossura (fogli uno dopo l'altro) |
| **Colora le pagine per** | Foglio, oppure lato (bianca e volta hanno colori diversi) |

Lo script segna poi ogni pagina in due modi:

- **un'etichetta colore nel pannello Pagine**, uguale per tutte le pagine di un foglio (o di un lato);
- **una nota sul tavolo di montaggio** sopra la pagina, per esempio `F3 · bianca · 3/8`: foglio 3, lato bianca, terza pagina di un foglio da 8. Le note stanno su un livello bloccato e non stampabile, *Segnature*.

Dopo aver aggiunto o spostato pagine, basta rilanciare lo script: i segni precedenti vengono sostituiti. Il pulsante **Rimuovi** cancella colori e note.

## Come si calcolano i fogli

- **Punto metallico:** ogni foglio prende metà delle pagine dall'inizio del documento e metà dalla fine. Con fogli da 4 in un opuscolo di 16 pagine, il foglio 1 contiene le pagine 1, 2, 15, 16; il foglio 4 le pagine 7, 8, 9, 10.
- **Brossura:** ogni foglio prende pagine consecutive (1-16, 17-32 e così via).
- **Bianca e volta** seguono la piega standard: le pagine 1, 4, 5, 8, 9… di ogni foglio stanno sulla bianca.

Il numero di pagine deve essere un multiplo di 4. Se non è un multiplo delle pagine per foglio, l'ultimo foglio è più piccolo: col punto metallico diventa il foglio più interno, in brossura l'ultimo. Lo script lo segnala alla fine.

Il calcolo usa la posizione delle pagine nel documento, non la numerazione delle sezioni.

## Prima di fidarsi del risultato

L'imposizione reale la decide lo stampatore. Conviene verificare due cose sul suo schema d'imposizione:

- **Segnatura e foglio macchina possono non coincidere.** Un foglio macchina porta spesso più segnature (per esempio 16 pagine su un 70 × 100 cm). La scelta degli inchiostri vale per l'intero foglio macchina: impostate *Pagine per foglio* su quel numero.
- **Schema di piega e di lastre.** La divisione tra bianca e volta presuppone la piega standard. Se lo stampatore stampa bianca e volta con la stessa lastra, i due lati hanno gli stessi inchiostri: colorate per foglio, non per lato.

## Installazione

1. In InDesign aprite **Finestra › Utilità › Script**.
2. Fate clic destro sulla cartella **Utente** e scegliete **Mostra nel Finder** (macOS) o **Mostra in Esplora risorse** (Windows).
3. Copiate `SignatureMap.jsx` in quella cartella.

Fate doppio clic sullo script nel pannello Script per eseguirlo. Tutte le modifiche si annullano con un solo Cmd/Ctrl+Z.

## Lingua

Interfaccia, note e nome del livello seguono la lingua di InDesign: italiano se InDesign è in italiano, inglese con qualsiasi altra lingua. **Rimuovi** trova il livello in entrambe le lingue.

## Limiti

- Le segnature hanno tutte la stessa misura, salvo un ultimo foglio più piccolo. Schemi misti come 16 + 8 + 16 non si possono impostare.
- Più segnature sullo stesso foglio macchina compaiono come fogli distinti.
- Lo script sostituisce le etichette colore delle pagine impostate a mano.
