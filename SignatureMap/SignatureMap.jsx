// SignatureMap.jsx
//
// IT  Mostra a quale foglio (segnatura) e a quale lato (bianca o volta)
//     appartiene ogni pagina, secondo uno schema di imposizione scelto:
//     - etichetta colore delle pagine nel pannello Pagine, per foglio o per lato;
//     - scritta sul tavolo di montaggio sopra ogni pagina ("F3 · bianca · 3/8"),
//       su un livello non stampabile "Segnature".
//     Rilanciando lo script si possono rimuovere colori e scritte.
//     Il calcolo usa la posizione delle pagine nel documento, non i numeri
//     di sezione. L'interfaccia segue la lingua di InDesign (italiano o inglese).
//
// EN  Shows which sheet (signature) and which side (front or back)
//     each page lands on, for a chosen imposition scheme:
//     - page colour labels in the Pages panel, by sheet or by side;
//     - a note on the pasteboard above each page ("S3 · front · 3/8"),
//       on a non-printing layer named "Signatures".
//     Run the script again to remove colours and notes.
//     The calculation uses the position of pages in the document, not section
//     numbering. The interface follows InDesign's language (Italian or English).

#target indesign

(function () {
    if (!app.documents.length) return;
    var doc = app.activeDocument;

    var IT = false;
    try { IT = (app.locale == Locale.ITALIAN_LOCALE); } catch (e) {}

    var T = IT ? {
        title: "Mappa delle segnature",
        pages: "Pagine per foglio (segnatura):",
        binding: "Legatura:",
        saddle: "Punto metallico (fogli uno dentro l'altro)",
        perfect: "Brossura (fogli uno dopo l'altro)",
        colourBy: "Colora le pagine per:",
        bySheet: "Foglio",
        bySide: "Lato (bianca / volta)",
        notes: "Scritte sul tavolo di montaggio",
        apply: "Applica", remove: "Rimuovi", cancel: "Annulla",
        sheet: "F", front: "bianca", back: "volta",
        layer: "Segnature",
        notMult4: "Il documento ha %1 pagine: non è un multiplo di 4.\nAggiungete pagine bianche prima di calcolare le segnature.",
        done: "Segnature: %1 fogli.\n%2",
        last: "L'ultimo foglio ha %1 pagine invece di %2 (%3).",
        inner: "è il foglio più interno",
        atEnd: "è l'ultimo foglio",
        removed: "Colori delle pagine e scritte rimossi.",
        undo: "Mappa delle segnature"
    } : {
        title: "Signature map",
        pages: "Pages per sheet (signature):",
        binding: "Binding:",
        saddle: "Saddle stitch (nested sheets)",
        perfect: "Perfect binding (gathered sheets)",
        colourBy: "Colour pages by:",
        bySheet: "Sheet",
        bySide: "Side (front / back)",
        notes: "Notes on the pasteboard",
        apply: "Apply", remove: "Remove", cancel: "Cancel",
        sheet: "S", front: "front", back: "back",
        layer: "Signatures",
        notMult4: "The document has %1 pages, not a multiple of 4.\nAdd blank pages before computing signatures.",
        done: "Signatures: %1 sheets.\n%2",
        last: "The last sheet has %1 pages instead of %2 (%3).",
        inner: "it is the innermost sheet",
        atEnd: "it is the last sheet",
        removed: "Page colours and notes removed.",
        undo: "Signature map"
    };

    // ---- finestra delle impostazioni ----
    var w = new Window("dialog", T.title);
    w.alignChildren = "fill";
    var g1 = w.add("group"); g1.add("statictext", undefined, T.pages);
    var dSize = g1.add("dropdownlist", undefined, ["4", "8", "16", "32"]); dSize.selection = 0;
    var g2 = w.add("group"); g2.add("statictext", undefined, T.binding);
    var dBind = g2.add("dropdownlist", undefined, [T.saddle, T.perfect]); dBind.selection = 0;
    var g3 = w.add("group"); g3.add("statictext", undefined, T.colourBy);
    var dBy = g3.add("dropdownlist", undefined, [T.bySheet, T.bySide]); dBy.selection = 0;
    var cNotes = w.add("checkbox", undefined, T.notes); cNotes.value = true;
    var gb = w.add("group"); gb.alignment = "right";
    gb.add("button", undefined, T.cancel, { name: "cancel" });
    var bRem = gb.add("button", undefined, T.remove);
    gb.add("button", undefined, T.apply, { name: "ok" });
    bRem.onClick = function () { w.close(2); };
    var choice = w.show();
    if (choice === 2) { app.doScript(removeAll, ScriptLanguage.JAVASCRIPT, undefined, UndoModes.ENTIRE_SCRIPT, T.undo); alert(T.removed); return; }
    if (choice !== 1) return;

    var P = parseInt(dSize.selection.text, 10);
    var SADDLE = dBind.selection.index === 0;
    var BY_SIDE = dBy.selection.index === 1;
    var NOTES = cNotes.value;

    var N = doc.pages.length;
    if (N % 4) { alert(T.notMult4.replace("%1", N)); return; }

    // ---- calcolo: per ogni pagina (1..N) foglio, lato e posizione nel foglio ----
    // Le segnature hanno P pagine; l'eventuale resto (multiplo di 4) forma
    // un foglio più piccolo: il più interno col punto metallico, l'ultimo in brossura.
    function sizes() {
        var s = [], left = N;
        while (left >= P) { s.push(P); left -= P; }
        if (left) s.push(left);
        return s;
    }

    var info = []; // indice 0..N-1
    var sz = sizes(), a = 0;
    for (var k = 0; k < sz.length; k++) {
        var s = sz[k], order = [], i;
        if (SADDLE) {
            for (i = 1; i <= s / 2; i++) order.push(a + i);           // metà anteriore
            for (i = N - a - s / 2 + 1; i <= N - a; i++) order.push(i); // metà posteriore
            a += s / 2;
        } else {
            for (i = 1; i <= s; i++) order.push(a + i);
            a += s;
        }
        for (var p = 1; p <= order.length; p++) {
            // piega standard: le pagine 1,4,5,8,9… del foglio stanno sul lato esterno (bianca)
            var front = (p % 4 === 0 || p % 4 === 1);
            info[order[p - 1] - 1] = { sheet: k + 1, front: front, pos: p, size: s };
        }
    }

    var COLORS = [UIColors.RED, UIColors.ORANGE, UIColors.YELLOW, UIColors.GREEN,
                  UIColors.CYAN, UIColors.BLUE, UIColors.VIOLET, UIColors.MAGENTA];

    function getLayer() {
        var ly = doc.layers.itemByName(T.layer);
        if (!ly.isValid) ly = doc.layers.add({ name: T.layer });
        ly.locked = false; ly.visible = true; ly.printable = false;
        ly.move(LocationOptions.AT_BEGINNING);
        return ly;
    }

    function removeAll() {
        // il livello può essere stato creato con InDesign nell'altra lingua
        var names = ["Segnature", "Signatures"];
        for (var n = 0; n < names.length; n++) {
            var ly = doc.layers.itemByName(names[n]);
            if (ly.isValid) { ly.locked = false; ly.remove(); }
        }
        for (var i = 0; i < doc.pages.length; i++) {
            try { doc.pages[i].pageColor = PageColorOptions.USE_MASTER_COLOR; } catch (e) {}
        }
    }

    function applyAll() {
        removeAll();
        var vp = doc.viewPreferences;
        var o = vp.rulerOrigin, h = vp.horizontalMeasurementUnits, v = vp.verticalMeasurementUnits;
        try {
            vp.rulerOrigin = RulerOrigin.SPREAD_ORIGIN;
            vp.horizontalMeasurementUnits = MeasurementUnits.POINTS;
            vp.verticalMeasurementUnits = MeasurementUnits.POINTS;
            var ly = NOTES ? getLayer() : null;
            for (var i = 0; i < N; i++) {
                var pg = doc.pages[i], f = info[i];
                var ci = BY_SIDE ? (2 * (f.sheet - 1) + (f.front ? 0 : 1)) : (f.sheet - 1);
                try { pg.pageColor = COLORS[ci % COLORS.length]; } catch (e) {}
                if (NOTES) {
                    var b = pg.bounds; // [y1, x1, y2, x2]
                    var tf = pg.parent.textFrames.add(ly, {
                        geometricBounds: [b[0] - 30, b[1], b[0] - 10, b[3]],
                        contents: T.sheet + f.sheet + " · " + (f.front ? T.front : T.back) +
                                  " · " + f.pos + "/" + f.size
                    });
                    try { tf.texts[0].pointSize = 10; } catch (e) {}
                }
            }
            if (ly) ly.locked = true;
        } finally {
            vp.rulerOrigin = o; vp.horizontalMeasurementUnits = h; vp.verticalMeasurementUnits = v;
        }
    }

    app.doScript(applyAll, ScriptLanguage.JAVASCRIPT, undefined, UndoModes.ENTIRE_SCRIPT, T.undo);

    var lastNote = "";
    var lastSize = sz[sz.length - 1];
    if (lastSize !== P) lastNote = T.last.replace("%1", lastSize).replace("%2", P)
                                         .replace("%3", SADDLE ? T.inner : T.atEnd);
    alert(T.done.replace("%1", sz.length).replace("%2", lastNote));
})();
