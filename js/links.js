/* Codificação de links mágicos e composição do texto compartilhado. */
(() => {
    function bytesToBase64Url(bytes) {
        let binary = "";
        const chunk = 0x8000;
        for (let i = 0; i < bytes.length; i += chunk)
            binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
        return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
    }
    function base64UrlToBytes(value) {
        let raw = value.replace(/-/g, "+").replace(/_/g, "/");
        while (raw.length % 4)
            raw += "=";
        const binary = atob(raw);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++)
            bytes[i] = binary.charCodeAt(i);
        return bytes;
    }
    async function encodeShare(obj) {
        const source = new TextEncoder().encode(JSON.stringify(obj));
        if (typeof CompressionStream === "function") {
            try {
                const stream = new Blob([source]).stream().pipeThrough(new CompressionStream("gzip"));
                const packed = new Uint8Array(await new Response(stream).arrayBuffer());
                return "g1." + bytesToBase64Url(packed);
            }
            catch (error) {
                console.warn("Compactação indisponível; usando formato compatível.", error);
            }
        }
        return "j1." + bytesToBase64Url(source);
    }
    async function decodeShare(value) {
        const format = value.startsWith("g1.") ? "gzip" : value.startsWith("j1.") ? "json" : "legacy";
        const encoded = format === "legacy" ? value : value.slice(3);
        let bytes = base64UrlToBytes(encoded);
        if (format === "gzip") {
            if (typeof DecompressionStream !== "function")
                throw new Error("Este navegador não consegue abrir links compactados. Atualize o navegador.");
            const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
            bytes = new Uint8Array(await new Response(stream).arrayBuffer());
        }
        if (bytes.length > 50000)
            throw new Error("O conteúdo desta cartinha é maior do que o permitido.");
        return JSON.parse(new TextDecoder().decode(bytes));
    }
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
    window.LettersToYouModules.links = { encodeShare, decodeShare, makeShareUrl, shareInvitation, buildSpecialMessage };
})();
