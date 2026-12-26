/* Compartilhamento: link mágico, texto e fallback para cópia. */
(() => {
    const { encodeShare } = window.LTYLetterLinks;
    const shareInvitation = (recipient = "") => `💌 Uma cartinha especial${recipient ? ` para ${recipient}` : ""} está esperando por você. Abra o link, veja o envelope e descubra a surpresa que preparei com carinho. ✨`;
    async function makeShareUrl(x) {
        const shareData = { ...x, secret: x.showSecret ? x.secret : "" };
        return location.origin + location.pathname + "#letter=" + await encodeShare(shareData);
    }
    function buildSpecialMessage(x, { url = "", linkUnavailable = false } = {}) {
        const recipient = x.to || "alguém especial";
        const lines = [
            `💌 Uma cartinha especial para ${recipient} está chegando!`,
            "Alguém separou um momento para transformar sentimentos em palavras. Leia com carinho cada pedacinho desta mensagem.",
            "",
            "✧ ─────────────── ✧",
            `Para: ${recipient}`,
            `♡ ${x.title} ♡`,
            "",
            x.message.trim(),
            ...(x.secret && x.showSecret ? ["", `✦ Uma surpresa só para você: ${x.secret}`] : []),
            "",
            "Com carinho,",
            x.from,
            "✧ ─────────────── ✧",
            "Feita com carinho no Universo das Cartas. 💗"
        ];
        if (url) {
            lines.push("", "✨ Quer ver a cartinha ganhar vida? Entre no link abaixo para abrir o envelope e descobrir a apresentação especial:", url);
        }
        else if (linkUnavailable) {
            lines.push("", "✨ Esta mensagem foi preparada para ser compartilhada em texto. Para enviar a experiência interativa completa, gere o link mágico separadamente.");
        }
        return lines.join("\n");
    }
    function install({ $, d, readyToShare, toast }) {
        function setShareStatus(message, link = "", manualCopy = "") {
            if (!readyToShare())
                return;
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
            if (manualCopy) {
                const label = document.createElement("label");
                label.className = "manual-share-label";
                label.textContent = "Selecione o conteúdo para copiar:";
                const field = document.createElement("textarea");
                field.readOnly = true;
                field.rows = 5;
                field.value = manualCopy;
                field.setAttribute("autocomplete", "off");
                label.append(field);
                status.append(label);
            }
        }
        $("makeLink").onclick = async () => {
            if (!readyToShare())
                return;
            const x = d();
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
            if (!readyToShare(x))
                return;
            if (url.length > 7000) {
                setShareStatus("Esta carta ficou grande demais para um link mágico. Use “Mensagem especial” para compartilhar o texto completo ou encurte a mensagem.");
                toast("O link ficou grande demais. Use Mensagem especial ou encurte a carta.");
                return;
            }
            const payload = `${shareInvitation(x.to)}\n\n${url}`;
            try {
                await navigator.clipboard.writeText(payload);
                if (!readyToShare(x)) return;
                window.LumiVoice?.play("happiness", { target: "helper" });
                setShareStatus("Convite e link copiados! Envie apenas a quem você deseja: qualquer pessoa com o endereço poderá abrir a carta.", url);
                toast("Convite com link mágico copiado! 💌");
            }
            catch (error) {
                if (readyToShare(x)) setShareStatus("O navegador não permitiu a cópia automática. Copie o convite manualmente:", url, payload);
            }
        };
        $("makeText").onclick = async () => {
            if (!readyToShare())
                return;
            const x = d();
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
            if (!readyToShare(x))
                return;
            const url = candidateUrl && candidateUrl.length <= 7000 ? candidateUrl : "";
            const fullText = buildSpecialMessage(x, { url, linkUnavailable: !url && location.protocol !== "file:" });
            const shareTitle = `Uma cartinha especial para ${x.to || "alguém especial"}`;
            if (typeof navigator.share === "function") {
                try {
                    await navigator.share({ title: shareTitle, text: fullText });
                    if (!readyToShare(x)) return;
                    toast("Mensagem especial compartilhada! 💌");
                    setShareStatus("Sua mensagem especial foi enviada ao menu de compartilhamento.", url);
                }
                catch (error) {
                    if (!readyToShare(x) || error?.name === "AbortError")
                        return;
                    try {
                        await navigator.clipboard.writeText(fullText);
                        if (!readyToShare(x)) return;
                        toast("Mensagem especial copiada! 💌");
                        setShareStatus("Mensagem especial copiada, pronta para colar no aplicativo que preferir.", url);
                    }
                    catch (copyError) {
                        if (readyToShare(x)) setShareStatus("O navegador não permitiu compartilhar ou copiar automaticamente. Copie o texto manualmente:", url, fullText);
                    }
                }
            }
            else {
                try {
                    await navigator.clipboard.writeText(fullText);
                    if (!readyToShare(x)) return;
                    toast("Mensagem especial copiada! 💌");
                    setShareStatus("Mensagem especial copiada, pronta para colar no aplicativo que preferir.", url);
                }
                catch (error) {
                    if (readyToShare(x)) setShareStatus("O navegador não permitiu copiar automaticamente. Copie o texto manualmente:", url, fullText);
                }
            }
        };
    }
    window.LTYSharing = Object.freeze({ install, shareInvitation, makeShareUrl, buildSpecialMessage });
})();
