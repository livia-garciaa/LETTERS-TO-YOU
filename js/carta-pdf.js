/* Controlador de impressão; recebe operações do ateliê. */
window.LTYInstallPdf = ({ $, readyToShare, valid, d, shareInvitation, toast }) => {
    function prepareSinglePageLetterPdf() {
        const root = $("letterExperience");
        const border = root?.querySelector(".letter-border");
        if (!root || !border)
            return { font: 12.5, needsReview: true, tooSmall: false };
        const targetMm = 252;
        const targetPx = targetMm * 96 / 25.4;
        const html = document.documentElement;
        const messageNode = border.querySelector(".letter-message");
        // A área de leitura é rolável na tela, mas precisa expandir durante a medição do PDF.
        if (messageNode) {
            messageNode.style.setProperty("max-height", "none", "important");
            messageNode.style.setProperty("height", "auto", "important");
            messageNode.style.setProperty("overflow", "visible", "important");
            messageNode.style.setProperty("padding-right", "0", "important");
        }
        // Reduzimos a tipografia em etapas, preservando a folha temática.
        // Assim o navegador calcula o fluxo já no tamanho final e evita fragmentação.
        const presets = [
            { font: 12.5, line: 1.38, pad: 24, title: 22, ornament: 17, recipient: 9.5, signature: 15, gap: 4 },
            { font: 11.5, line: 1.32, pad: 24, title: 21, ornament: 16, recipient: 9.2, signature: 14.5, gap: 3.5 },
            { font: 10.5, line: 1.27, pad: 24, title: 20, ornament: 15, recipient: 9, signature: 14, gap: 3 },
            { font: 9.5, line: 1.22, pad: 24, title: 19, ornament: 14, recipient: 8.8, signature: 13, gap: 2.8 },
            { font: 8.8, line: 1.18, pad: 24, title: 18, ornament: 13, recipient: 8.5, signature: 12, gap: 2.5 },
            { font: 8.2, line: 1.14, pad: 24, title: 16.5, ornament: 12.5, recipient: 8.2, signature: 11.5, gap: 2.3 },
            { font: 7.6, line: 1.10, pad: 24, title: 15.5, ornament: 12, recipient: 8, signature: 11, gap: 2 },
            { font: 7.0, line: 1.07, pad: 24, title: 14.5, ornament: 11.5, recipient: 7.8, signature: 10.5, gap: 1.8 },
            { font: 6.4, line: 1.04, pad: 24, title: 13.5, ornament: 11, recipient: 7.5, signature: 10, gap: 1.5 },
            { font: 5.8, line: 1.02, pad: 24, title: 12.5, ornament: 10, recipient: 7.2, signature: 9.5, gap: 1.2 },
            { font: 5.2, line: 1.0, pad: 24, title: 11.5, ornament: 9.5, recipient: 7, signature: 9, gap: 1 },
            { font: 4.8, line: 1.0, pad: 24, title: 10.5, ornament: 9, recipient: 6.8, signature: 8.5, gap: .8 }
        ];
        const applyPreset = (preset) => {
            html.style.setProperty("--pdf-message-size", `${preset.font}pt`);
            html.style.setProperty("--pdf-message-line", String(preset.line));
            html.style.setProperty("--pdf-side-padding", `${preset.pad}mm`);
            html.style.setProperty("--pdf-title-size", `${preset.title}pt`);
            html.style.setProperty("--pdf-ornament-size", `${preset.ornament}pt`);
            html.style.setProperty("--pdf-recipient-size", `${preset.recipient}pt`);
            html.style.setProperty("--pdf-signature-size", `${preset.signature}pt`);
            html.style.setProperty("--pdf-content-gap", `${preset.gap}mm`);
            border.style.setProperty("height", "auto", "important");
            border.style.setProperty("min-height", "0", "important");
            void border.offsetHeight;
            return Math.max(border.getBoundingClientRect().height, border.scrollHeight);
        };
        let chosen = presets[presets.length - 1];
        for (const preset of presets) {
            if (applyPreset(preset) <= targetPx - 8) {
                chosen = preset;
                break;
            }
        }
        const measuredHeight = applyPreset(chosen);
        border.dataset.pdfNeedsReview = String(measuredHeight > targetPx - 8);
        border.dataset.pdfFontSize = String(chosen.font);
        border.style.setProperty("min-height", `${targetMm}mm`, `important`);
        border.style.setProperty("transform", "none", "important");
        border.style.setProperty("width", "100%", "important");
        border.dataset.pdfPrepared = "true";
        return { font: chosen.font, needsReview: measuredHeight > targetPx - 8, tooSmall: chosen.font < 7 };
    }
    async function waitForLetterPdfAssets() {
        try {
            await Promise.race([document.fonts?.ready || Promise.resolve(), new Promise(resolve => setTimeout(resolve, 1800))]);
        }
        catch (error) { }
        const images = Array.from($("letterExperience")?.querySelectorAll("img") || []);
        images.forEach(img => {
            img.loading = "eager";
        });
        try {
            await Promise.race([
                Promise.all(images.map(img => typeof img.decode === "function" ? img.decode().catch(() => { }) : Promise.resolve())),
                new Promise(resolve => setTimeout(resolve, 2500))
            ]);
        }
        catch (error) { }
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }
    window.addEventListener("beforeprint", () => {
        if (document.body.classList.contains("printing-letter"))
            prepareSinglePageLetterPdf();
    });
    function resetSinglePageLetterPdf() {
        const border = $("letterExperience")?.querySelector(".letter-border");
        if (border) {
            border.style.removeProperty("height");
            border.style.removeProperty("min-height");
            border.style.removeProperty("transform");
            border.style.removeProperty("width");
            delete border.dataset.pdfPrepared;
            const message = border.querySelector(".letter-message");
            if (message) {
                for (const prop of ["max-height", "height", "overflow", "padding-right"])
                    message.style.removeProperty(prop);
            }
        }
        if (border) {
            delete border.dataset.pdfNeedsReview;
            delete border.dataset.pdfFontSize;
        }
        for (const prop of [
            "--pdf-fit-scale",
            "--pdf-message-size",
            "--pdf-message-line",
            "--pdf-side-padding",
            "--pdf-title-size",
            "--pdf-ornament-size",
            "--pdf-recipient-size",
            "--pdf-signature-size",
            "--pdf-content-gap"
        ])
            document.documentElement.style.removeProperty(prop);
    }
    let printing = false;
    $("makePdf").onclick = async () => {
        if (printing) return;
        if (!readyToShare())
            return;
        if (!valid("editor"))
            return;
        printing = true;
        const x = d();
        const invite = $("pdfInviteMessage");
        if (invite)
            invite.textContent = shareInvitation(x.to) + "\n\nAbra esta cartinha com carinho e guarde cada palavra como uma pequena lembrança.";
        const envelope = $("envelopeScene");
        const envelopeWasOpen = Boolean(envelope?.classList.contains("open"));
        // O PDF usa a composição da carta aberta, mesmo que a pessoa ainda não tenha aberto a prévia.
        envelope?.classList.add("open");
        const oldTitle = document.title;
        document.title = `${x.title} — Letters to You`;
        document.body.classList.add("printing-letter");
        let cleanupTimer;
        const clearPrintState = () => {
            if (!printing) return;
            printing = false;
            clearTimeout(cleanupTimer);
            document.body.classList.remove("printing-letter");
            if (!envelopeWasOpen) envelope?.classList.remove("open");
            resetSinglePageLetterPdf();
            document.title = oldTitle;
            window.removeEventListener("afterprint", clearPrintState);
        };
        window.addEventListener("afterprint", clearPrintState);
        cleanupTimer = window.setTimeout(clearPrintState, 120000);
        try {
            await waitForLetterPdfAssets();
            const fit = prepareSinglePageLetterPdf();
            const message = fit.tooSmall ? "Sua carta é muito extensa e precisou de letras pequenas para caber em uma página A4. Se quiser uma leitura mais confortável, recomendamos encurtá-lo um pouco." : fit.needsReview ? "A carta está no limite de uma página. Confira a prévia antes de salvar; reduzir um pouco o texto pode melhorar a leitura." : fit.font < 12.5 ? "A carta foi ajustada para caber inteira em uma única folha A4. Na impressão, escolha Salvar como PDF." : "Na impressão, escolha Salvar como PDF. Se possível, desative cabeçalhos e rodapés.";
            toast(message);
            window.setTimeout(() => {
                if (!printing) return;
                try { window.print(); }
                catch (error) { clearPrintState(); toast("Não foi possível abrir a impressão. Tente novamente."); }
            }, 350);
        } catch (error) {
            clearPrintState();
            toast("Não foi possível preparar o PDF. Tente novamente.");
        }
    };
};
