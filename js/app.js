/*
 * LETTERS TO YOU — lógica principal
 * Coordena a navegação, a criação das cartas e as interações do Universo.
 */
(() => {
    // ------------------------------------------------------------
    // Estado inicial e configurações
    // ------------------------------------------------------------
    const $ = id => document.getElementById(id);
    const state = {
        view: "home",
        step: "models",
        model: null,
        paper: "theme",
        useThemeColor: true,
        customColor: "#fff0d9",
        font: "dancingScript",
        decor: "flowers",
        animation: "petals",
        unlocked: 1,
        decorTouched: false,
        decorManuallyChosen: false
    };
    // Rascunhos são locais a este navegador. O conteúdo de links recebidos nunca é salvo como rascunho.
    const DRAFT_STORAGE_KEY = "lettersToYouPrivateDraftV5";
    const LEGACY_DRAFT_STORAGE_KEY = "lettersToYouDraftV4";
    const DRAFT_EXPIRY_MS = 30 * 24 * 60 * 60 * 1000;
    let pendingDraftRecord = null;
    let recipientRouteActive = false;
    let composerSessionActive = false;
    let draftFinalized = false;
    let finalizedDraftSnapshot = "";
    let activeDraftId = null;
    let recipientLetterData = null;
    const defaultLetterKind = $("letterKind")?.value || "romantic";
    const { modelThemes, themeMotifs, themePatterns, themeDefaultDecor, envelopeArtMarkup, fontConfig, normalizeFont, decorItems } = window.LettersToYouModules.config;
    const { decodeShare, makeShareUrl, shareInvitation, buildSpecialMessage } = window.LettersToYouModules.links;

    // ------------------------------------------------------------
    // Mensagens, estados e reações da Lumi
    // ------------------------------------------------------------
    let toastTimer;
    let lumiMoodTimer;
    let welcomeVoiceTimer = 0;
    const toast = m => {
        const t = $("toast");
        t.textContent = m;
        t.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
    };
    const order = ["models", "editor", "decorate", "delivery"];
    const help = {
        home: "Oi! Eu sou a Lumi. ✨ Posso ajudar você a transformar um sentimento em uma carta especial. Toque em “Entrar no ateliê” para começar!",
        models: "Escolha o modelo que mais combina com a mensagem. Cada um tem uma atmosfera diferente. Quando escolher, libero o próximo passo!",
        editor: "Agora me conte: para quem é a carta, quem está enviando e quais palavras você quer guardar. Não precisa escrever tudo de uma vez!",
        decorate: "Vamos deixar a carta com a sua cara! Experimente os papéis, escolha uma caligrafia e selecione os enfeites.",
        delivery: "Chegamos à parte mais bonita! Abra o envelope para conferir sua carta inteira. Depois escolha como compartilhar."
    };
    function companion(message) {
        const status = $("lumiSpokenStatus");
        if (status)
            status.textContent = String(message || "");
        // As falas são reproduzidas em áudio; nenhuma caixa de diálogo é exibida.
    }
    let lastInteraction = Date.now();
    function playLumiMood(mood) {
        const classes = ["bounce-mood", "curious-mood", "wiggle-mood", "dance-mood", "sleepy-mood", "sparkle-mood"];
        [$("lumiHome"), $("lumiHelper")].forEach(el => {
            if (!el)
                return;
            el.classList.remove(...classes);
            void el.offsetWidth;
            el.classList.add(mood);
            setTimeout(() => el.classList.remove(mood), 2200);
        });
    }
    function lumiReact(kind, message) {
        const h = $("lumiHelper");
        h.classList.remove("happy");
        void h.offsetWidth;
        h.classList.add("happy");
        playLumiMood(kind === "success" ? "sparkle-mood" : kind === "curious" ? "curious-mood" : "dance-mood");
        if (message)
            companion(message);
        if (kind === "success")
            h.classList.add("sparkle");
        setTimeout(() => h.classList.remove("happy", "sparkle"), 1800);
        lastInteraction = Date.now();
    }
    function moveLumi() {
        const h = $("lumiHelper");
        h.hidden = state.view === "home";
        h.classList.add("walking");
        const inAtelier = state.view === "atelier";
        h.classList.toggle("side-right", inAtelier);
        h.classList.toggle("side-left", false);
        setTimeout(() => h.classList.remove("walking"), 1300);
    }
    // ------------------------------------------------------------
    // Navegação entre páginas e etapas do ateliê
    // ------------------------------------------------------------
    function view(name) {
        // Interrompe imediatamente a apresentação da página inicial ao entrar em outra área.
        // Também cancela a fala de boas-vindas caso o temporizador ainda esteja pendente.
        if (name !== "home" && state.view === "home") {
            window.clearTimeout(welcomeVoiceTimer);
            welcomeVoiceTimer = 0;
            window.LumiVoice?.stop();
        }
        if (name === "home" && state.view === "atelier" && !recipientRouteActive) {
            if (!draftFinalized)
                savePrivateDraft();
            const wasFinalized = draftFinalized;
            composerSessionActive = false;
            resetComposerFields();
            update({ persist: false });
            pendingDraftRecord = wasFinalized ? null : readPrivateDraft();
            draftFinalized = wasFinalized;
        }
        if (name === "home")
            window.LumiVoice?.stop();
        if (name !== "home")
            stopLumiFeeding();
        document.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === `view-${name}`));
        document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.view === name));
        state.view = name;
        moveLumi();
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
    function step(name, options = {}) {
        const idx = order.indexOf(name), currentIdx = order.indexOf(state.step);
        if (idx < 0)
            return;
        const permitted = options.initial === true || options.viaSharedLink === true || idx === currentIdx ||
            (options.viaBack === true && idx === currentIdx - 1) || (options.viaContinue === true && idx === currentIdx + 1);
        if (!permitted) {
            toast("Use os botões Voltar e Continuar para navegar pelas etapas.");
            return;
        }
        if (idx + 1 > state.unlocked) {
            toast("Conclua esta etapa para continuar.");
            return;
        }
        state.step = name;
        moveLumi();
        document.querySelectorAll(".atelier-step").forEach(node => node.classList.toggle("active", node.id === `step-${name}`));
        document.querySelectorAll(".atelier-tab").forEach(tab => {
            const active = tab.dataset.step === name;
            tab.classList.toggle("active", active);
            tab.disabled = true;
            tab.setAttribute("aria-disabled", "true");
            tab.setAttribute("aria-current", active ? "step" : "false");
        });
        update();
        companion(help[name] || "Oi! Estou aqui para acompanhar sua cartinha. 💜");
        if (options.speak !== false) {
            const clip = { models: "contextModels", editor: "contextEditor", decorate: "contextDecorate", delivery: "contextDelivery" }[name];
            if (clip)
                window.LumiVoice?.play(clip, { target: "helper" });
        }
        window.scrollTo({ top: document.querySelector(".atelier-header").offsetTop - 10, behavior: "smooth" });
    }
    // ------------------------------------------------------------
    // Dados da carta e rascunhos locais
    // ------------------------------------------------------------
    function readLetter() {
        return {
            type: $("letterKind").value,
            to: $("recipient").value.trim(),
            from: $("sender").value.trim(),
            title: $("letterTitle").value.trim() || "Um carinho para você",
            message: $("letterMessage").value,
            secret: $("secretMessage").value.trim(),
            model: state.model,
            paper: state.paper,
            useThemeColor: state.useThemeColor,
            font: state.font,
            decor: state.decor,
            decorManuallyChosen: state.decorManuallyChosen,
            useThemeDecor: !state.decorManuallyChosen,
            animation: state.animation,
            showSecret: $("showSecret").checked,
            customColor: state.customColor
        };
    }
    function hasMeaningfulDraft(x = readLetter()) {
        return Boolean(x.to || x.from || x.message?.trim() || x.secret || state.model ||
            state.decorTouched || state.decorManuallyChosen ||
            x.animation !== "petals" || x.font !== "dancingScript" ||
            x.type !== defaultLetterKind || x.title !== "Um carinho para você" || x.useThemeColor === false);
    }
    function savePrivateDraft(x = readLetter()) {
        if (recipientRouteActive || draftFinalized || !composerSessionActive)
            return false;
        if (!hasMeaningfulDraft(x)) {
            removePrivateDraft();
            return false;
        }
        const now = Date.now();
        if (!activeDraftId)
            activeDraftId = window.crypto?.randomUUID?.() || `lty-${now}-${Math.random().toString(36).slice(2, 10)}`;
        const record = {
            version: 5,
            id: activeDraftId,
            updatedAt: now,
            expiresAt: now + DRAFT_EXPIRY_MS,
            step: state.step,
            unlocked: state.unlocked,
            decorTouched: state.decorTouched,
            data: { ...x, font: normalizeFont(x.font) }
        };
        try {
            localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(record));
            pendingDraftRecord = record;
            return true;
        }
        catch (error) {
            console.warn("Não foi possível salvar o rascunho neste navegador.", error);
            return false;
        }
    }
    function readPrivateDraft() {
        try {
            const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
            if (!raw)
                return null;
            const record = JSON.parse(raw);
            if (!record || record.version !== 5 || typeof record.id !== "string" || !record.data || typeof record.data !== "object" ||
                !Number.isFinite(record.updatedAt) || !Number.isFinite(record.expiresAt) || record.expiresAt <= Date.now()) {
                    localStorage.removeItem(DRAFT_STORAGE_KEY);
                    return null;
                }
            activeDraftId = record.id;
            return record;
        }
        catch (error) {
            try {
                localStorage.removeItem(DRAFT_STORAGE_KEY);
            }
            catch (_) { }
            return null;
        }
    }
    function removePrivateDraft() {
        try {
            localStorage.removeItem(DRAFT_STORAGE_KEY);
            localStorage.removeItem(LEGACY_DRAFT_STORAGE_KEY);
        }
        catch (error) {
            console.warn("Não foi possível remover o rascunho local.", error);
        }
        pendingDraftRecord = null;
        activeDraftId = null;
    }
    function resetComposerFields() {
        $("recipient").value = "";
        $("sender").value = "";
        $("letterTitle").value = "Um carinho para você";
        $("letterMessage").value = "";
        $("secretMessage").value = "";
        $("letterKind").value = defaultLetterKind;
        $("showSecret").checked = true;
        state.step = "models";
        state.model = null;
        state.paper = "theme";
        state.useThemeColor = true;
        state.customColor = "#fff0d9";
        state.font = "dancingScript";
        state.decor = "flowers";
        state.animation = "petals";
        state.unlocked = 1;
        state.decorTouched = false;
        state.decorManuallyChosen = false;
        const status = $("shareStatus");
        if (status) {
            status.hidden = true;
            status.replaceChildren();
        }
        $("envelopeScene")?.classList.remove("open");
        const caption = $("letterCaption");
        if (caption)
            caption.textContent = "Um pequeno universo espera dentro deste envelope.";
    }
    function clearEditorPreviewContents() {
        $("previewRecipient").textContent = "Para alguém especial,";
        $("previewSender").textContent = "alguém especial";
        $("previewTitle").textContent = "Um carinho para você";
        $("previewMessage").textContent = "Sua mensagem aparecerá aqui, inteira e com espaço para cada palavra.";
        $("secretTap").style.display = "none";
        const secret = $("pdfSecretMessage");
        if (secret) {
            secret.textContent = "";
            secret.hidden = true;
        }
        const invite = $("pdfInviteMessage");
        if (invite)
            invite.textContent = "Uma cartinha especial está esperando por você.";
    }
    function applySavedPreferences(x) {
        state.model = x.model || null;
        state.useThemeColor = x.useThemeColor !== undefined ? Boolean(x.useThemeColor) : x.paper !== "custom";
        state.paper = state.useThemeColor ? "theme" : "custom";
        state.customColor = x.customColor || "#fff0d9";
        state.decorManuallyChosen = x.useThemeDecor !== undefined ? !Boolean(x.useThemeDecor) : Boolean(x.decorManuallyChosen);
        state.decor = state.decorManuallyChosen ? (x.decor || "flowers") : (themeDefaultDecor[state.model] || x.decor || "flowers");
        state.font = normalizeFont(x.font || "dancingScript");
        state.animation = x.animation ?? "petals";
        $("customPaperColor").value = state.useThemeColor ? (modelThemes[state.model]?.paper || "#fff3f8") : state.customColor;
        $("animationChoice").value = state.animation;
        $("fontChoice").value = state.font;
        $("showSecret").checked = x.showSecret !== false;
    }
    function openDraftResumeDialog() {
        if (!pendingDraftRecord) {
            startFreshLetter();
            return;
        }
        const dialog = $("draftResumeDialog");
        if (dialog && !dialog.open)
            dialog.showModal();
    }
    function startFreshLetter() {
        pendingDraftRecord = null;
        activeDraftId = null;
        draftFinalized = false;
        finalizedDraftSnapshot = "";
        composerSessionActive = true;
        resetComposerFields();
        view("atelier");
        step("models", { initial: true });
    }
    function resumeSavedDraft() {
        const record = pendingDraftRecord || readPrivateDraft();
        if (!record) {
            startFreshLetter();
            return;
        }
        const x = record.data || {};
        $("recipient").value = x.to || "";
        $("sender").value = x.from || "";
        $("letterTitle").value = x.title || "Um carinho para você";
        $("letterMessage").value = x.message || "";
        $("secretMessage").value = x.secret || "";
        $("letterKind").value = x.type || defaultLetterKind;
        applySavedPreferences(x);
        state.decorTouched = Boolean(record.decorTouched || x.model || x.decorManuallyChosen);
        state.unlocked = Math.max(1, Math.min(4, Number(record.unlocked) || 1));
        const targetStep = order.includes(record.step) ? record.step : "models";
        composerSessionActive = true;
        draftFinalized = false;
        activeDraftId = record.id;
        pendingDraftRecord = null;
        view("atelier");
        step(targetStep, { initial: true });
    }
    function leaveRecipientRouteForNewLetter() {
        recipientRouteActive = false;
        document.documentElement.classList.remove("shared-letter-route-pending", "shared-letter-route");
        document.body.classList.remove("recipient-invite-active");
        $("recipientInvite")?.classList.remove("is-visible", "is-opening", "is-flap-open", "is-letter-open", "is-letter-front");
        $("recipientLetterContext")?.replaceChildren();
        $("recipientLetterConfetti")?.replaceChildren();
        recipientLetterData = null;
        try {
            history.replaceState(null, "", location.pathname + location.search);
        }
        catch (error) { }
        pendingDraftRecord = readPrivateDraft();
        if (pendingDraftRecord) {
            view("home");
            openDraftResumeDialog();
            return;
        }
        startFreshLetter();
    }
    function handleAtelierEntry() {
        if (recipientRouteActive) {
            leaveRecipientRouteForNewLetter();
            return;
        }
        if (pendingDraftRecord && !composerSessionActive) {
            openDraftResumeDialog();
            return;
        }
        if (!composerSessionActive)
            startFreshLetter();
        else {
            view("atelier");
            step("models", { initial: true });
        }
    }
    function valid(which) {
        const x = readLetter();
        let ok = true, msg = "";
        if (which === "models") {
            ok = !!state.model;
            msg = "Escolha um dos modelos antes de continuar.";
        }
        if (which === "editor") {
            ok = !!x.to && !!x.from && !!x.message.trim();
            msg = "Preencha o destinatário, seu nome e escreva sua mensagem.";
        }
        if (which === "decorate") {
            ok = state.decorTouched;
            msg = "Escolha pelo menos um detalhe de personalização.";
        }
        if (!ok) {
            toast(msg);
            companion(msg);
        }
        return ok;
    }
    function advance(next) {
        if (order.indexOf(next) !== order.indexOf(state.step) + 1) {
            toast("Use Continuar para avançar uma etapa por vez.");
            return;
        }
        if (!valid(state.step))
            return;
        state.unlocked = Math.max(state.unlocked, Math.min(4, order.indexOf(state.step) + 2));
        step(next, { viaContinue: true });
    }
    // ------------------------------------------------------------
    // Atualização da prévia e da personalização da carta
    // ------------------------------------------------------------
    function update(options = {}) {
        const x = readLetter();
        if (draftFinalized && JSON.stringify(x) !== finalizedDraftSnapshot)
            draftFinalized = false;
        updateTextShareGuide();
        const font = fontConfig[normalizeFont(x.font)] || fontConfig.dancingScript;
        const fontStack = `'${font.family}', ${font.fallback || 'serif'}`;
        const themeKey = modelThemes[x.model] ? x.model : "garden";
        const theme = modelThemes[themeKey];
        const selectedPaper = state.useThemeColor ? theme.paper : (x.customColor || theme.paper);
        $("fontChoice").value = normalizeFont(x.font);
        $("useThemeColor").checked = state.useThemeColor;
        $("useThemeDecor").checked = !state.decorManuallyChosen;
        $("customPaperColor").value = state.useThemeColor ? theme.paper : state.customColor;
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
            if (motifs) {
                motifs.replaceChildren();
                (themeMotifs[themeKey] || themeMotifs.garden).slice(0, 4).forEach((symbol, index) => {
                    const item = document.createElement("span");
                    item.textContent = symbol;
                    item.dataset.position = String(index);
                    motifs.append(item);
                });
            }
            const inviteArt = $("recipientEnvelopeThemeArt");
            if (inviteArt)
                inviteArt.innerHTML = envelopeArtMarkup(themeKey);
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
        if (envelopeArt) {
            envelopeArt.innerHTML = envelopeArtMarkup(themeKey);
            envelopeArt.dataset.theme = themeKey;
        }
        experience.dataset.theme = themeKey;
        experience.style.setProperty("--letter-font", fontStack);
        experience.style.setProperty("--letter-weight", font.weight);
        experience.style.setProperty("--letter-size", font.size);
        $("miniTitle").textContent = x.title;
        const miniMessage = x.message.trim();
        $("miniMessage").textContent = miniMessage ? (miniMessage.length > 150 ? `${miniMessage.slice(0, 147).trimEnd()}…` : miniMessage) : "Sua mensagem aparecerá aqui na caligrafia escolhida.";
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
        if (document.fonts && document.fonts.load) {
            document.fonts.load(`${font.weight} 18px '${font.family}'`).catch(() => { });
        }
        document.querySelectorAll(".model-card").forEach(card => {
            const selected = card.dataset.model === x.model;
            card.classList.toggle("selected", selected);
            card.setAttribute("aria-pressed", String(selected));
        });
        document.querySelectorAll(".decor-chip").forEach(button => button.classList.toggle("active", button.dataset.decor === x.decor));
        document.querySelectorAll(".swatch").forEach(button => button.classList.toggle("active", !state.useThemeColor && button.dataset.color?.toLowerCase() === (state.customColor || "").toLowerCase()));
        $("charCount").textContent = x.message.length;
        if (options.persist !== false)
            savePrivateDraft(x);
    }
    // ------------------------------------------------------------
    // Animações e abertura do envelope
    // ------------------------------------------------------------
    function getLetterConfettiBox() {
        return recipientRouteActive ? $("recipientLetterConfetti") : $("letterConfetti");
    }
    function burst() {
        const box = getLetterConfettiBox();
        if (!box)
            return;
        box.replaceChildren();
        const mode = String(state.animation || "petals");
        const effects = {
            petals: { symbols: ["🌸", "✿", "❀", "🌷", "❀"], name: "ltyPetalBurst", count: 28 },
            stardust: { symbols: ["✧", "★", "✦", "⋆", "✧"], name: "ltyStardustBurst", count: 34 },
            butterflies: { symbols: ["🦋", "🦋", "✧", "🦋", "🦋"], name: "ltyButterflyBurst", count: 22 },
            hearts: { symbols: ["♡", "♥", "♡", "💕", "♡"], name: "ltyHeartBurst", count: 26 },
            glow: { symbols: ["✧", "☼", "✧", "✦", "✧"], name: "ltyGlowBurst", count: 24 },
            confetti: { symbols: ["●", "◆", "✦", "❀", "★"], name: "ltyConfettiBurst", count: 34 },
            letters: { symbols: ["💌", "✉", "♡", "💌", "✉"], name: "ltyLetterBurst", count: 20 },
            tulips: { symbols: ["🌷", "🌷", "🌷", "🌷", "🌷"], name: "ltyTulipBurst", count: 24 },
            ribbons: { symbols: ["🎀", "୨୧", "🎀", "♡", "୨୧"], name: "ltyRibbonBurst", count: 22 },
            moonlight: { symbols: ["☾", "✧", "☽", "⋆", "☾"], name: "ltyMoonBurst", count: 28 },
            none: { symbols: [], name: "", count: 0 }
        };
        const effect = effects[mode];
        if (!effect || !effect.symbols.length)
            return;
        const theme = modelThemes[state.model] || modelThemes.garden;
        const colors = [theme.accent, theme.envA, theme.envB, theme.sealA, theme.ink];
        const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
        const run = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
        box.dataset.burstRun = run;
        const count = reduced ? Math.min(12, effect.count) : effect.count;
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i / count) + (Math.random() - .5) * .14;
            const distance = (reduced ? 35 : 112) + Math.random() * (reduced ? 25 : 110);
            const el = document.createElement("span");
            el.className = `confetti-piece effect-${mode}`;
            el.textContent = effect.symbols[i % effect.symbols.length];
            el.setAttribute("aria-hidden", "true");
            el.style.setProperty("--x", `${Math.cos(angle) * distance}px`);
            el.style.setProperty("--y", `${Math.sin(angle) * distance - 34}px`);
            el.style.setProperty("--spin", `${(Math.random() - .5) * 440}deg`);
            el.style.setProperty("--particle-color", colors[i % colors.length]);
            el.style.setProperty("--particle-size", `${18 + Math.random() * 13}px`);
            el.style.animationName = reduced ? "none" : effect.name;
            el.style.animationDuration = `${mode === "glow" ? 1.7 : 2.05 + Math.random() * .6}s`;
            el.style.animationTimingFunction = mode === "confetti" ? "cubic-bezier(.12,.62,.22,1)" : "cubic-bezier(.18,.72,.22,1)";
            el.style.animationDelay = `${Math.random() * 180}ms`;
            el.style.animationFillMode = "both";
            if (reduced) {
                el.style.opacity = ".9";
                el.style.transform = `translate(${Math.cos(angle) * distance * .25}px,${Math.sin(angle) * distance * .25}px)`;
            }
            box.append(el);
        }
        window.setTimeout(() => {
            if (box.dataset.burstRun === run)
                box.replaceChildren();
        }, reduced ? 1100 : 3100);
    }
    // Abre o envelope na experiência de recebimento e dispara a decoração escolhida.
    function openLetter() {
        const envelope = $("envelopeScene");
        if (!envelope || envelope.classList.contains("open"))
            return;
        envelope.classList.add("open");
        const caption = $("letterCaption");
        if (caption)
            caption.textContent = "Uma surpresa preparada especialmente para você. ✨";
        const readerButton = $("recipientReaderOpenButton");
        if (document.body.classList.contains("recipient-reader-active") && readerButton) {
            readerButton.disabled = true;
            readerButton.setAttribute("aria-expanded", "true");
            window.setTimeout(() => {
                readerButton.hidden = true;
            }, 260);
        }
        // A explosão respeita a animação e a paleta gravadas no link mágico.
        window.setTimeout(() => {
            if (envelope.classList.contains("open"))
                burst();
        }, 470);
    }
    function closeLetter() {
        const envelope = $("envelopeScene");
        if (!envelope)
            return;
        envelope.classList.remove("open");
        const confetti = getLetterConfettiBox();
        if (confetti)
            confetti.replaceChildren();
        const caption = $("letterCaption");
        if (caption)
            caption.textContent = "Um pequeno universo espera dentro deste envelope.";
        const readerButton = $("recipientReaderOpenButton");
        if (readerButton) {
            readerButton.hidden = false;
            readerButton.disabled = false;
            readerButton.setAttribute("aria-expanded", "false");
        }
    }
    const st = document.createElement("style");
    st.textContent = "@keyframes magicBurst{0%{opacity:0;transform:translate(0,0) scale(.35) rotate(0)}12%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y)) scale(.45) rotate(var(--spin))}}";
    document.head.appendChild(st);
    // ------------------------------------------------------------
    // Codificação, criação e leitura de links mágicos
    // ------------------------------------------------------------
    function prepareRecipientLetter() {
        const source = $("letterExperience");
        const letter = $("fullLetter");
        const context = $("recipientLetterContext");
        const stage = $("recipientEnvelope");
        const shell = $("recipientEnvelopeShell");
        const confetti = $("letterConfetti");
        if (!source || !letter || !context || !stage || !shell)
            return false;
        // A folha de leitura fica dentro da pilha interna do envelope.
        // A versão do remetente permanece separada no ateliê.
        const front = shell.querySelector(".recipient-envelope-front");
        if (context.parentElement !== shell)
            shell.insertBefore(context, front || null);
        // A apresentação recebida é uma cópia isolada: a carta do link não entra
        // no formulário do destinatário nem pode ser gravada como rascunho local.
        const preservedClasses = [...source.classList].filter(name => name.startsWith("paper-") || name.startsWith("font-") || name.startsWith("decor-") ||
            name.startsWith("animation-") || name.startsWith("theme-"));
        context.className = "recipient-letter-context letter-experience " + preservedClasses.join(" ");
        for (const name of [...source.style]) {
            if (name.startsWith("--"))
                context.style.setProperty(name, source.style.getPropertyValue(name));
        }
        const copy = letter.cloneNode(true);
        copy.removeAttribute("id");
        copy.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
        copy.classList.add("recipient-letter-copy");
        context.replaceChildren(copy);
        const secretButton = copy.querySelector(".secret-tap");
        if (secretButton && recipientLetterData?.secret && recipientLetterData.showSecret) {
            secretButton.addEventListener("click", () => {
                secretButton.textContent = `♡ ${recipientLetterData.secret}`;
                secretButton.disabled = true;
            });
        }
        if (confetti) {
            let readerConfetti = $("recipientLetterConfetti");
            if (!readerConfetti) {
                readerConfetti = confetti.cloneNode(false);
                readerConfetti.id = "recipientLetterConfetti";
                readerConfetti.replaceChildren();
                stage.appendChild(readerConfetti);
            }
        }
        stage.dataset.ready = "true";
        return true;
    }
    document.querySelectorAll("[data-view]").forEach(b => b.addEventListener("click", () => view(b.dataset.view)));
    document.querySelectorAll("[data-go]").forEach(b => b.addEventListener("click", () => {
        const destination = b.dataset.go;
        if (destination === "atelier") {
            handleAtelierEntry();
            return;
        }
        view(destination);
    }));
    document.querySelectorAll("[data-next]").forEach(b => b.addEventListener("click", () => advance(b.dataset.next)));
    document.querySelectorAll("[data-prev]").forEach(b => b.addEventListener("click", () => step(b.dataset.prev, { viaBack: true })));
    // O indicador 01–04 é apenas visual. A navegação acontece exclusivamente por Voltar e Continuar.
    document.querySelectorAll(".atelier-tab").forEach(b => {
        b.disabled = true;
        b.setAttribute("aria-disabled", "true");
        b.tabIndex = -1;
        b.addEventListener("click", event => event.preventDefault());
    });
    document.querySelectorAll(".model-card").forEach(b => b.addEventListener("click", () => {
        state.model = b.dataset.model;
        if (!state.decorManuallyChosen)
            state.decor = themeDefaultDecor[state.model] || "flowers";
        state.decorTouched = true;
        update();
        lumiReact("happy");
        toast("Clima escolhido! Clique em Continuar para avançar.");
    }));
    renderPalette();
    renderDecorOptions();
    $("paperChoices").addEventListener("click", e => {
        const b = e.target.closest("[data-color]");
        if (!b)
            return;
        state.customColor = b.dataset.color;
        state.paper = "custom";
        state.useThemeColor = false;
        state.decorTouched = true;
        update();
    });
    $("customPaperColor").addEventListener("input", e => {
        state.customColor = e.target.value;
        state.paper = "custom";
        state.useThemeColor = false;
        state.decorTouched = true;
        update();
    });
    $("useThemeColor").addEventListener("change", e => {
        state.useThemeColor = e.target.checked;
        state.paper = state.useThemeColor ? "theme" : "custom";
        state.decorTouched = true;
        update();
    });
    $("decorOptions").addEventListener("click", e => {
        const b = e.target.closest("[data-decor]");
        if (!b)
            return;
        state.decor = b.dataset.decor;
        state.decorTouched = true;
        state.decorManuallyChosen = true;
        update();
        lumiReact("happy", `Amei! ${b.dataset.name} ficou lindo na sua carta. ✨`);
    });
    $("useThemeDecor").addEventListener("change", e => {
        state.decorManuallyChosen = !e.target.checked;
        if (e.target.checked)
            state.decor = themeDefaultDecor[state.model] || "flowers";
        state.decorTouched = true;
        update();
    });
    ["recipient", "sender", "letterTitle", "letterMessage", "secretMessage", "letterKind", "fontChoice", "animationChoice", "showSecret"].forEach(id => $(id).addEventListener("input", () => {
        if (draftFinalized)
            draftFinalized = false;
        if (id === "fontChoice") {
            state.font = normalizeFont($("fontChoice").value);
            state.decorTouched = true;
        }
        if (id === "animationChoice") {
            state.animation = $("animationChoice").value;
            state.decorTouched = true;
        }
        update();
    }));
    $("fontChoice").addEventListener("change", () => {
        state.font = normalizeFont($("fontChoice").value);
        state.decorTouched = true;
        update();
    });
    $("animationChoice").addEventListener("change", () => {
        state.animation = $("animationChoice").value;
        state.decorTouched = true;
        update();
        companion("Essa abertura vai ficar encantadora! Você poderá vê-la quando abrir o envelope.");
    });
    $("openLetter").onclick = () => {
        openLetter();
        lumiReact("success", "Olha só! Sua carta está florescendo. ✨");
        window.LumiVoice?.play("surprise", { target: "helper" });
    };
    $("closeLetter").onclick = closeLetter;
    $("secretTap").onclick = () => {
        const x = readLetter();
        if (x.secret) {
            $("secretTap").textContent = `♡ ${x.secret}`;
            toast("Uma surpresa só para quem recebeu!");
        }
    };
    // ------------------------------------------------------------
    // Compartilhamento e mensagens especiais
    // ------------------------------------------------------------
    function setShareStatus(message, link = "") {
        const status = $("shareStatus");
        if (!status)
            return;
        status.hidden = false;
        status.textContent = message;
        if (link) {
            const anchor = document.createElement("a");
            anchor.href = link;
            anchor.target = "_blank";
            anchor.rel = "noopener noreferrer";
            anchor.className = "share-status-link";
            anchor.textContent = "Abrir prévia do link";
            status.append(document.createTextNode(" "), anchor);
        }
    }
    $("makeLink").onclick = async () => {
        const x = readLetter();
        if (!x.message.trim()) {
            toast("Escreva sua mensagem antes de compartilhar.");
            return;
        }
        if (location.protocol === "file:") {
            setShareStatus("O compartilhamento por link funciona quando o Universo das Cartas é acessado por um endereço HTTPS.");
            toast("O link mágico fica disponível em um endereço HTTPS.");
            return;
        }
        let url;
        try {
            url = await makeShareUrl(x);
        }
        catch (error) {
            console.error("Falha ao preparar link mágico", error);
            toast("Não foi possível preparar o link agora. Tente novamente.");
            return;
        }
        if (url.length > 7000) {
            setShareStatus("Esta carta ficou grande demais para um link mágico. Use “Mensagem especial” para compartilhar o texto completo ou encurte a mensagem.");
            toast("O link ficou grande demais. Use Mensagem especial ou encurte a carta.");
            return;
        }
        const payload = `${shareInvitation(x.to)}\n\n${url}`;
        try {
            await navigator.clipboard.writeText(payload);
            window.LumiVoice?.play("happiness", { target: "helper" });
            setShareStatus("Convite e link copiados! Quem receber verá uma tela especial e poderá tocar para abrir o envelope.", url);
            toast("Convite com link mágico copiado! 💌");
        }
        catch (error) {
            setShareStatus("Copie o link de prévia abaixo e envie junto com a mensagem de carinho:", url);
        }
    };
    function updateTextShareGuide() {
        const node = $("textShareGuideText");
        if (node)
            node.textContent = "Uma cartinha em palavras, com convite, destinatário, título, mensagem e assinatura. A surpresa secreta só acompanha o envio quando você escolhe incluí-la.";
    }
    $("makeText").onclick = async () => {
        const x = readLetter();
        if (!x.message.trim()) {
            toast("Escreva sua mensagem antes de compartilhar.");
            return;
        }
        let candidateUrl = "";
        if (location.protocol !== "file:") {
            try {
                candidateUrl = await makeShareUrl(x);
            }
            catch (error) {
                console.warn("Não foi possível gerar o link mágico; a mensagem em texto continuará disponível.", error);
            }
        }
        const url = candidateUrl && candidateUrl.length <= 7000 ? candidateUrl : "";
        const fullText = buildSpecialMessage(x, { url, linkUnavailable: !url && location.protocol !== "file:" });
        const shareTitle = `Uma cartinha especial para ${x.to || "alguém especial"}`;
        if (typeof navigator.share === "function") {
            try {
                await navigator.share({ title: shareTitle, text: fullText });
                toast("Mensagem especial compartilhada! 💌");
                setShareStatus("Sua mensagem especial foi enviada ao menu de compartilhamento.", url);
            }
            catch (error) {
                if (error?.name === "AbortError")
                    return;
                try {
                    await navigator.clipboard.writeText(fullText);
                    toast("Mensagem especial copiada! 💌");
                    setShareStatus("Mensagem especial copiada, pronta para colar no aplicativo que preferir.", url);
                }
                catch (copyError) {
                    setShareStatus("A mensagem está preparada, mas o navegador não permitiu compartilhá-la ou copiá-la. Tente novamente.", url);
                }
            }
        }
        else {
            try {
                await navigator.clipboard.writeText(fullText);
                toast("Mensagem especial copiada! 💌");
                setShareStatus("Mensagem especial copiada, pronta para colar no aplicativo que preferir.", url);
            }
            catch (error) {
                setShareStatus("A mensagem está pronta, mas o navegador não permitiu copiá-la automaticamente.", url);
            }
        }
    };
    // ------------------------------------------------------------
    // Geração e preparação do PDF
    // ------------------------------------------------------------
    window.LettersToYouModules.initPdf({ $, valid, readLetter, toast, shareInvitation });

    // ------------------------------------------------------------
    // Paletas, enfeites e opções de decoração
    // ------------------------------------------------------------
    function renderPalette() {
        const root = $("paperChoices");
        if (!root)
            return;
        root.innerHTML = "";
        const hues = [0, 18, 32, 48, 72, 105, 132, 158, 180, 198, 218, 238, 258, 278, 298, 318, 338];
        const names = [
            "Rosa",
            "Coral",
            "Pêssego",
            "Dourado",
            "Lima",
            "Verde",
            "Menta",
            "Turquesa",
            "Ciano",
            "Azul",
            "Índigo",
            "Azul-violeta",
            "Violeta",
            "Roxo",
            "Magenta",
            "Pink",
            "Framboesa"
        ];
        const styles = [
            { n: "Pastel", s: 62, l: 88 },
            { n: "Névoa", s: 42, l: 94 },
            { n: "Vivo", s: 92, l: 58 },
            { n: "Luminoso", s: 96, l: 72 },
            { n: "Profundo", s: 58, l: 37 }
        ];
        hues.forEach((h, i) => styles.forEach((v, j) => {
            const color = `hsl(${h} ${v.s}% ${v.l}%)`;
            const b = document.createElement("button");
            b.type = "button";
            b.className = "swatch";
            b.dataset.color = hslToHex(h, v.s, v.l);
            b.title = `${names[i]} ${v.n}`;
            b.setAttribute("aria-label", `${names[i]} ${v.n}`);
            b.innerHTML = `<i style="background:${color}"></i><span>${names[i]}<small>${v.n}</small></span>`;
            root.appendChild(b);
        }));
    }
    function hslToHex(h, s, l) {
        s /= 100;
        l /= 100;
        const k = n => (n + h / 30) % 12;
        const a = s * Math.min(l, 1 - l);
        const f = n => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))));
        return `#${[f(0), f(8), f(4)].map(x => x.toString(16).padStart(2, "0")).join("")}`;
    }
    function renderDecorOptions() {
        const root = $("decorOptions");
        if (!root)
            return;
        root.innerHTML = "";
        decorItems.forEach(([id, name, icon], i) => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = `decor-chip${id === state.decor ? " active" : ""}`;
            b.dataset.decor = id;
            b.dataset.name = name;
            b.innerHTML = `<span aria-hidden="true">${icon}</span><small>${String(i + 1).padStart(2, "0")}</small> ${name}`;
            root.appendChild(b);
        });
    }
    // ------------------------------------------------------------
    // Conversas e interações da Lumi na página inicial
    // ------------------------------------------------------------
    const { stopLumiFeeding } = window.LettersToYouModules.initLumiInteractions({
        $, toast, registerInteraction: () => { lastInteraction = Date.now(); }
    });

    // ------------------------------------------------------------
    // Inicialização e leitura de links recebidos
    // ------------------------------------------------------------
    async function load() {
        // O formato antigo não distinguia uma carta recebida de um rascunho do autor.
        // Por segurança, dados antigos ambíguos não são migrados para o novo rascunho privado.
        try {
            localStorage.removeItem(LEGACY_DRAFT_STORAGE_KEY);
        }
        catch (error) { }
        const h = new URLSearchParams(location.hash.slice(1));
        if (h.has("letter")) {
            try {
                const encodedLetter = h.get("letter") || "";
                if (encodedLetter.length > 7000)
                    throw new Error("Link da cartinha excede o limite aceito.");
                const x = await decodeShare(encodedLetter);
                if (!x || typeof x !== "object" || Array.isArray(x) || typeof x.message !== "string")
                    throw new Error("Conteúdo da cartinha inválido.");
                if (x.message.length > 5000 || String(x.to || "").length > 60 || String(x.from || "").length > 60 || String(x.title || "").length > 90 || String(x.secret || "").length > 240)
                    throw new Error("Esta cartinha contém campos acima dos limites permitidos.");
                if (!modelThemes[x.model])
                    throw new Error("O clima desta cartinha não é válido.");
                if (!fontConfig[normalizeFont(x.font)])
                    throw new Error("A fonte desta cartinha não é válida.");
                if (!decorItems.some(item => item[0] === x.decor))
                    throw new Error("A decoração desta cartinha não é válida.");
                const allowedAnimations = ["petals", "stardust", "butterflies", "hearts", "glow", "confetti", "letters", "tulips", "ribbons", "moonlight", "none"];
                if (!allowedAnimations.includes(x.animation))
                    throw new Error("A animação desta cartinha não é válida.");
                if (x.useThemeColor === false && !/^#[0-9a-f]{6}$/i.test(String(x.customColor || "")))
                    throw new Error("A cor personalizada desta cartinha não é válida.");
                recipientRouteActive = true;
                recipientLetterData = { ...x };
                activeDraftId = null;
                pendingDraftRecord = null;
                composerSessionActive = false;
                $("recipient").value = x.to || "";
                $("sender").value = x.from || "";
                $("letterTitle").value = x.title || "";
                $("letterMessage").value = x.message || "";
                $("secretMessage").value = x.secret || "";
                $("letterKind").value = x.type || $("letterKind").value;
                applySavedPreferences(x);
                state.unlocked = 4;
                state.decorTouched = true;
                // Reaplica as preferências antes de exibir o convite, para que a primeira tela
                // já use o mesmo clima, a mesma paleta e a mesma ilustração da carta recebida.
                update();
                // O link mágico é um destino independente: nunca exibe a entrada do Universo.
                document.documentElement.classList.remove("shared-letter-route-pending");
                document.documentElement.classList.add("shared-letter-route");
                view("atelier");
                step("delivery", { speak: false, viaSharedLink: true });
                prepareRecipientLetter();
                // A cópia de leitura permanece intacta; a prévia e os campos do editor ficam vazios.
                clearEditorPreviewContents();
                resetComposerFields();
                document.body.classList.add("universe-entered", "recipient-invite-active");
                const invite = $("recipientInvite");
                invite?.classList.add("is-visible");
                invite?.setAttribute("aria-hidden", "false");
                const entry = $("entryScreen");
                entry?.setAttribute("aria-hidden", "true");
                return;
            }
            catch (e) {
                recipientRouteActive = false;
                recipientLetterData = null;
                document.documentElement.classList.remove("shared-letter-route-pending", "shared-letter-route");
                document.body.classList.remove("recipient-invite-active");
                $("recipientInvite")?.classList.remove("is-visible");
                resetComposerFields();
                console.warn("Link de carta inválido", e);
            }
        }
        pendingDraftRecord = readPrivateDraft();
        update({ persist: false });
        moveLumi();
        document.querySelectorAll(".atelier-tab").forEach(t => {
            t.disabled = true;
            t.setAttribute("aria-disabled", "true");
            t.tabIndex = -1;
        });
    }
    // Lumi reage às interações e oferece ajuda contextual sem interromper a escrita.
    document.addEventListener("click", e => {
        const target = e.target.closest("button, .model-card, .swatch, .decor-chip");
        if (!target || target.id === "lumiHelperButton" || target.closest("#lumiHelperReplies"))
            return;
        lastInteraction = Date.now();
        if (target.matches(".swatch") || target.matches(".decor-chip"))
            lumiReact("happy");
        else if (target.id === "makeLink")
            lumiReact("success", "Seu carinho está pronto para viajar pelo mundo! 💌");
    });
    document.addEventListener("input", () => {
        lastInteraction = Date.now();
    });
    window.addEventListener("pagehide", () => {
        if (!recipientRouteActive && !draftFinalized && composerSessionActive)
            savePrivateDraft();
    });
    document.addEventListener("visibilitychange", () => {
        if (document.hidden && !recipientRouteActive && !draftFinalized && composerSessionActive)
            savePrivateDraft();
    });
    // Pequenos gestos espontâneos: a Lumi não fica imóvel enquanto a pessoa explora.
    // ------------------------------------------------------------
    // Comportamento espontâneo da Lumi
    // ------------------------------------------------------------
    const idleMoods = ["curious-mood", "wiggle-mood", "bounce-mood", "sparkle-mood", "sleepy-mood"];
    const lowPowerDevice = window.matchMedia("(max-width: 760px)").matches
        || Boolean(navigator.connection?.saveData)
        || (Number(navigator.hardwareConcurrency) > 0 && Number(navigator.hardwareConcurrency) <= 4)
        || (Number(navigator.deviceMemory) > 0 && Number(navigator.deviceMemory) <= 4);
    function scheduleLumiMood() {
        clearTimeout(lumiMoodTimer);
        const delay = lowPowerDevice ? 15000 + Math.random() * 9000 : 6500 + Math.random() * 6500;
        lumiMoodTimer = setTimeout(() => {
            if (!document.hidden && (!lowPowerDevice || document.visibilityState === "visible")) {
                const mobileMoods = ["curious-mood", "wiggle-mood", "sleepy-mood"];
                const choices = lowPowerDevice ? mobileMoods : idleMoods;
                playLumiMood(choices[Math.floor(Math.random() * choices.length)]);
            }
            scheduleLumiMood();
        }, delay);
    }
    scheduleLumiMood();
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden)
            scheduleLumiMood();
        else
            clearTimeout(lumiMoodTimer);
    });
    // ------------------------------------------------------------
    // Entrada, navegação e despedida do Universo
    // ------------------------------------------------------------
    const entryScreen = $("entryScreen");
    const farewellScreen = $("farewellScreen");
    const exitDialog = $("exitDialog");
    const topExitButton = $("exitUniverse");
    const enterButton = $("enterUniverse");
    const recipientInvite = $("recipientInvite");
    $("recipientOpenButton")?.addEventListener("click", async () => {
        const button = $("recipientOpenButton");
        const stage = $("recipientEnvelope");
        const shell = $("recipientEnvelopeShell");
        const paper = $("recipientLetterContext");
        if (!button || button.disabled || !stage || !shell || !paper)
            return;
        if (stage.dataset.ready !== "true" && !prepareRecipientLetter())
            return;
        button.disabled = true;
        button.setAttribute("aria-expanded", "true");
        stage.setAttribute("aria-hidden", "false");
        const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
        // Primeiro, o envelope ganha espaço e flutua. A folha continua inteiramente guardada.
        recipientInvite?.classList.add("is-opening");
        await wait(reduceMotion ? 0 : 760);
        // Calcula o percurso a partir das dimensões reais: a borda inferior visível da folha
        // permanece alinhada à base do envelope durante toda a retirada, sem escapar por baixo.
        const shellHeight = shell.clientHeight || parseFloat(getComputedStyle(shell).height) || 0;
        const paperHeight = parseFloat(getComputedStyle(paper).height) || paper.offsetHeight || 0;
        if (shellHeight > 0 && paperHeight > 0) {
            const startTop = shellHeight * .44;
            const endTop = shellHeight - paperHeight - 3;
            const visibleHeight = Math.max(1, shellHeight - startTop - 3);
            const startClip = Math.max(0, Math.min(98, (1 - visibleHeight / paperHeight) * 100));
            paper.style.setProperty("--recipient-sheet-start", `${startTop}px`);
            paper.style.setProperty("--recipient-sheet-end", `${endTop}px`);
            paper.style.setProperty("--recipient-sheet-start-clip", `${startClip}%`);
        }
        // A aba abre e revela apenas a parte superior da folha dentro da boca do envelope.
        recipientInvite?.classList.add("is-flap-open");
        await wait(reduceMotion ? 0 : 980);
        // A folha sobe de dentro do bolso. O recorte inferior acompanha o movimento
        // com a mesma curva e duração, mantendo a base escondida dentro do envelope.
        recipientInvite?.classList.add("is-letter-open");
        await wait(reduceMotion ? 0 : 1660);
        // Depois de sair completamente, a carta passa à frente do envelope e se acomoda
        // no centro da tela para que a pessoa consiga ler a folha inteira.
        recipientInvite?.classList.add("is-letter-front");
        const shellRect = shell.getBoundingClientRect();
        const paperRect = paper.getBoundingClientRect();
        const safeTop = 18;
        const safeBottom = 18;
        const centeredTop = (window.innerHeight - paperRect.height) / 2 - shellRect.top;
        const fittedTop = Math.max(safeTop - shellRect.top, Math.min(centeredTop, window.innerHeight - paperRect.height - safeBottom - shellRect.top));
        paper.style.setProperty("--recipient-sheet-final-top", `${fittedTop}px`);
        paper.style.setProperty("z-index", "24", "important");
        paper.setAttribute("aria-label", "Carta recebida");
        await wait(reduceMotion ? 0 : 560);
        // Usa exatamente o efeito escolhido no momento da criação da carta.
        if (recipientInvite?.classList.contains("is-letter-front"))
            burst();
    });
    enterButton?.addEventListener("click", () => {
        document.body.classList.add("universe-entered");
        document.body.classList.remove("universe-leaving", "farewell-active");
        farewellScreen?.classList.remove("is-active", "is-ending");
        farewellScreen?.setAttribute("aria-hidden", "true");
        entryScreen?.setAttribute("aria-hidden", "true");
        // Aguarda a transição terminar e a página inicial se apresentar antes da Lumi falar.
        window.clearTimeout(welcomeVoiceTimer);
        window.LumiVoice?.stop();
        welcomeVoiceTimer = window.setTimeout(() => {
            if (document.body.classList.contains("universe-entered") && !document.body.classList.contains("farewell-active") && !document.hidden) {
                window.LumiVoice?.play("welcome", { target: "home" });
            }
        }, 1400);
    });
    $("exitUniverse")?.addEventListener("click", () => {
        if (!exitDialog)
            return;
        window.clearTimeout(welcomeVoiceTimer);
        window.LumiVoice?.stop();
        exitDialog.showModal();
    });
    $("stayInUniverse")?.addEventListener("click", () => exitDialog?.close());
    let musicWasOnBeforeFarewell = false;
    let farewellRun = 0;
    const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));
    $("confirmExitUniverse")?.addEventListener("click", async () => {
        const confirmButton = $("confirmExitUniverse");
        const run = ++farewellRun;
        confirmButton.disabled = true;
        if (topExitButton)
            topExitButton.disabled = true;
        confirmButton.textContent = "A Lumi está se despedindo...";
        exitDialog?.close();
        musicWasOnBeforeFarewell = window.LTYAudio?.getState?.().musicOn !== false;
        window.LTYAudio?.setMusic?.(false);
        window.LumiVoice?.stop();
        farewellScreen?.classList.remove("is-ending");
        farewellScreen?.setAttribute("aria-hidden", "false");
        document.body.classList.add("farewell-active");
        requestAnimationFrame(() => farewellScreen?.classList.add("is-active"));
        const soundsAreOn = window.LTYAudio?.getState?.().soundsOn !== false;
        let spoken = false;
        if (soundsAreOn) {
            spoken = await (window.LumiVoice?.play("farewell", { target: "farewell" }) || Promise.resolve(false));
        }
        else {
            // Respeita a opção de silêncio: a despedida visual continua, sem forçar áudio.
            await wait(2400);
        }
        if (run !== farewellRun)
            return;
        if (!spoken && soundsAreOn) {
            // Falha de carregamento não prende a pessoa na tela; oferece uma despedida visual breve.
            const status = $("farewellStatus");
            if (status)
                status.textContent = "Até a próxima! Estarei guardando seu cantinho com carinho. 💗";
            await wait(1800);
        }
        if (run !== farewellRun)
            return;
        window.LumiVoice?.stop();
        view("home");
        farewellScreen?.classList.add("is-ending");
        document.body.classList.remove("farewell-active", "universe-leaving");
        document.body.classList.remove("universe-entered");
        entryScreen?.setAttribute("aria-hidden", "false");
        window.scrollTo(0, 0);
        window.setTimeout(() => {
            if (run !== farewellRun)
                return;
            farewellScreen?.classList.remove("is-active", "is-ending");
            farewellScreen?.setAttribute("aria-hidden", "true");
            confirmButton.disabled = false;
            if (topExitButton)
                topExitButton.disabled = false;
            confirmButton.innerHTML = 'Me despedir <span aria-hidden="true">→</span>';
            if (musicWasOnBeforeFarewell)
                window.LTYAudio?.setMusic?.(true);
        }, 900);
    });
    $("resumeDraftButton")?.addEventListener("click", () => {
        $("draftResumeDialog")?.close();
        resumeSavedDraft();
    });
    $("discardDraftButton")?.addEventListener("click", () => {
        $("draftResumeDialog")?.close();
        removePrivateDraft();
        startFreshLetter();
    });
    $("finishLetter")?.addEventListener("click", () => {
        if (!hasMeaningfulDraft(readLetter())) {
            toast("Ainda não há um rascunho para finalizar.");
            return;
        }
        $("finalizeDraftDialog")?.showModal();
    });
    $("cancelFinalizeDraft")?.addEventListener("click", () => $("finalizeDraftDialog")?.close());
    $("confirmFinalizeDraft")?.addEventListener("click", () => {
        $("finalizeDraftDialog")?.close();
        removePrivateDraft();
        finalizedDraftSnapshot = JSON.stringify(readLetter());
        draftFinalized = true;
        composerSessionActive = true;
        toast("Rascunho privado removido. Sua carta continua disponível para compartilhar nesta etapa. 💜");
    });
    load();
})();
