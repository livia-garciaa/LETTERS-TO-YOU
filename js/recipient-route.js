/* Detecta links mágicos antes da primeira pintura para não mostrar a entrada do Universo. */
(() => {
    try {
        const params = new URLSearchParams(window.location.hash.slice(1));
        if (params.has("letter")) {
            document.documentElement.classList.add("shared-letter-route-pending");
        }
    }
    catch (error) {
        // Se a URL não puder ser interpretada, a entrada normal continua disponível.
    }
})();
