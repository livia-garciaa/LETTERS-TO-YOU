/* Renderização da carta. Não lê nem grava rascunhos. */
window.LTYCreateLetterView = ($) => {
    const { climateTips, modelThemes, themeMotifs, themePatterns, envelopeArtMarkup, fontConfig, normalizeFont, decorItems } = window.LTYLetterConfig;
    let loadedFont = "";
    function updateLetterText(x) {
        $("previewRecipient").textContent = x.to ? `Para ${x.to},` : "Para alguém especial,";
        $("previewSender").textContent = x.from || "alguém especial";
        $("previewTitle").textContent = x.title;
        $("previewMessage").textContent = x.message || "Sua mensagem aparecerá aqui, inteira e com espaço para cada palavra.";
        $("secretTap").style.display = x.secret && x.showSecret ? "inline-block" : "none";
        const pdfSecret = $("pdfSecretMessage");
        if (pdfSecret) {
            pdfSecret.textContent = x.secret && x.showSecret ? `✦ Uma surpresa só para você: ${x.secret}` : "";
            pdfSecret.hidden = !(x.secret && x.showSecret);
        }
        $("miniTitle").textContent = x.title;
        const miniMessage = x.message.trim();
        $("miniMessage").textContent = miniMessage ? (miniMessage.length > 150 ? `${miniMessage.slice(0, 147).trimEnd()}…` : miniMessage) : "Sua mensagem aparecerá aqui na caligrafia escolhida.";
        $("charCount").textContent = x.message.length;
        // Nunca reutiliza uma surpresa revelada de uma edição anterior.
        $("secretTap").textContent = "✧ Tocar para revelar uma surpresa";
    }
    function render(x) {
        const font = fontConfig[normalizeFont(x.font)] || fontConfig.dancingScript;
        const fontStack = `'${font.family}', ${font.fallback || 'serif'}`;
        const themeKey = modelThemes[x.model] ? x.model : "garden";
        const theme = modelThemes[themeKey];
        const selectedPaper = x.useThemeColor ? theme.paper : (x.customColor || theme.paper);
        $("fontChoice").value = normalizeFont(x.font);
        $("useThemeColor").checked = x.useThemeColor;
        $("useThemeDecor").checked = !x.decorManuallyChosen;
        $("customPaperColor").value = x.useThemeColor ? theme.paper : x.customColor;
        updateLetterText(x);
        const deco = decorItems.find(v => v[0] === x.decor) || decorItems[0];
        $("letterOrnament").textContent = `${deco[2]}  ·  ${deco[2]}  ·  ${deco[2]}`;
        const experience = $("letterExperience");
        experience.className = `letter-experience paper-${x.paper} font-${normalizeFont(x.font)} decor-${x.decor} animation-${x.animation} theme-${themeKey}`;
        experience.style.setProperty("--letter-custom", selectedPaper);
        experience.style.setProperty("--theme-paper", theme.paper);
        experience.style.setProperty("--theme-ink", theme.ink);
        experience.style.setProperty("--theme-accent", theme.accent);
        experience.style.setProperty("--theme-line", theme.line);
        // A rolagem acompanha a paleta do clima selecionado, inclusive no campo de escrita.
        const editorMessage = $("letterMessage");
        if (editorMessage) {
            editorMessage.style.setProperty("--theme-accent", theme.accent);
            editorMessage.style.setProperty("--theme-line", theme.line);
            editorMessage.style.setProperty("--theme-paper", theme.paper);
        }
        experience.style.setProperty("--theme-stage", theme.stage);
        experience.style.setProperty("--theme-glow", theme.glow);
        experience.style.setProperty("--theme-envelope-a", theme.envA);
        experience.style.setProperty("--theme-envelope-b", theme.envB);
        experience.style.setProperty("--theme-flap-a", theme.flapA);
        experience.style.setProperty("--theme-seal-a", theme.sealA);
        experience.style.setProperty("--theme-pattern", themePatterns[themeKey] || "none");
        experience.style.setProperty("--paper-surface-pattern", "none");
        // A apresentação de quem recebe acompanha o mesmo clima escolhido para a carta.
        const invite = $("recipientInvite");
        if (invite) {
            invite.dataset.theme = themeKey;
            invite.dataset.model = themeKey;
            invite.style.setProperty("--invite-stage", theme.stage);
            invite.style.setProperty("--invite-glow", theme.glow);
            invite.style.setProperty("--invite-paper", selectedPaper);
            invite.style.setProperty("--invite-ink", theme.ink);
            invite.style.setProperty("--invite-accent", theme.accent);
            invite.style.setProperty("--invite-line", theme.line);
            invite.style.setProperty("--invite-envelope-a", theme.envA);
            invite.style.setProperty("--invite-envelope-b", theme.envB);
            invite.style.setProperty("--invite-flap-a", theme.flapA);
            invite.style.setProperty("--invite-seal-a", theme.sealA);
            invite.style.setProperty("--invite-pattern", themePatterns[themeKey] || "none");
            const motifs = $("recipientThemeMotifs");
            if (motifs && motifs.dataset.theme !== themeKey) {
                motifs.dataset.theme = themeKey;
                motifs.replaceChildren();
                (themeMotifs[themeKey] || themeMotifs.garden).slice(0, 4).forEach((symbol, index) => {
                    const item = document.createElement("span");
                    item.textContent = symbol;
                    item.dataset.position = String(index);
                    motifs.append(item);
                });
            }
            const inviteArt = $("recipientEnvelopeThemeArt");
            if (inviteArt && inviteArt.dataset.theme !== themeKey) {
                inviteArt.dataset.theme = themeKey;
                inviteArt.innerHTML = envelopeArtMarkup(themeKey);
            }
        }
        // Usa o arquivo SVG como imagem real, em vez de depender apenas de um fundo CSS.
        // Assim o papel aparece também nos links compartilhados e na impressão/PDF.
        const paperAsset = new URL(`assets/papers/${themeKey}-paper.svg`, document.baseURI).href;
        experience.style.setProperty("--paper-border-art", `url("${paperAsset}")`);
        const letterPaperFrame = $("letterPaperFrame");
        const miniPaperFrame = $("miniPaperFrame");
        [letterPaperFrame, miniPaperFrame].forEach(frame => {
            if (frame && frame.src !== paperAsset)
                frame.src = paperAsset;
        });
        const motifs = themeMotifs[themeKey] || themeMotifs.garden;
        const motifNode = $("letterThemeMotif");
        if (motifNode)
            motifNode.textContent = motifs.join("   ");
        const envelopeArt = $("envelopeThemeArt");
        if (envelopeArt && envelopeArt.dataset.theme !== themeKey) {
            envelopeArt.innerHTML = envelopeArtMarkup(themeKey);
            envelopeArt.dataset.theme = themeKey;
        }
        experience.dataset.theme = themeKey;
        experience.style.setProperty("--letter-font", fontStack);
        experience.style.setProperty("--letter-weight", font.weight);
        experience.style.setProperty("--letter-size", font.size);
        $("miniDecor").textContent = `${deco[2]}  ${deco[2]}  ${deco[2]}`;
        const miniPaper = $("miniPaper");
        miniPaper.style.backgroundColor = selectedPaper;
        miniPaper.style.backgroundImage = "none";
        miniPaper.style.setProperty("--paper-border-art", `url("${paperAsset}")`);
        miniPaper.style.backgroundSize = "100% 100%";
        miniPaper.style.color = theme.ink;
        miniPaper.style.borderColor = theme.line;
        $("miniMessage").style.color = theme.ink;
        miniPaper.style.setProperty("--preview-font", fontStack);
        // O seletor de fonte deve afetar o texto visível, não apenas o contêiner da folha.
        [$("miniTitle"), $("miniMessage"), miniPaper.querySelector("small")].forEach((node, index) => {
            if (!node)
                return;
            node.style.fontFamily = fontStack;
            node.style.fontWeight = font.weight;
        });
        $("miniTitle").style.fontSize = font.size;
        $("miniMessage").style.fontSize = `${Math.max(13, parseFloat(font.size) - 2)}px`;
        miniPaper.querySelector("small").style.fontSize = "12px";
        // Solicita ao navegador a fonte selecionada assim que o arquivo local estiver instalado.
        const fontRequest = `${font.weight} 18px '${font.family}'`;
        if (document.fonts?.load && loadedFont !== fontRequest) {
            loadedFont = fontRequest;
            document.fonts.load(fontRequest).catch(() => { if (loadedFont === fontRequest) loadedFont = ""; });
        }
        $("climateTip").textContent = climateTips[x.model] || "Qual desses climas combina com a sua carta?";
        document.querySelectorAll(".model-card").forEach(card => {
            const selected = card.dataset.model === x.model;
            card.classList.toggle("selected", selected);
            card.setAttribute("aria-pressed", String(selected));
        });
        document.querySelectorAll(".decor-chip").forEach(button => button.classList.toggle("active", button.dataset.decor === x.decor));
        document.querySelectorAll(".swatch").forEach(button => button.classList.toggle("active", !x.useThemeColor && button.dataset.color?.toLowerCase() === (x.customColor || "").toLowerCase()));
        $("charCount").textContent = x.message.length;
    }
    return Object.freeze({ render, updateLetterText });
};
