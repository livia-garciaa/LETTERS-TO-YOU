/* Trilha e efeitos originais do Letters to You — gerados localmente com Web Audio API. */
(() => {
    const soundButton = document.getElementById('soundBtn');
    const musicButton = document.getElementById('musicBtn');
    let soundsOn = true;
    let musicOn = true;
    let context = null;
    let sfxBus = null;
    let musicBus = null;
    let sfxCompressor = null;
    let musicTimer = null;
    let musicIndex = 0;
    let musicDucked = false;
    let lastTypingSound = 0;
    let disposed = false;
    const lumiChewNodes = new Set();
    const chewAudio = new Audio('assets/audio/lumi/lumi-mastigacao-oficial.mp3');
    chewAudio.preload = 'none';
    chewAudio.volume = 0.92;
    const chewAudioDurationMs = 5040;
    let chewCueFrame = 0;
    let activeChewMount = null;
    let chewGeneration = 0;
    function ensureAudio() {
        if (disposed)
            return false;
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass)
            return false;
        if (!context) {
            try {
                context = new AudioContextClass();
                sfxBus = context.createGain();
                musicBus = context.createGain();
                sfxBus.gain.value = soundsOn ? 0.92 : 0;
                musicBus.gain.value = musicOn ? 0.42 : 0;
                // Efeitos sonoros ficam mais audíveis sem distorcer quando se sobrepõem.
                sfxCompressor = context.createDynamicsCompressor();
                sfxCompressor.threshold.value = -13;
                sfxCompressor.knee.value = 12;
                sfxCompressor.ratio.value = 3.2;
                sfxCompressor.attack.value = 0.004;
                sfxCompressor.release.value = 0.14;
                sfxBus.connect(sfxCompressor);
                sfxCompressor.connect(context.destination);
                musicBus.connect(context.destination);
            }
            catch (error) {
                console.warn('Áudio não disponível neste navegador.', error);
                return false;
            }
        }
        if (context.state === 'suspended')
            context.resume().catch(() => { });
        return true;
    }
    function setBus(bus, enabled, time = 0.16) {
        if (!context || !bus)
            return;
        const now = context.currentTime;
        bus.gain.cancelScheduledValues(now);
        const targetGain = bus === musicBus ? (musicDucked ? 0.13 : 0.42) : 0.92;
        bus.gain.setTargetAtTime(enabled ? targetGain : 0, now, time);
    }
    function bell(frequency, duration = 0.42, volume = 0.05, bus = sfxBus, delay = 0, wave = 'sine') {
        if (!ensureAudio() || !bus)
            return;
        const now = context.currentTime + delay;
        const oscillator = context.createOscillator();
        const envelope = context.createGain();
        oscillator.type = wave;
        oscillator.frequency.setValueAtTime(frequency, now);
        envelope.gain.setValueAtTime(0.0001, now);
        envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), now + 0.025);
        envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        oscillator.connect(envelope);
        envelope.connect(bus);
        oscillator.start(now);
        oscillator.stop(now + duration + 0.035);
        // Harmônico suave dá às notas o brilho de um pequeno sino de vidro.
        const overtone = context.createOscillator();
        const overtoneGain = context.createGain();
        overtone.type = 'sine';
        overtone.frequency.setValueAtTime(frequency * 2.01, now);
        overtoneGain.gain.setValueAtTime(0.0001, now);
        overtoneGain.gain.exponentialRampToValueAtTime(Math.max(0.0001, volume * 0.13), now + 0.02);
        overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.62);
        overtone.connect(overtoneGain);
        overtoneGain.connect(bus);
        overtone.start(now);
        overtone.stop(now + duration * 0.68);
    }
    function softSweep() {
        if (!ensureAudio() || !sfxBus)
            return;
        const now = context.currentTime;
        const osc = context.createOscillator();
        const gain = context.createGain();
        const filter = context.createBiquadFilter();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(310, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.42);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1200, now);
        filter.frequency.exponentialRampToValueAtTime(2800, now + 0.36);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.035, now + 0.07);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(sfxBus);
        osc.start(now);
        osc.stop(now + 0.55);
    }
    function trackLumiSource(source, collection, cleanup = []) {
        collection.add(source);
        source.addEventListener('ended', () => {
            collection.delete(source);
            try {
                source.disconnect();
            }
            catch (_) { }
            cleanup.forEach(node => {
                try {
                    node.disconnect();
                }
                catch (_) { }
            });
        }, { once: true });
        return source;
    }
    function stopTrackedNodes(collection) {
        if (!context) {
            collection.clear();
            return;
        }
        const now = context.currentTime;
        [...collection].forEach(source => {
            try {
                source.stop(now + 0.012);
            }
            catch (_) { }
            try {
                source.disconnect();
            }
            catch (_) { }
        });
        collection.clear();
    }
    function makeNoiseBuffer(duration) {
        const length = Math.max(1, Math.floor(context.sampleRate * duration));
        const buffer = context.createBuffer(1, length, context.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < length; i += 1) {
            const fadeIn = Math.min(1, i / Math.max(1, length * 0.12));
            const fadeOut = Math.pow(Math.max(0, 1 - i / length), 1.8);
            data[i] = (Math.random() * 2 - 1) * fadeIn * fadeOut;
        }
        return buffer;
    }
    function addChewPulse(start, index, foodProfile) {
        if (!context || !sfxBus)
            return;
        const duration = 0.17 + (index % 3) * 0.018;
        const tone = trackLumiSource(context.createOscillator(), lumiChewNodes);
        const toneGain = context.createGain();
        const toneFilter = context.createBiquadFilter();
        tone.type = 'triangle';
        const startPitch = foodProfile.pitch + [18, -8, 24, -2, 14][index % 5];
        tone.frequency.setValueAtTime(startPitch, start);
        tone.frequency.exponentialRampToValueAtTime(startPitch * (0.69 + (index % 2) * 0.035), start + duration);
        toneFilter.type = 'lowpass';
        toneFilter.frequency.setValueAtTime(foodProfile.cutoff, start);
        toneFilter.Q.value = 0.55;
        toneGain.gain.setValueAtTime(0.0001, start);
        toneGain.gain.linearRampToValueAtTime(foodProfile.toneVolume, start + 0.025);
        toneGain.gain.setValueAtTime(foodProfile.toneVolume * 0.62, start + duration * 0.55);
        toneGain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        tone.connect(toneFilter);
        toneFilter.connect(toneGain);
        toneGain.connect(sfxBus);
        tone.start(start);
        tone.stop(start + duration + 0.012);
        // Ruído macio e abafado, como uma mordidinha de marshmallow — sem estalos secos.
        const squishLength = 0.13 + (index % 2) * 0.016;
        const squish = trackLumiSource(context.createBufferSource(), lumiChewNodes);
        const squishFilter = context.createBiquadFilter();
        const squishGain = context.createGain();
        squish.buffer = makeNoiseBuffer(squishLength);
        squishFilter.type = 'lowpass';
        squishFilter.frequency.setValueAtTime(foodProfile.noiseCutoff + (index % 3) * 110, start);
        squishFilter.Q.value = 0.42;
        squishGain.gain.setValueAtTime(0.0001, start);
        squishGain.gain.linearRampToValueAtTime(foodProfile.noiseVolume, start + 0.034);
        squishGain.gain.exponentialRampToValueAtTime(0.0001, start + squishLength);
        squish.connect(squishFilter);
        squishFilter.connect(squishGain);
        squishGain.connect(sfxBus);
        squish.start(start);
        squish.stop(start + squishLength + 0.01);
        [tone, squish].forEach(source => source.addEventListener('ended', () => {
            [toneFilter, toneGain, squishFilter, squishGain].forEach(node => {
                try {
                    node.disconnect();
                }
                catch (_) { }
            });
        }, { once: true }));
    }
    function setChewMountLevel(mount, level, active = true) {
        if (!mount)
            return;
        mount._lumiSetChewSignal?.(active);
        mount._lumiSetChewLevel?.(level);
    }
    function stopChewAudio() {
        chewGeneration += 1;
        if (chewCueFrame)
            cancelAnimationFrame(chewCueFrame);
        chewCueFrame = 0;
        try {
            chewAudio.pause();
            chewAudio.currentTime = 0;
        }
        catch (_) { }
        if (activeChewMount)
            setChewMountLevel(activeChewMount, 0, false);
        activeChewMount = null;
    }
    function animateChewEnvelope(token) {
        if (token !== chewGeneration)
            return;
        const filename = 'lumi-mastigacao-oficial.mp3';
        const cueData = window.LumiMouthCueData;
        const values = cueData?.files?.[filename];
        if (!activeChewMount || chewAudio.paused || chewAudio.ended) {
            if (activeChewMount)
                setChewMountLevel(activeChewMount, 0, false);
            activeChewMount = null;
            chewCueFrame = 0;
            return;
        }
        if (values?.length) {
            const position = Math.max(0, chewAudio.currentTime) / (cueData.interval || .03);
            const index = Math.min(values.length - 1, Math.floor(position));
            const next = Math.min(values.length - 1, index + 1);
            const fraction = Math.max(0, Math.min(1, position - index));
            const level = ((values[index] * (1 - fraction)) + (values[next] * fraction)) / 100;
            setChewMountLevel(activeChewMount, level, true);
        }
        chewCueFrame = requestAnimationFrame(() => animateChewEnvelope(token));
    }
    function chewLumi(food) {
        stopTrackedNodes(lumiChewNodes);
        stopChewAudio();
        if (!soundsOn)
            return 1650;
        const token = chewGeneration;
        const mount = document.querySelector('#lumiHome [data-lumi-3d]');
        activeChewMount = mount;
        if (mount)
            setChewMountLevel(mount, 0, true);
        try {
            chewAudio.currentTime = 0;
        }
        catch (_) { }
        const playback = chewAudio.play();
        if (playback && typeof playback.then === 'function') {
            playback.then(() => {
                if (token === chewGeneration && activeChewMount && !chewCueFrame) {
                    chewCueFrame = requestAnimationFrame(() => animateChewEnvelope(token));
                }
            }).catch(error => {
                console.warn('Não foi possível reproduzir a mastigação da Lumi.', error);
                if (token === chewGeneration && activeChewMount)
                    setChewMountLevel(activeChewMount, 0, false);
                if (token === chewGeneration)
                    activeChewMount = null;
            });
        }
        return chewAudioDurationMs;
    }
    const effects = {
        click() {
            bell(740, 0.12, 0.022);
        },
        select() {
            bell(659.25, 0.18, 0.032);
            bell(880, 0.2, 0.026, sfxBus, 0.075);
        },
        heart() {
            bell(523.25, 0.28, 0.047);
            bell(659.25, 0.34, 0.044, sfxBus, 0.11);
            bell(783.99, 0.45, 0.035, sfxBus, 0.23);
        },
        spin() {
            softSweep();
            bell(1046.5, 0.25, 0.022, sfxBus, 0.24);
        },
        magic() {
            bell(783.99, 0.36, 0.04);
            bell(987.77, 0.36, 0.034, sfxBus, 0.12);
            bell(1174.66, 0.52, 0.03, sfxBus, 0.24);
        },
        food() {
            bell(659.25, 0.2, 0.035);
            bell(880, 0.25, 0.042, sfxBus, 0.11);
            bell(1046.5, 0.32, 0.032, sfxBus, 0.23);
        },
        feed() {
            bell(523.25, 0.2, 0.04);
            bell(659.25, 0.24, 0.04, sfxBus, 0.12);
            bell(783.99, 0.34, 0.032, sfxBus, 0.24);
        },
        envelope() {
            bell(523.25, 0.28, 0.042);
            bell(659.25, 0.32, 0.04, sfxBus, 0.12);
            bell(783.99, 0.36, 0.038, sfxBus, 0.24);
            bell(1046.5, 0.62, 0.03, sfxBus, 0.38);
        },
        close() {
            bell(587.33, 0.18, 0.03);
            bell(493.88, 0.26, 0.024, sfxBus, 0.08);
        },
        help() {
            bell(880, 0.25, 0.035);
            bell(1174.66, 0.45, 0.025, sfxBus, 0.12);
        },
        success() {
            bell(659.25, 0.28, 0.04);
            bell(783.99, 0.34, 0.04, sfxBus, 0.12);
            bell(1046.5, 0.55, 0.035, sfxBus, 0.24);
        },
        type() {
            bell(1046.5, 0.075, 0.009);
        },
        toggle() {
            bell(880, 0.18, 0.026);
        }
    };
    function play(name = 'click') {
        if (!soundsOn || !ensureAudio())
            return;
        const effect = effects[name] || effects.click;
        effect();
    }
    const melody = [
        523.25,
        659.25,
        783.99,
        659.25,
        587.33,
        783.99,
        880.00,
        783.99,
        523.25,
        659.25,
        880.00,
        1046.50,
        987.77,
        880.00,
        783.99,
        659.25,
        587.33,
        698.46,
        880.00,
        698.46,
        523.25,
        659.25,
        783.99,
        880.00,
        1046.50,
        987.77,
        880.00,
        783.99,
        659.25,
        587.33,
        523.25,
        659.25
    ];
    const chords = [
        [261.63, 329.63, 392.00],
        [220.00, 261.63, 329.63],
        [196.00, 246.94, 293.66],
        [174.61, 220.00, 261.63]
    ];
    function musicTick() {
        if (!musicOn || !ensureAudio())
            return;
        const i = musicIndex % melody.length;
        const note = melody[i];
        bell(note, 0.68, 0.043, musicBus, 0, 'sine');
        if (i % 8 === 0) {
            const chord = chords[Math.floor(musicIndex / 8) % chords.length];
            chord.forEach((freq, index) => bell(freq, 2.65, 0.013, musicBus, index * 0.045, 'sine'));
        }
        if (i % 16 === 12)
            bell(note * 2, 0.95, 0.014, musicBus, 0.12, 'sine');
        musicIndex += 1;
    }
    function startMusic() {
        if (!musicOn || musicTimer || !ensureAudio())
            return;
        musicTick();
        musicTimer = window.setInterval(musicTick, 690);
        setBus(musicBus, true, 0.9);
    }
    function stopMusic() {
        if (musicTimer)
            window.clearInterval(musicTimer);
        musicTimer = null;
        setBus(musicBus, false, 0.18);
    }
    function syncButtons() {
        if (soundButton) {
            soundButton.setAttribute('aria-pressed', String(soundsOn));
            soundButton.setAttribute('aria-label', soundsOn ? 'Desligar sons de interação' : 'Ligar sons de interação');
            soundButton.classList.toggle('is-off', !soundsOn);
            const label = soundButton.querySelector('span');
            if (label)
                label.textContent = 'Sons';
        }
        if (musicButton) {
            musicButton.setAttribute('aria-pressed', String(musicOn));
            musicButton.setAttribute('aria-label', musicOn ? 'Desligar música de fundo' : 'Ligar música de fundo');
            musicButton.classList.toggle('is-off', !musicOn);
            const label = musicButton.querySelector('span');
            if (label)
                label.textContent = 'Música';
        }
    }
    function primeAudio(event) {
        if (!ensureAudio())
            return;
        // O primeiro toque no próprio botão Música não deve tocar a trilha
        // antes de respeitar a intenção de desligá-la.
        const clickedMusicControl = event?.target?.closest?.('#musicBtn') === musicButton;
        if (musicOn && !clickedMusicControl)
            startMusic();
    }
    soundButton?.addEventListener('click', () => {
        soundsOn = !soundsOn;
        if (soundsOn) {
            ensureAudio();
            setBus(sfxBus, true);
            play('toggle');
        }
        else {
            stopTrackedNodes(lumiChewNodes);
            stopChewAudio();
            setBus(sfxBus, false);
        }
        syncButtons();
        document.dispatchEvent(new CustomEvent('lty:soundschange', { detail: { enabled: soundsOn } }));
    });
    musicButton?.addEventListener('click', () => {
        musicOn = !musicOn;
        syncButtons();
        if (musicOn)
            startMusic();
        else
            stopMusic();
        if (soundsOn)
            play('toggle');
    });
    document.addEventListener('pointerdown', primeAudio, { once: true, capture: true, passive: true });
    document.addEventListener('keydown', primeAudio, { once: true, capture: true });
    document.addEventListener('click', (event) => {
        const button = event.target.closest('button');
        if (!button || button === soundButton || button === musicButton)
            return;
        if (button.closest('#lumiHelpDialog') && button.id !== 'lumiHelpDone' && button.id !== 'lumiHelpClose') {
            if (button.matches('[data-help-step]'))
                play('select');
            return;
        }
        if (button.matches('[data-open-help]'))
            return play('help');
        if (button.classList.contains('food-chip'))
            return;
        if (button.matches('.model-card,.atelier-tab,[data-next],[data-prev]'))
            return play('select');
        if (button.id === 'petLumi')
            return play('heart');
        if (button.id === 'spinLumi')
            return play('spin');
        if (button.id === 'rainLetters' || button.id === 'rainTulips')
            return play('magic');
        if (button.id === 'openLetter')
            return play('envelope');
        if (button.id === 'closeLetter')
            return play('close');
        if (button.id === 'makeLink' || button.id === 'makePdf' || button.id === 'makeText')
            return play('success');
        if (button.id === 'lumiHelperButton')
            return play('help');
        if (button.classList.contains('swatch') || button.classList.contains('decor-chip'))
            return play('select');
        if (button.closest('.lumi-help-dialog'))
            return;
        play('click');
    });
    document.addEventListener('input', (event) => {
        const target = event.target;
        if (!soundsOn || !target.matches('input:not([type="checkbox"]):not([type="color"]),textarea'))
            return;
        const now = performance.now();
        if (now - lastTypingSound < 135)
            return;
        lastTypingSound = now;
        play('type');
    });
    document.addEventListener('change', (event) => {
        if (event.target.matches('select,input[type="checkbox"],input[type="color"]'))
            play('select');
    });
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            stopChewAudio();
            if (musicTimer)
                window.clearInterval(musicTimer);
            musicTimer = null;
        }
        else if (musicOn && context)
            startMusic();
    });
    syncButtons();
    window.LTYAudio = {
        play,
        chewLumi,
        stopChew: stopChewAudio,
        setSounds(enabled) {
            soundsOn = Boolean(enabled);
            syncButtons();
            setBus(sfxBus, soundsOn);
            if (!soundsOn) {
                stopTrackedNodes(lumiChewNodes);
                stopChewAudio();
            }
        },
        setMusic(enabled) {
            musicOn = Boolean(enabled);
            syncButtons();
            if (musicOn)
                startMusic();
            else
                stopMusic();
        },
        duckMusic(active) {
            musicDucked = Boolean(active);
            if (musicOn)
                setBus(musicBus, true, 0.22);
        },
        getState() {
            return { soundsOn, musicOn, contextAvailable: Boolean(context) };
        }
    };
})();
