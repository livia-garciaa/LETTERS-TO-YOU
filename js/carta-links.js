/* Leitura e escrita de links mágicos, inclusive os formatos antigos. */
(() => {
    const { modelThemes, decorItems, normalizeFont } = window.LTYLetterConfig;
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

    // Interrompe a descompactação assim que ultrapassa o limite, sem acumular a saída inteira.
    async function readLimited(stream, limit) {
        const reader = stream.getReader();
        const chunks = [];
        let size = 0;
        try {
            for (;;) {
                const { value, done } = await reader.read();
                if (done) break;
                size += value.byteLength;
                if (size > limit) {
                    await reader.cancel().catch(() => {});
                    throw new Error("O conteúdo desta cartinha é maior do que o permitido.");
                }
                chunks.push(value);
            }
        } finally {
            reader.releaseLock();
        }
        const result = new Uint8Array(size);
        let offset = 0;
        for (const chunk of chunks) { result.set(chunk, offset); offset += chunk.byteLength; }
        return result;
    }
    async function decodeShare(value) {
        if (typeof value !== "string" || !value.length || value.length > 7000)
            throw new Error("Link da cartinha inválido ou muito grande.");
        const format = value.startsWith("g1.") ? "gzip" : value.startsWith("j1.") ? "json" : "legacy";
        const encoded = format === "legacy" ? value : value.slice(3);
        if (!/^[A-Za-z0-9_+\/-]+={0,2}$/.test(encoded)) throw new Error("Codificação de carta inválida.");
        let bytes = base64UrlToBytes(encoded);
        if (format === "gzip") {
            if (typeof DecompressionStream !== "function")
                throw new Error("Este navegador não consegue abrir links compactados. Atualize o navegador.");
            const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
            bytes = await readLimited(stream, 50000);
        }
        if (bytes.length > 50000)
            throw new Error("O conteúdo desta cartinha é maior do que o permitido.");
        return JSON.parse(new TextDecoder().decode(bytes));
    }

    function validateSharedLetter(x) {
        if (!x || typeof x !== "object" || Array.isArray(x) || typeof x.message !== "string")
            throw new Error("Conteúdo da cartinha inválido.");
        for (const [field, limit] of Object.entries({message:5000,to:60,from:60,title:90,secret:240,type:100})) {
            if (x[field] != null && (typeof x[field] !== "string" || x[field].length > limit))
                throw new Error("Campo da cartinha inválido ou acima do limite.");
        }
        if (typeof x.model !== "string" || !Object.prototype.hasOwnProperty.call(modelThemes, x.model))
            throw new Error("O clima desta cartinha não é válido.");
        if (!decorItems.some(item => item[0] === x.decor))
            throw new Error("A decoração desta cartinha não é válida.");
        if (!["petals","stardust","butterflies","hearts","glow","confetti","letters","tulips","ribbons","moonlight","none"].includes(x.animation))
            throw new Error("A animação desta cartinha não é válida.");
        const color = x.customColor;
        if ((x.useThemeColor === false || x.paper === "custom") && (typeof color !== "string" || !/^#[0-9a-f]{6}$/i.test(color)))
            throw new Error("A cor personalizada desta cartinha não é válida.");
        for (const field of ["useThemeColor","useThemeDecor","decorManuallyChosen","showSecret"]) {
            if (x[field] !== undefined && typeof x[field] !== "boolean")
                throw new Error("Preferência da carta inválida.");
        }
        // Só retorna campos conhecidos, sem copiar propriedades arbitrárias do endereço.
        return {type:x.type || "",to:x.to || "",from:x.from || "",title:x.title || "",message:x.message,
            secret:x.showSecret === false ? "" : (x.secret || ""),model:x.model,
            paper:x.paper === "custom" ? "custom" : "theme",useThemeColor:x.useThemeColor,
            customColor:typeof color === "string" && /^#[0-9a-f]{6}$/i.test(color) ? color : "#fff0d9",
            font:normalizeFont(x.font),decor:x.decor,decorManuallyChosen:x.decorManuallyChosen,
            useThemeDecor:x.useThemeDecor,animation:x.animation,showSecret:x.showSecret !== false};
    }
    window.LTYLetterLinks = Object.freeze({encodeShare,decodeShare,validateSharedLetter});
})();
