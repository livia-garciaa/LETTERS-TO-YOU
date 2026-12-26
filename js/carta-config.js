/* Configuração visual e opções da carta — sem dependências de DOM. */
(() => {
    const climateTips = {
        garden: "Flores combinam com um carinho inesperado.",
        ocean: "Que tal mandar um abraço do tamanho do mar?",
        sunset: "O entardecer combina com saudade boa.",
        fairy: "Um toque de magia para um convite especial.",
        forest: "Todo bosque guarda um segredo. Qual é o seu?",
        midnight: "Para as coisas que a gente só conta às estrelas.",
        cherry: "Pétalas de cerejeira para celebrar um recomeço.",
        winter: "Uma carta quentinha para um dia frio.",
        autumn: "As folhas mudam de cor e as lembranças ficam.",
        aurora: "Para quem deixa o seu céu mais colorido.",
        honey: "Um bilhete doce como um carinho de vó.",
        vintage: "Que tal começar com “Meu amor”?"
    };
    const modelThemes = {
        garden: {
            paper: "#FFF0F6",
            ink: "#67465a",
            accent: "#b96591",
            line: "#e5bfd0",
            stage: "linear-gradient(135deg,#f6dce9,#d7c2eb)",
            glow: "#f6c8df",
            envA: "#f4bfd4",
            envB: "#ad6e9e",
            flapA: "#ffe6ef",
            sealA: "#ffe6b9"
        },
        ocean: {
            paper: "#EAF7FC",
            ink: "#31546b",
            accent: "#4b8eaa",
            line: "#b5dce7",
            stage: "linear-gradient(135deg,#c8edf1,#829fc8)",
            glow: "#c4eff2",
            envA: "#a7e0e7",
            envB: "#4d7da9",
            flapA: "#e0faf7",
            sealA: "#effcff"
        },
        sunset: {
            paper: "#FFF1E4",
            ink: "#76503d",
            accent: "#b97848",
            line: "#e8c5a2",
            stage: "linear-gradient(135deg,#ffe7bd,#cf8e91)",
            glow: "#ffe3c2",
            envA: "#ffd7a5",
            envB: "#d58b80",
            flapA: "#fff1c9",
            sealA: "#fff0bb"
        },
        fairy: {
            paper: "#F4EEFF",
            ink: "#5d4a78",
            accent: "#9272bf",
            line: "#d4bee9",
            stage: "linear-gradient(135deg,#ead8f7,#a9a6d5)",
            glow: "#eadbfa",
            envA: "#e2c4f4",
            envB: "#8e78bd",
            flapA: "#f9eaff",
            sealA: "#ffe4f4"
        },
        forest: {
            paper: "#F0F6EC",
            ink: "#405b45",
            accent: "#638b65",
            line: "#c4d7ba",
            stage: "linear-gradient(135deg,#dce9ce,#9fbd9e)",
            glow: "#d9e9d1",
            envA: "#bdd9ae",
            envB: "#557b60",
            flapA: "#eaf3df",
            sealA: "#f4edc1"
        },
        midnight: {
            paper: "#EEF1FF",
            ink: "#354264",
            accent: "#596da4",
            line: "#c1c9e8",
            stage: "linear-gradient(135deg,#cbd5ed,#7886b8)",
            glow: "#c7d0ef",
            envA: "#899bc9",
            envB: "#39466f",
            flapA: "#e0e7ff",
            sealA: "#f8edc8"
        },
        cherry: {
            paper: "#FFF0F5",
            ink: "#704b5d",
            accent: "#bf7897",
            line: "#edc4d4",
            stage: "linear-gradient(135deg,#f8dce8,#d6a6c9)",
            glow: "#f9dbe8",
            envA: "#f3bfd4",
            envB: "#b679a0",
            flapA: "#ffe8ef",
            sealA: "#fff0d8"
        },
        autumn: {
            paper: "#FBF0E4",
            ink: "#705039",
            accent: "#b77b43",
            line: "#e8c79f",
            stage: "linear-gradient(135deg,#f0d2a9,#b87965)",
            glow: "#efd2aa",
            envA: "#e6b77e",
            envB: "#a9604a",
            flapA: "#fbe1b9",
            sealA: "#fff0b8"
        },
        winter: {
            paper: "#EFF8FD",
            ink: "#405a70",
            accent: "#6598b6",
            line: "#c1dce9",
            stage: "linear-gradient(135deg,#d8eef7,#8fb9d2)",
            glow: "#d5eff8",
            envA: "#b7ddec",
            envB: "#688fae",
            flapA: "#effaff",
            sealA: "#ffffff"
        },
        aurora: {
            paper: "#EDF8F5",
            ink: "#365d5c",
            accent: "#4f9691",
            line: "#bbdfd8",
            stage: "linear-gradient(135deg,#bfe8df,#8e8dc8)",
            glow: "#c9eee5",
            envA: "#8ed4c8",
            envB: "#706da7",
            flapA: "#e0f8ee",
            sealA: "#f1e6ff"
        },
        honey: {
            paper: "#FFF7E3",
            ink: "#6d5636",
            accent: "#b78b3f",
            line: "#ead9a8",
            stage: "linear-gradient(135deg,#f5e6b8,#d2a17a)",
            glow: "#f6e6b9",
            envA: "#eecb7b",
            envB: "#bc8457",
            flapA: "#fff3cf",
            sealA: "#fff6d8"
        },
        vintage: {
            paper: "#F9EFF1",
            ink: "#6e4d5c",
            accent: "#a96e86",
            line: "#e6c4cb",
            stage: "linear-gradient(135deg,#ecd4dc,#b891a9)",
            glow: "#efd9e0",
            envA: "#e8c2cc",
            envB: "#a77f97",
            flapA: "#fcebed",
            sealA: "#fff2dc"
        }
    };
    // ------------------------------------------------------------
    // Temas, papéis e identidade visual
    // ------------------------------------------------------------
    const themeMotifs = {
        garden: ["✿", "❀", "🍃", "♡"],
        ocean: ["🐚", "≈", "✧", "〰"],
        sunset: ["☼", "🌾", "✦", "☀"],
        fairy: ["✧", "🧚", "❀", "⋆"],
        forest: ["🍃", "🍄", "🌿", "❧"],
        midnight: ["☾", "✦", "★", "⋆"],
        cherry: ["🌸", "❀", "♡", "🌸"],
        autumn: ["🍂", "❧", "☼", "🍁"],
        winter: ["❄", "❅", "✧", "❄"],
        aurora: ["〰", "✦", "✧", "〰"],
        honey: ["🐝", "✿", "☼", "🍯"],
        vintage: ["୨୧", "❦", "✉", "♡"]
    };
    const themePatterns = {
        garden: "radial-gradient(circle at 14px 16px,#b9659125 2px,transparent 2.8px),radial-gradient(circle at 40px 42px,#638b6520 3px,transparent 4px)",
        ocean: "repeating-linear-gradient(164deg,transparent 0 19px,#4b8eaa20 20px 21px,transparent 22px 42px),radial-gradient(circle at 80% 18%,#b5dce744 0 3px,transparent 4px)",
        sunset: "repeating-conic-gradient(from 0deg at 50% 0%,#b9784818 0deg 5deg,transparent 5deg 28deg)",
        fairy: "radial-gradient(circle at 13px 13px,#9272bf30 1.4px,transparent 2px),radial-gradient(circle at 34px 30px,#d4bee940 2px,transparent 3px)",
        forest: "repeating-linear-gradient(132deg,transparent 0 23px,#638b651b 24px 25px,transparent 26px 48px),radial-gradient(ellipse at 80% 20%,#c4d7ba30 0 10%,transparent 30%)",
        midnight: "radial-gradient(circle at 14px 15px,#596da44a 1.4px,transparent 2px),radial-gradient(circle at 38px 35px,#596da42e 2px,transparent 3px)",
        cherry: "radial-gradient(ellipse at 13px 13px,#bf78972b 0 4px,transparent 5px),radial-gradient(ellipse at 34px 32px,#edc4d42e 0 5px,transparent 6px)",
        autumn: "repeating-linear-gradient(42deg,transparent 0 18px,#b77b4320 19px 21px,transparent 22px 42px),radial-gradient(circle at 80% 15%,#e8c79f36 0 4px,transparent 5px)",
        winter: "radial-gradient(circle at 15px 15px,#6598b62c 1.5px,transparent 2px),linear-gradient(60deg,transparent 48%,#b8dce822 49% 50%,transparent 51%)",
        aurora: "linear-gradient(125deg,transparent 25%,#4f969126 35%,transparent 48%),linear-gradient(58deg,transparent 50%,#8e8dc82c 60%,transparent 72%)",
        honey: "repeating-linear-gradient(30deg,transparent 0 15px,#b78b3f1b 16px 17px,transparent 18px 29px),repeating-linear-gradient(90deg,transparent 0 15px,#b78b3f12 16px 17px,transparent 18px 29px)",
        vintage: "radial-gradient(circle at 20px 20px,transparent 0 7px,#a96e861b 8px 9px,transparent 10px),radial-gradient(circle at 42px 42px,transparent 0 7px,#a96e861b 8px 9px,transparent 10px)"
    };
    const themeDefaultDecor = {
        garden: "flowers",
        ocean: "shells",
        sunset: "sun",
        fairy: "sparkles",
        forest: "leaves",
        midnight: "constellation",
        cherry: "cherry",
        autumn: "acorn",
        winter: "snow",
        aurora: "galaxy",
        honey: "bees",
        vintage: "lace"
    };
    const themeEnvelopeArt = {
        garden: "garden.png",
        ocean: "ocean.png",
        sunset: "sunset.png",
        fairy: "fairy.png",
        forest: "forest.png",
        midnight: "midnight.png",
        cherry: "cherry.png",
        autumn: "autumn.png",
        winter: "winter.png",
        aurora: "aurora.png",
        honey: "honey.png",
        vintage: "vintage.png"
    };
    function envelopeArtMarkup(themeKey) {
        const file = themeEnvelopeArt[themeKey] || themeEnvelopeArt.garden;
        const label = {
            garden: "Buquê de flores do Jardim secreto",
            ocean: "Concha e ondas do Mar de estrelas",
            sunset: "Paisagem de sol poente do Doce entardecer",
            fairy: "Asas mágicas do Baile das fadas",
            forest: "Floresta encantada com cogumelos",
            midnight: "Lua crescente e estrelas da Noite estrelada",
            cherry: "Galho florido da Chuva de cerejeiras",
            autumn: "Folhas e frutos do Outono dourado",
            winter: "Cristais de neve do Inverno de cristal",
            aurora: "Aurora boreal sobre montanhas",
            honey: "Mel, favo e flores de Baunilha e mel",
            vintage: "Rosa e renda do Romance vintage"
        }[themeKey] || "Ilustração do clima escolhido";
        return `<img class="theme-envelope-illustration" src="assets/envelopes/${file}" alt="${label}" draggable="false" decoding="async">`;
    }
    // ------------------------------------------------------------
    // Tipografia e opções de personalização
    // ------------------------------------------------------------
    const fontConfig = {
        fredoka: { family: "Fredoka", fallback: "Nunito, Quicksand, sans-serif", weight: 500, size: "17px" },
        nunito: { family: "Nunito", fallback: "Quicksand, Arial, sans-serif", weight: 500, size: "17px" },
        comfortaa: { family: "Comfortaa", fallback: "Quicksand, Arial, sans-serif", weight: 500, size: "16px" },
        oxanium: { family: "Oxanium", fallback: "Rajdhani, sans-serif", weight: 500, size: "16px" },
        rajdhani: { family: "Rajdhani", fallback: "Arial, sans-serif", weight: 500, size: "17px" },
        dancingScript: { family: "Dancing Script", fallback: "Parisienne, cursive", weight: 500, size: "21px" },
        greatVibes: { family: "Great Vibes", fallback: "Parisienne, cursive", weight: 400, size: "21px" },
        tangerine: { family: "Tangerine", fallback: "Sacramento, cursive", weight: 700, size: "25px" },
        unifrakturMaguntia: { family: "UnifrakturMaguntia", fallback: "Cormorant Garamond, Georgia, serif", weight: 400, size: "19px" },
        pirataOne: { family: "Pirata One", fallback: "Cormorant Garamond, Georgia, serif", weight: 400, size: "18px" },
        amaticSC: { family: "Amatic SC", fallback: "Quicksand, sans-serif", weight: 700, size: "22px" },
        architectsDaughter: { family: "Architects Daughter", fallback: "Quicksand, sans-serif", weight: 400, size: "18px" },
        kalam: { family: "Kalam", fallback: "Quicksand, sans-serif", weight: 400, size: "19px" }
    };
    const legacyFonts = {
        classic: "nunito",
        hand: "dancingScript",
        modern: "comfortaa",
        storybook: "fredoka",
        romantic: "greatVibes",
        elegant: "nunito",
        typewriter: "amaticSC",
        soft: "kalam",
        nexaLight: "nunito",
        nexaBold: "nunito",
        bauhaus: "oxanium",
        waltDisney: "greatVibes",
        sketchyTimes: "amaticSC",
        bichOGothic: "pirataOne",
        aeiou: "architectsDaughter",
        basicGardening: "tangerine",
        weddingHandmade: "dancingScript",
        nNublek: "fredoka",
        milkyBiscuit: "fredoka",
        baltime: "kalam",
        moduley: "greatVibes"
    };
    function normalizeFont(value) {
        return typeof value === "string" && Object.prototype.hasOwnProperty.call(fontConfig, value) ? value : (typeof value === "string" && Object.prototype.hasOwnProperty.call(legacyFonts, value) ? legacyFonts[value] : "dancingScript");
    }
    const decorItems = [
        ["flowers", "Flores silvestres", "✿"],
        ["tulips", "Tulipas", "🌷"],
        ["roses", "Rosas", "🌹"],
        ["daisies", "Margaridas", "🌼"],
        ["cherry", "Flores de cerejeira", "🌸"],
        ["sunflowers", "Girassóis", "🌻"],
        ["lavender", "Lavanda", "🪻"],
        ["bouquet", "Buquê", "💐"],
        ["leaves", "Folhas delicadas", "🍃"],
        ["ivy", "Hera", "🌿"],
        ["fern", "Samambaias", "🌱"],
        ["clover", "Trevos", "☘️"],
        ["mushroom", "Cogumelos", "🍄"],
        ["acorn", "Nozes e sementes", "🌰"],
        ["butterflies", "Borboletas", "🦋"],
        ["moths", "Mariposas", "🦋"],
        ["hearts", "Corações", "💗"],
        ["loveletters", "Cartas de amor", "💌"],
        ["bows", "Laços de cetim", "🎀"],
        ["ribbons", "Fitas", "୨୧"],
        ["pearls", "Pérolas", "🤍"],
        ["lace", "Renda", "〰️"],
        ["doilies", "Toalhinhas", "❀"],
        ["buttons", "Botões vintage", "🔘"],
        ["stars", "Estrelas", "★"],
        ["sparkles", "Brilhinhos", "✨"],
        ["moon", "Luas crescentes", "🌙"],
        ["sun", "Sóis dourados", "☀️"],
        ["planets", "Planetas", "🪐"],
        ["comets", "Cometas", "☄️"],
        ["galaxy", "Galáxias", "🌌"],
        ["constellation", "Constelações", "✧"],
        ["clouds", "Nuvens fofas", "☁️"],
        ["rainbow", "Arco-íris", "🌈"],
        ["raindrops", "Gotinhas", "💧"],
        ["snow", "Flocos de neve", "❄️"],
        ["wind", "Brisa", "〰"],
        ["fireflies", "Vaga-lumes", "🟡"],
        ["crystals", "Cristais", "🔮"],
        ["amethyst", "Ametistas", "💜"],
        ["stamps", "Selos postais", "📮"],
        ["postmark", "Carimbo postal", "✉️"],
        ["envelopes", "Mini envelopes", "✉"],
        ["paperplanes", "Aviõezinhos", "🛩️"],
        ["waxseal", "Lacre de cera", "🕯️"],
        ["quill", "Pena de escrever", "🪶"],
        ["ink", "Tinteiro", "🖋️"],
        ["books", "Livrinhos", "📚"],
        ["strawberries", "Morangos", "🍓"],
        ["peaches", "Pêssegos", "🍑"],
        ["cherries", "Cerejas", "🍒"],
        ["lemons", "Limões", "🍋"],
        ["cupcakes", "Cupcakes", "🧁"],
        ["cookies", "Biscoitinhos", "🍪"],
        ["tea", "Chá da tarde", "🫖"],
        ["coffee", "Café", "☕"],
        ["cats", "Gatinhos", "🐈"],
        ["bunnies", "Coelhinhos", "🐇"],
        ["birds", "Passarinhos", "🐦"],
        ["bees", "Abelhinhas", "🐝"],
        ["snails", "Caracóis", "🐌"],
        ["ladybugs", "Joaninhas", "🐞"],
        ["shells", "Conchinhas", "🐚"],
        ["butterflytrail", "Trilha de asas", "⋆｡°✩"]
    ];
    window.LTYLetterConfig = Object.freeze({ climateTips, modelThemes, themeMotifs, themePatterns, themeDefaultDecor, envelopeArtMarkup, fontConfig, normalizeFont, decorItems });
})();
