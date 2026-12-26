/* Rascunhos ficam exclusivamente neste dispositivo. Armazenamento pode estar bloqueado. */
(() => {
    "use strict";
    const KEY = "lettersToYouPrivateDraftV5";
    const LEGACY = "lettersToYouDraftV4";
    const expiryMs = 30 * 24 * 60 * 60 * 1000;

    let readError = false;
    function storage() {
        try { return window.localStorage; }
        catch (_) { return null; }
    }
    function safeRemove(key) {
        try { const store = storage(); if (!store) return false; store.removeItem(key); return true; }
        catch (_) { return false; }
    }
    function read() {
        readError = false;
        let raw;
        try {
            const store = storage();
            if (!store) throw new Error("Armazenamento indisponível.");
            raw = store.getItem(KEY);
        } catch (_) { readError = true; return null; }
        if (!raw) return null;
        let record;
        try { record = JSON.parse(raw); }
        catch (_) { readError = !safeRemove(KEY); return null; }
        const now = Date.now();
        if (!record || record.version !== 5 || typeof record.id !== "string" ||
            !record.data || typeof record.data !== "object" || Array.isArray(record.data) ||
            !Number.isFinite(record.updatedAt) || !Number.isFinite(record.expiresAt) ||
            record.updatedAt > now + 300000 || record.expiresAt <= now || record.expiresAt <= record.updatedAt ||
            record.expiresAt > record.updatedAt + expiryMs) {
            readError = !safeRemove(KEY);
            return null;
        }
        return record;
    }
    function write(record) {
        try {
            const store = storage();
            if (!store) return false;
            store.setItem(KEY, JSON.stringify(record));
            return true;
        } catch (_) { return false; }
    }
    function removeLegacy() { return safeRemove(LEGACY); }
    function remove() {
        const current = safeRemove(KEY);
        const legacy = removeLegacy();
        return current && legacy;
    }
    window.LTYDraftStorage = Object.freeze({read, write, remove, removeLegacy, expiryMs, hasError: () => readError});
})();
