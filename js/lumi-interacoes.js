/* Interações da Lumi: diálogo, magia, carinho, alimentação e ajuda.
   Recebe somente as operações que precisa do controlador principal. */
window.LTYInstallLumiInteractions = ({ $, toast, cancelWelcome, isHome }) => {
    let homeOverlayTimer, lumiJokeLaughTimer, carinhoAtual = null;
    // ------------------------------------------------------------
    // Conversas e interações da Lumi na página inicial
    // ------------------------------------------------------------
    function clearHomeOverlay() {
        const root = $("homeMagicOverlay");
        if (!root)
            return;
        clearTimeout(homeOverlayTimer);
        root.classList.remove("show", "fireworks");
        root.innerHTML = "";
    }
    function homeMood(mood = "happy", duration = 1900) {
        const host = $("lumiHome");
        const classes = ["happy", "dance-mood", "curious-mood", "wiggle-mood", "bounce-mood", "sparkle-mood", "laughing"];
        host.classList.remove(...classes);
        void host.offsetWidth;
        host.classList.add("happy", mood);
        setTimeout(() => host.classList.remove("happy", mood), duration);
    }
    function stopHomeVoice() {
        pararCarinho();
        window.LumiVoice?.stop();
    }
    function homeVoice(clip, mood = "happy") {
        const host = $("lumiHome");
        if (mood)
            homeMood(mood, 2100);
        host?.classList.remove("show-message");
        return window.LumiVoice?.play(clip, { target: "home" }) || Promise.resolve(false);
    }
    const lumiDialogueDefaultTitle = "Oi! Sobre o que vamos conversar?";
    const lumiDialogueDefaultSubtitle = "Escolha uma curiosidade sobre o meu universo. ✨";
    function resetHomeDialogueHeading() {
        const title = $("lumiDialogueTitle"), subtitle = $("lumiDialogueSubtitle");
        if (title)
            title.textContent = lumiDialogueDefaultTitle;
        if (subtitle)
            subtitle.textContent = lumiDialogueDefaultSubtitle;
    }
    function closeHomeDialogue() {
        const panel = $("lumiDialogue"), host = $("lumiHome"), scene = panel?.closest(".wonder-scene");
        if (!panel)
            return;
        stopLumiFeeding();
        stopHomeVoice();
        clearTimeout(lumiJokeLaughTimer);
        host.classList.remove("laughing", "show-message");
        panel.hidden = true;
        scene?.classList.remove("has-dialogue");
        host.setAttribute("aria-expanded", "false");
        $("lumiDialogueChoices").hidden = false;
        $("lumiDialogueAnswer").hidden = true;
        resetHomeDialogueHeading();
    }
    function openHomeDialogue() {
        const panel = $("lumiDialogue"), host = $("lumiHome"), scene = panel?.closest(".wonder-scene");
        if (!panel)
            return;
        clearTimeout(lumiJokeLaughTimer);
        host.classList.remove("laughing", "show-message");
        if (!panel.hidden) {
            closeHomeDialogue();
            return;
        }
        stopLumiFeeding();
        stopHomeVoice();
        resetHomeDialogueHeading();
        panel.hidden = false;
        scene?.classList.add("has-dialogue");
        host.setAttribute("aria-expanded", "true");
        $("lumiDialogueChoices").hidden = false;
        $("lumiDialogueAnswer").hidden = true;
        homeMood("curious-mood", 1500);
        window.LumiVoice?.play("curiosity", { target: "home" });
    }
    function fireworkBurst() {
        const root = $("homeMagicOverlay");
        if (!root)
            return;
        clearHomeOverlay();
        root.classList.add("show", "fireworks");
        const colors = ["#ffe69b", "#ff8fc8", "#ffffff", "#8fe8ee", "#d6b4ff", "#ffb37e"];
        const points = [[28, 30], [72, 25], [50, 48]];
        points.forEach(([x, y], clusterIndex) => {
            const cluster = document.createElement("div");
            cluster.className = "lumi-firework";
            cluster.style.left = `${x}%`;
            cluster.style.top = `${y}%`;
            cluster.style.animationDelay = `${clusterIndex * .16}s`;
            for (let i = 0; i < 18; i++) {
                const spark = document.createElement("i");
                const angle = (Math.PI * 2 * i) / 18;
                const distance = 38 + Math.random() * 44;
                spark.style.setProperty("--spark-x", `${Math.cos(angle) * distance}px`);
                spark.style.setProperty("--spark-y", `${Math.sin(angle) * distance}px`);
                spark.style.setProperty("--spark-color", colors[(i + clusterIndex) % colors.length]);
                spark.style.animationDelay = `${clusterIndex * .16 + Math.random() * .08}s`;
                cluster.append(spark);
            }
            root.append(cluster);
        });
        homeOverlayTimer = setTimeout(clearHomeOverlay, 1750);
    }
    function homeMagic(kind) {
        const root = $("homeMagicOverlay");
        if (!root)
            return;
        clearHomeOverlay();
        window.AtelieLumi.chuva(root,kind);
        root.classList.add("show");
        homeOverlayTimer = setTimeout(clearHomeOverlay, 3950);
        closeHomeDialogue();
        const clip = kind === "letters" ? "rainLetters" : "rainTulips";
        const mood = kind === "letters" ? "sparkle-mood" : "dance-mood";
        homeMood(mood, 2200);
        window.LumiVoice?.playSequence(["surprise", clip], { target: "home" });
    }
    // ------------------------------------------------------------
    // Alimentação e pequenas reações da Lumi
    // ------------------------------------------------------------
    let lumiFeedTimer, lumiFeedReplyTimer;
    function stopLumiFeeding() {
        clearTimeout(lumiFeedTimer);
        clearTimeout(lumiFeedReplyTimer);
        $("lumiHome")?.classList.remove("feeding");
        window.LTYAudio?.stopChew?.();
    }
    document.addEventListener("lty:soundschange", event => {
        if (event.detail?.enabled === false)
            stopLumiFeeding();
    });
    function feedLumi(food) {
        if (!$("lumiDialogue").hidden)
            closeHomeDialogue();
        // Cada nova oferta cancela a rotina anterior para evitar falas e animações de alimentação sobrepostas.
        clearTimeout(lumiFeedTimer);
        clearTimeout(lumiFeedReplyTimer);
        stopHomeVoice();
        const host = $("lumiHome");
        host.classList.remove("show-message", "feeding");
        void host.offsetWidth;
        host.classList.add("feeding");
        window.LTYAudio?.play("feed");
        const chewDuration = window.LTYAudio?.chewLumi?.(food) || 1650;
        const eatingDuration = Math.max(1650, chewDuration);
        const mount = host.querySelector("[data-lumi-3d]");
        if (mount) {
            mount._lumiFeedUntil = performance.now() + eatingDuration;
            if (typeof mount._lumiFeed === "function")
                mount._lumiFeed(eatingDuration);
        }
        const foodClips = { "🍓": "strawberry", "🍰": "cake", "🍪": "cookie", "🧁": "cupcake" };
        // A Lumi termina de mastigar antes de agradecer em voz alta.
        lumiFeedTimer = setTimeout(() => host.classList.remove("feeding"), eatingDuration);
        lumiFeedReplyTimer = setTimeout(() => {
            if (!host.isConnected)
                return;
            homeVoice(foodClips[food] || "happiness", "happy");
        }, eatingDuration + 480);
    }
    // Qualquer nova interação invalida o retorno de áudio do gesto anterior.
    function pararCarinho(){
        if(!carinhoAtual)return;
        const {mount,layer,timer}=carinhoAtual;
        carinhoAtual=null;clearTimeout(timer);
        mount?._lumiCancelarCarinho?.();
        layer.remove();
    }
    $("petLumi").onclick = () => {
        closeHomeDialogue();
        clearHomeOverlay();
        cancelWelcome();
        const host=$("lumiHome"),mount=host.querySelector("[data-lumi-3d]");
        host.classList.remove("happy","wiggle-mood","dance-mood","bounce-mood","sparkle-mood","curious-mood");
        host.querySelector(".lumi-speech-motif-layer")?.remove();
        const gesto={mount,layer:window.AtelieLumi.carinho(host)};
        carinhoAtual=gesto;
        const fim=()=>{
            if(carinhoAtual!==gesto)return;
            gesto.layer.remove();carinhoAtual=null;
            if (document.hidden || !isHome() || document.body.classList.contains("farewell-active")) return;
            window.LumiVoice?.playSequence(["affection", "affectionDialogue"], { target: "home" });
            toast("Lumi está feliz com o carinho!");
        };
        if(mount?._lumiCarinho)mount._lumiCarinho(fim);
        else gesto.timer=setTimeout(fim,1950);
    };
    document.addEventListener("visibilitychange",()=>{ if(document.hidden)pararCarinho(); });
    $("spinLumi").onclick = () => {
        closeHomeDialogue();
        const host = $("lumiHome"), mount = host.querySelector("[data-lumi-3d]");
        if (mount && typeof mount._lumiSpin === "function") {
            mount._lumiSpin(1450);
        }
        else {
            host.classList.remove("spin-360");
            void host.offsetWidth;
            host.classList.add("spin-360");
            setTimeout(() => host.classList.remove("spin-360"), 1450);
        }
        homeMood("dance-mood", 1900);
        homeVoice("spin", "dance-mood");
        fireworkBurst();
    };
    $("rainLetters").onclick = () => homeMagic("letters");
    $("rainTulips").onclick = () => homeMagic("tulips");
    function isLumiMouthDropAt(x, y) {
        const mount = $("lumiHome").querySelector("[data-lumi-3d]");
        if (mount && typeof mount._lumiIsMouthDrop === "function")
            return mount._lumiIsMouthDrop(x, y);
        if (!mount)
            return false;
        const r = mount.getBoundingClientRect();
        if (!r.width || !r.height)
            return false;
        const px = (x - r.left) / r.width, py = (y - r.top) / r.height;
        return px >= .43 && px <= .57 && py >= .63 && py <= .76;
    }
    let ignoreFoodClickUntil = 0, foodDrag = null, foodDragGhost = null;
    const lumiFoodMount = $("lumiHome").querySelector("[data-lumi-3d]");
    function setFoodMouthHover(active) {
        const on = Boolean(active);
        $("lumiHome").classList.toggle("feeding-hover", on);
        if (lumiFoodMount) {
            lumiFoodMount._lumiMouthHovered = on;
            if (typeof lumiFoodMount._lumiSetMouthHover === "function")
                lumiFoodMount._lumiSetMouthHover(on);
        }
    }
    function removeFoodDragGhost() {
        if (foodDragGhost) {
            foodDragGhost.remove();
            foodDragGhost = null;
        }
    }
    function moveFoodDragGhost(x, y) {
        if (foodDragGhost) {
            foodDragGhost.style.left = `${x}px`;
            foodDragGhost.style.top = `${y}px`;
        }
    }
    function cancelFoodDrag() {
        foodDrag = null;
        removeFoodDragGhost();
        setFoodMouthHover(false);
        document.querySelectorAll(".food-chip.is-dragging").forEach(el => el.classList.remove("is-dragging"));
    }
    document.querySelectorAll(".food-chip").forEach(b => {
        // Pointer Events substituem o arraste HTML5 nativo, que exibia o cursor de bloqueio.
        b.draggable = false;
        b.setAttribute("draggable", "false");
        b.addEventListener("dragstart", e => e.preventDefault());
        b.addEventListener("click", e => {
            if (Date.now() < ignoreFoodClickUntil) {
                e.preventDefault();
                e.stopPropagation();
                return;
            }
            feedLumi(b.dataset.food);
        });
        b.style.touchAction = "none";
        b.addEventListener("pointerdown", e => {
            if (e.pointerType === "mouse" && e.button !== 0)
                return;
            if (foodDrag)
                return;
            foodDrag = {
                id: e.pointerId,
                food: b.dataset.food,
                button: b,
                startX: e.clientX,
                startY: e.clientY,
                moved: false,
                overMouth: false
            };
            try {
                b.setPointerCapture(e.pointerId);
            }
            catch (_) { }
        });
        b.addEventListener("pointermove", e => {
            if (!foodDrag || foodDrag.id !== e.pointerId)
                return;
            const dx = e.clientX - foodDrag.startX, dy = e.clientY - foodDrag.startY;
            if (!foodDrag.moved && Math.hypot(dx, dy) > 6) {
                foodDrag.moved = true;
                ignoreFoodClickUntil = Date.now() + 900;
                foodDragGhost = document.createElement("span");
                foodDragGhost.className = "lumi-food-drag-ghost";
                foodDragGhost.setAttribute("aria-hidden", "true");
                foodDragGhost.textContent = foodDrag.food;
                document.body.append(foodDragGhost);
                b.classList.add("is-dragging");
            }
            if (foodDrag.moved) {
                e.preventDefault();
                moveFoodDragGhost(e.clientX, e.clientY);
                const over = isLumiMouthDropAt(e.clientX, e.clientY);
                if (over !== foodDrag.overMouth) {
                    foodDrag.overMouth = over;
                    setFoodMouthHover(over);
                }
            }
        });
        const finishFoodDrag = e => {
            if (!foodDrag || foodDrag.id !== e.pointerId)
                return;
            const drag = foodDrag;
            if (drag.moved) {
                e.preventDefault();
                ignoreFoodClickUntil = Date.now() + 900;
                const received = isLumiMouthDropAt(e.clientX, e.clientY);
                cancelFoodDrag();
                if (received)
                    feedLumi(drag.food);
                else
                    toast("Aproxime a comidinha da boquinha da Lumi. 💜");
            }
            else {
                foodDrag = null;
                setFoodMouthHover(false);
            }
        };
        b.addEventListener("pointerup", finishFoodDrag);
        b.addEventListener("pointercancel", e => {
            if (foodDrag && foodDrag.id === e.pointerId)
                cancelFoodDrag();
        });
        b.addEventListener("lostpointercapture", e => {
            if (foodDrag && foodDrag.id === e.pointerId)
                cancelFoodDrag();
        });
    });
    $("lumiHome").addEventListener("click", () => openHomeDialogue());
    // ------------------------------------------------------------
    // Central de ajuda, diálogos e tutoriais
    // ------------------------------------------------------------
    const lumiTopics = {
        story: {
            clip: "story",
            title: "A história do Universo das Cartas",
            subtitle: "A história que deu origem ao meu lar. 🌌"
        },
        "joke-space": {
            clip: "jokeSpace",
            title: "Uma piada do espaço",
            subtitle: "Uma brincadeira que viajou entre as estrelas. 🪐",
            laugh: true
        },
        "joke-mail": {
            clip: "jokeMail",
            title: "Uma piada do correio",
            subtitle: "Prepare-se para uma gracinha postal. 💌",
            laugh: true
        },
        song: {
            clip: "favoriteSong",
            title: "Minha música favorita",
            subtitle: "Uma canção que mora pertinho do meu coração. 🎵"
        },
        guardian: {
            clip: "guardian",
            title: "O trabalho de uma guardiã",
            subtitle: "Um pouquinho sobre o meu papel neste universo. ✨"
        },
        letters: { clip: "letters", title: "As cartinhas especiais", subtitle: "Cada cartinha carrega um sentimento. 💌" }
    };
    const dialogue = $("lumiDialogue");
    dialogue?.addEventListener("click", event => {
        const choice = event.target.closest("[data-lumi-topic]");
        if (choice) {
            const topic = choice.dataset.lumiTopic, item = lumiTopics[topic];
            if (!item)
                return;
            clearTimeout(lumiJokeLaughTimer);
            $("lumiHome").classList.remove("laughing");
            $("lumiDialogueTitle").textContent = item.title;
            $("lumiDialogueSubtitle").textContent = item.subtitle;
            $("lumiDialogueChoices").hidden = true;
            $("lumiDialogueAnswer").hidden = false;
            $("lumiDialogueAnswerText").textContent = item.subtitle;
            const homeStatus = $("lumiHomeVoiceStatus");
            homeStatus.classList.add("is-playing");
            homeStatus.querySelector("span:last-child").textContent = "A Lumi está falando...";
            const speech = window.LumiVoice?.play(item.clip, { target: "home" }) || Promise.resolve(false);
            speech.then(async (ok) => {
                if (!ok) {
                    homeStatus.classList.remove("is-playing");
                    homeStatus.querySelector("span:last-child").textContent = "Não foi possível reproduzir este áudio. Tente novamente.";
                    return;
                }
                if (item.laugh) {
                    const host = $("lumiHome"), mount = host.querySelector("[data-lumi-3d]");
                    if (typeof mount?._lumiLaugh === "function")
                        mount._lumiLaugh(2600);
                    host.classList.add("laughing");
                    await window.LumiVoice?.play("laugh", { target: "home" });
                    host.classList.remove("laughing");
                }
                homeStatus.classList.remove("is-playing");
                homeStatus.querySelector("span:last-child").textContent = "Prontinho! Escolha outra curiosidade para ouvir. 💜";
            });
            return;
        }
        if (event.target.closest("#lumiDialogueBack")) {
            clearTimeout(lumiJokeLaughTimer);
            $("lumiHome").classList.remove("laughing");
            stopHomeVoice();
            $("lumiHomeVoiceStatus").classList.remove("is-playing");
            $("lumiHomeVoiceStatus").querySelector("span:last-child").textContent = "Escolha uma curiosidade para ouvir a Lumi.";
            $("lumiDialogueChoices").hidden = false;
            $("lumiDialogueAnswer").hidden = true;
            resetHomeDialogueHeading();
            window.LTYAudio?.play("click");
            return;
        }
        if (event.target.closest("#lumiDialogueClose")) {
            closeHomeDialogue();
        }
    });
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !$("lumiDialogue").hidden)
            closeHomeDialogue();
    });
    function openLumiHelp() {
        const dialog = $("lumiHelpDialog");
        if (dialog && !dialog.open) {
            if (typeof dialog.showModal === "function")
                dialog.showModal();
            else
                dialog.setAttribute("open", "");
        }
        const status = $("lumiHelpVoiceStatus");
        status.classList.add("is-playing");
        status.textContent = "A Lumi está apresentando a central de ajuda...";
        window.LumiVoice?.play("helpOpen", { target: "helper" }).then(ok => {
            status.classList.remove("is-playing");
            status.textContent = ok ? "Agora escolha uma etapa do tutorial ou consulte as dúvidas frequentes." : "Você pode consultar o tutorial e as dúvidas frequentes abaixo.";
        });
    }
    $("lumiHelperButton")?.addEventListener("click", openLumiHelp);
    document.querySelectorAll("[data-open-help]").forEach(button => button.addEventListener("click", openLumiHelp));
    const helpTutorialClips = ["tutorialModels", "tutorialEditor", "tutorialDecorate", "tutorialDelivery"];
    document.querySelectorAll("[data-help-audio]").forEach(button => button.addEventListener("click", () => {
        const clip = button.dataset.helpAudio;
        const status = $("lumiHelpVoiceStatus");
        status.classList.add("is-playing");
        status.textContent = "A Lumi está explicando esta etapa...";
        window.LumiVoice?.play(clip, { target: "helper" }).then(ok => {
            status.classList.remove("is-playing");
            status.textContent = ok ? "Prontinho! Você pode ouvir outra etapa quando quiser. 💜" : "Não foi possível reproduzir o áudio desta etapa.";
        });
    }));
    $("playFullHelpTutorial")?.addEventListener("click", () => {
        const status = $("lumiHelpVoiceStatus");
        status.classList.add("is-playing");
        status.textContent = "A Lumi começou o tutorial completo. Você pode acompanhar as quatro etapas por aqui. ✨";
        window.LumiVoice?.playSequence(helpTutorialClips, { target: "helper" }).then(ok => {
            status.classList.remove("is-playing");
            status.textContent = ok ? "Tutorial concluído! Agora você já conhece o caminho. 💜" : "O tutorial foi interrompido ou não pôde ser reproduzido.";
        });
    });
    ["lumiHelpClose", "lumiHelpDone"].forEach(id => $(id)?.addEventListener("click", () => $("lumiHelpDialog")?.close()));
    $("lumiHelpDialog")?.addEventListener("click", event => {
        if (event.target === $("lumiHelpDialog"))
            $("lumiHelpDialog").close();
    });
    $("lumiHelpDialog")?.addEventListener("close", () => window.LumiVoice?.stop());
    return Object.freeze({ stopLumiFeeding, pararCarinho, closeHomeDialogue, clearHomeOverlay });
};
