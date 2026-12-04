/**
 * Litha Espresso Loader — Composant JavaScript autonome (Vanilla JS + Web Component)
 * Zéro dépendance externe · Accessible (ARIA + prefers-reduced-motion) · Personnalisable
 */

export const DRINK_PRESETS = {
    espresso: {
        label: 'Espresso',
        liquidColor: '#2B150B',
        cremaColor: '#D89A52',
        cremaRatio: 0.16,
        maxFillRatio: 0.58,
    },
    lungo: {
        label: 'Café Long',
        liquidColor: '#3E2112',
        cremaColor: '#E2AF6E',
        cremaRatio: 0.12,
        maxFillRatio: 0.84,
    },
    cappuccino: {
        label: 'Cappuccino',
        liquidColor: '#5C3720',
        cremaColor: '#F6EFE6',
        cremaRatio: 0.32,
        maxFillRatio: 0.9,
    },
};

export const DEFAULT_MESSAGES = [
    'La machine chauffe…',
    'On moud le café…',
    'Le café coule…',
    'Encore quelques secondes…',
    'C’est presque prêt…',
];

export function clampProgress(value) {
    const n = Number(value);
    if (Number.isNaN(n)) return 0;
    return Math.max(0, Math.min(100, Math.round(n)));
}

export function resolveOptions(opts = {}) {
    const drinkKey = DRINK_PRESETS[opts.drink] ? opts.drink : 'espresso';
    return {
        drink: drinkKey,
        accentColor: opts.accentColor || '#2E6F40', // Vert éco-responsable Litha Espresso
        machineColor: opts.machineColor || '#1E1916', // Noir torréfaction
        brandTitle: opts.brandTitle || 'Litha Espresso',
        readyMessage: opts.readyMessage || 'C’est prêt, bonne dégustation !',
        closeButtonLabel: opts.closeButtonLabel || 'Continuer',
        messages: Array.isArray(opts.messages) && opts.messages.length > 0 ? opts.messages : DEFAULT_MESSAGES,
        sound: Boolean(opts.sound),
        autoCloseMs: typeof opts.autoCloseMs === 'number' ? opts.autoCloseMs : 1400,
        dismissible: opts.dismissible !== false,
        onReady: typeof opts.onReady === 'function' ? opts.onReady : null,
        onClose: typeof opts.onClose === 'function' ? opts.onClose : null,
    };
}

// Synthèse audio légère via Web Audio API (aucun fichier audio externe, désactivée par défaut)
function createBrewAudio() {
    let ctx = null;
    let noiseSource = null;
    let gainNode = null;

    return {
        start() {
            if (typeof window === 'undefined') return;
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            try {
                ctx = ctx || new AudioCtx();
                if (ctx.state === 'suspended') ctx.resume();
                const bufferSize = ctx.sampleRate * 2;
                const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
                const data = buffer.getChannelData(0);
                for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

                noiseSource = ctx.createBufferSource();
                noiseSource.buffer = buffer;
                noiseSource.loop = true;

                const filter = ctx.createBiquadFilter();
                filter.type = 'bandpass';
                filter.frequency.value = 650;

                gainNode = ctx.createGain();
                gainNode.gain.value = 0.025;

                noiseSource.connect(filter);
                filter.connect(gainNode);
                gainNode.connect(ctx.destination);
                noiseSource.start();
            } catch {
                // Ignorer si bloqué par l'autoplay navigateur
            }
        },
        chimeAndStop() {
            this.stop();
            if (!ctx) return;
            try {
                const osc = ctx.createOscillator();
                const g = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(880, ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.18);
                g.gain.setValueAtTime(0.06, ctx.currentTime);
                g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
                osc.connect(g);
                g.connect(ctx.destination);
                osc.start();
                osc.stop(ctx.currentTime + 0.36);
            } catch {
                // Silencieux
            }
        },
        stop() {
            if (noiseSource) {
                try {
                    noiseSource.stop();
                    noiseSource.disconnect();
                } catch {
                    // Déjà arrêté
                }
                noiseSource = null;
            }
        },
    };
}

const TEMPLATE_CSS = `
:host {
    all: initial;
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}
.litha-backdrop {
    position: fixed;
    inset: 0;
    z-index: 99999;
    background: rgba(18, 14, 12, 0.72);
    backdrop-filter: blur(5px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.28s ease;
}
.litha-backdrop.is-open {
    opacity: 1;
    pointer-events: auto;
}
.litha-modal {
    background: #FAF7F2;
    color: #1E1916;
    width: 100%;
    max-width: 380px;
    border-radius: 20px;
    padding: 22px 20px 20px;
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(46, 111, 64, 0.18);
    text-align: center;
    transform: translateY(10px) scale(0.98);
    transition: transform 0.28s ease;
}
.litha-backdrop.is-open .litha-modal {
    transform: translateY(0) scale(1);
}
.litha-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 8px;
}
.litha-brand {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-weight: 800;
    font-size: 13px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #1E1916;
}
.litha-dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: var(--litha-accent, #2E6F40);
}
.litha-drink-pill {
    font-size: 11px;
    font-weight: 600;
    padding: 3px 9px;
    border-radius: 999px;
    background: rgba(46, 111, 64, 0.12);
    color: var(--litha-accent, #2E6F40);
}
.litha-stage {
    width: 220px;
    height: 230px;
    margin: 4px auto 8px;
    display: block;
}
.litha-stream {
    stroke-dasharray: 8 6;
    animation: litha-pour 0.35s linear infinite;
    opacity: 0;
    transition: opacity 0.2s ease;
}
.is-pouring .litha-stream {
    opacity: 1;
}
.litha-steam {
    opacity: 0;
    transform-origin: center;
}
.is-ready .litha-steam {
    animation: litha-steam 1.8s ease-in-out infinite;
}
.is-ready .litha-steam-2 {
    animation-delay: 0.55s;
}
.litha-liquid, .litha-crema {
    transition: y 0.25s ease-out, height 0.25s ease-out;
}
.litha-status {
    font-size: 14px;
    font-weight: 600;
    min-height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 4px 0 8px;
    color: #3A2E28;
}
.litha-progress-wrap {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 12px;
}
.litha-bar {
    flex: 1;
    height: 8px;
    border-radius: 999px;
    background: #E7DFD3;
    overflow: hidden;
}
.litha-bar-fill {
    height: 100%;
    width: 0%;
    border-radius: 999px;
    background: var(--litha-accent, #2E6F40);
    transition: width 0.25s ease-out;
}
.litha-pct {
    font-variant-numeric: tabular-nums;
    font-size: 12px;
    font-weight: 700;
    min-width: 36px;
    text-align: right;
    color: #5C4B42;
}
.litha-btn {
    appearance: none;
    border: none;
    border-radius: 10px;
    padding: 10px 18px;
    width: 100%;
    font-weight: 700;
    font-size: 14px;
    cursor: pointer;
    background: var(--litha-accent, #2E6F40);
    color: #FFFFFF;
    display: none;
    transition: filter 0.15s ease;
}
.litha-btn:hover {
    filter: brightness(1.08);
}
.litha-btn:focus-visible {
    outline: 3px solid #1E1916;
    outline-offset: 2px;
}
.is-ready .litha-btn {
    display: inline-block;
}
@keyframes litha-pour {
    from { stroke-dashoffset: 14; }
    to { stroke-dashoffset: 0; }
}
@keyframes litha-steam {
    0% { opacity: 0; transform: translateY(4px); }
    45% { opacity: 0.65; }
    100% { opacity: 0; transform: translateY(-14px); }
}
@media (prefers-reduced-motion: reduce) {
    .litha-backdrop, .litha-modal, .litha-liquid, .litha-crema, .litha-bar-fill {
        transition: none !important;
    }
    .litha-stream {
        stroke-dasharray: none;
        animation: none !important;
    }
    .is-ready .litha-steam {
        animation: none !important;
        opacity: 0.5;
    }
}
`;

export function createCoffeeLoader(initialOptions = {}) {
    let options = resolveOptions(initialOptions);
    let progress = 0;
    let isOpen = false;
    let isReady = false;
    let indeterminateTimer = null;
    let messageTimer = null;
    let autoCloseTimer = null;
    let messageIndex = 0;

    const audio = createBrewAudio();

    // Montage DOM isolé via Shadow DOM
    let host = null;
    let els = null;

    function ensureMounted() {
        if (host || typeof document === 'undefined') return;
        host = document.createElement('div');
        host.setAttribute('data-litha-coffee-loader', '');
        const shadow = host.attachShadow({ mode: 'open' });

        shadow.innerHTML = `
            <style>${TEMPLATE_CSS}</style>
            <div class="litha-backdrop" role="dialog" aria-modal="true" aria-labelledby="litha-title">
                <div class="litha-modal">
                    <div class="litha-header">
                        <span class="litha-brand" id="litha-title">
                            <span class="litha-dot"></span>
                            <span class="litha-brand-text"></span>
                        </span>
                        <span class="litha-drink-pill"></span>
                    </div>

                    <svg class="litha-stage" viewBox="0 0 220 230" aria-hidden="true">
                        <defs>
                            <clipPath id="litha-glass-clip">
                                <path d="M80 128 L86 196 Q87 204 95 204 L125 204 Q133 204 134 196 L140 128 Z" />
                            </clipPath>
                        </defs>

                        <!-- Corps de la machine Litha Espresso -->
                        <rect class="litha-machine-body" x="34" y="18" width="152" height="196" rx="18" fill="#1E1916" />
                        <rect x="44" y="28" width="132" height="34" rx="10" fill="#2B2420" />
                        <!-- Grains décoratifs dans le réservoir supérieur -->
                        <ellipse cx="76" cy="14" rx="7" ry="4.5" fill="#4A2B18" />
                        <ellipse cx="94" cy="12" rx="8" ry="5" fill="#3B2110" />
                        <ellipse cx="113" cy="13" rx="7.5" ry="4.5" fill="#56321C" />
                        <ellipse cx="132" cy="14" rx="7" ry="4.5" fill="#3B2110" />

                        <!-- Voyant lumineux & bandeau cuivré/vert -->
                        <rect class="litha-accent-strip" x="44" y="66" width="132" height="5" rx="2.5" fill="#2E6F40" />
                        <circle class="litha-led" cx="110" cy="45" r="6" fill="#2E6F40" />

                        <!-- Niche d'extraction -->
                        <rect x="52" y="78" width="116" height="128" rx="10" fill="#120E0C" />

                        <!-- Groupe café & buses -->
                        <rect x="82" y="78" width="56" height="18" rx="4" fill="#3A322D" />
                        <rect x="96" y="96" width="8" height="10" rx="2" fill="#8C7A6B" />
                        <rect x="116" y="96" width="8" height="10" rx="2" fill="#8C7A6B" />

                        <!-- Filets de café animés -->
                        <line class="litha-stream" x1="100" y1="106" x2="100" y2="200" stroke="#4A2816" stroke-width="3.5" stroke-linecap="round" />
                        <line class="litha-stream" x1="120" y1="106" x2="120" y2="200" stroke="#4A2816" stroke-width="3.5" stroke-linecap="round" />

                        <!-- Liquide + Crema découpés dans le verre -->
                        <g clip-path="url(#litha-glass-clip)">
                            <rect class="litha-liquid" x="76" y="204" width="68" height="0" fill="#2B150B" />
                            <rect class="litha-crema" x="76" y="204" width="68" height="0" fill="#D89A52" />
                        </g>

                        <!-- Vapeur quand le café est prêt -->
                        <path class="litha-steam" d="M100 124 Q95 115 101 108 T100 94" fill="none" stroke="#EDE4D8" stroke-width="2.5" stroke-linecap="round" />
                        <path class="litha-steam litha-steam-2" d="M120 124 Q125 115 119 108 T120 94" fill="none" stroke="#EDE4D8" stroke-width="2.5" stroke-linecap="round" />

                        <!-- Contour du verre transparent + anse -->
                        <path d="M80 128 L86 196 Q87 204 95 204 L125 204 Q133 204 134 196 L140 128 Z" fill="rgba(255,255,255,0.08)" stroke="#E5DDD3" stroke-width="2.5" />
                        <path d="M139 142 Q154 142 154 160 Q154 178 136 178" fill="none" stroke="#E5DDD3" stroke-width="2.5" stroke-linecap="round" />

                        <!-- Grille repose-tasse -->
                        <rect x="58" y="205" width="104" height="5" rx="2.5" fill="#6E6259" />
                    </svg>

                    <div class="litha-status" aria-live="polite"></div>

                    <div class="litha-progress-wrap">
                        <div class="litha-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
                            <div class="litha-bar-fill"></div>
                        </div>
                        <span class="litha-pct">0%</span>
                    </div>

                    <button type="button" class="litha-btn"></button>
                </div>
            </div>
        `;

        document.body.appendChild(host);

        els = {
            backdrop: shadow.querySelector('.litha-backdrop'),
            modal: shadow.querySelector('.litha-modal'),
            brandText: shadow.querySelector('.litha-brand-text'),
            drinkPill: shadow.querySelector('.litha-drink-pill'),
            machineBody: shadow.querySelector('.litha-machine-body'),
            accentStrip: shadow.querySelector('.litha-accent-strip'),
            led: shadow.querySelector('.litha-led'),
            liquid: shadow.querySelector('.litha-liquid'),
            crema: shadow.querySelector('.litha-crema'),
            status: shadow.querySelector('.litha-status'),
            bar: shadow.querySelector('.litha-bar'),
            barFill: shadow.querySelector('.litha-bar-fill'),
            pct: shadow.querySelector('.litha-pct'),
            btn: shadow.querySelector('.litha-btn'),
        };

        els.btn.addEventListener('click', () => stop());
        window.addEventListener('keydown', onKeyDown);
    }

    function onKeyDown(e) {
        if (e.key === 'Escape' && isOpen && (isReady || options.dismissible)) {
            stop();
        }
    }

    function render() {
        if (!els) return;
        const preset = DRINK_PRESETS[options.drink] || DRINK_PRESETS.espresso;

        host.style.setProperty('--litha-accent', options.accentColor);
        els.brandText.textContent = options.brandTitle;
        els.drinkPill.textContent = preset.label;
        els.machineBody.setAttribute('fill', options.machineColor);
        els.accentStrip.setAttribute('fill', options.accentColor);
        els.led.setAttribute('fill', isReady ? '#4ADE80' : options.accentColor);
        els.btn.textContent = options.closeButtonLabel;

        // Calcul géométrique du niveau dans le verre (haut = 128, fond = 204 => hauteur max 76px)
        const maxGlassHeight = 76 * preset.maxFillRatio;
        const totalFill = (progress / 100) * maxGlassHeight;
        const cremaHeight = progress > 8 ? Math.max(3, totalFill * preset.cremaRatio) : 0;
        const liquidHeight = Math.max(0, totalFill - cremaHeight);

        const bottomY = 204;
        els.liquid.setAttribute('fill', preset.liquidColor);
        els.liquid.setAttribute('y', String(bottomY - liquidHeight));
        els.liquid.setAttribute('height', String(liquidHeight));

        els.crema.setAttribute('fill', preset.cremaColor);
        els.crema.setAttribute('y', String(bottomY - liquidHeight - cremaHeight));
        els.crema.setAttribute('height', String(cremaHeight));

        els.bar.setAttribute('aria-valuenow', String(progress));
        els.barFill.style.width = `${progress}%`;
        els.pct.textContent = `${progress}%`;

        els.backdrop.classList.toggle('is-open', isOpen);
        els.modal.classList.toggle('is-pouring', isOpen && !isReady);
        els.modal.classList.toggle('is-ready', isReady);

        els.status.textContent = isReady
            ? options.readyMessage
            : options.messages[messageIndex % options.messages.length];
    }

    function clearTimers() {
        clearInterval(indeterminateTimer);
        clearInterval(messageTimer);
        clearTimeout(autoCloseTimer);
        indeterminateTimer = null;
        messageTimer = null;
        autoCloseTimer = null;
    }

    function startMessageRotation() {
        clearInterval(messageTimer);
        messageIndex = 0;
        messageTimer = setInterval(() => {
            messageIndex = (messageIndex + 1) % options.messages.length;
            render();
        }, 2200);
    }

    function start(runOpts = {}) {
        if (runOpts && typeof runOpts === 'object') {
            options = resolveOptions({ ...options, ...runOpts });
        }
        ensureMounted();
        clearTimers();
        isOpen = true;
        isReady = false;
        progress = 0;

        startMessageRotation();
        if (options.sound) audio.start();

        const indeterminate = runOpts.indeterminate !== false;
        if (indeterminate) {
            indeterminateTimer = setInterval(() => {
                // Progression asymptotique jusqu'à 92% tant que complete() n'est pas appelé
                const remaining = 92 - progress;
                const step = Math.max(1, Math.round(remaining * 0.14));
                progress = clampProgress(Math.min(92, progress + step));
                render();
            }, 350);
        }

        render();
    }

    function setProgress(value) {
        ensureMounted();
        clearInterval(indeterminateTimer);
        indeterminateTimer = null;
        progress = clampProgress(value);
        if (!isOpen) isOpen = true;

        if (progress >= 100) {
            markReady();
        } else {
            isReady = false;
            render();
        }
    }

    function markReady() {
        clearTimers();
        progress = 100;
        isReady = true;
        if (options.sound) audio.chimeAndStop();
        render();
        options.onReady?.();

        if (options.autoCloseMs > 0) {
            autoCloseTimer = setTimeout(() => {
                stop();
            }, options.autoCloseMs);
        }
    }

    function complete() {
        if (!isOpen) ensureMounted();
        isOpen = true;
        markReady();
    }

    function stop() {
        clearTimers();
        audio.stop();
        const wasOpen = isOpen;
        isOpen = false;
        isReady = false;
        render();
        if (wasOpen) options.onClose?.();
    }

    function setOptions(partial = {}) {
        options = resolveOptions({ ...options, ...partial });
        render();
    }

    function destroy() {
        stop();
        if (typeof window !== 'undefined') {
            window.removeEventListener('keydown', onKeyDown);
        }
        if (host) {
            host.remove();
            host = null;
            els = null;
        }
    }

    function getState() {
        return { isOpen, isReady, progress, options: { ...options } };
    }

    return { start, setProgress, complete, stop, setOptions, destroy, getState };
}

// Enregistrement automatique du Web Component <litha-coffee-loader> (compatible React, Vue, Angular, HTML pur)
if (typeof window !== 'undefined' && typeof customElements !== 'undefined' && !customElements.get('litha-coffee-loader')) {
    class LithaCoffeeLoaderElement extends HTMLElement {
        static get observedAttributes() {
            return ['open', 'progress', 'drink', 'accent-color', 'sound'];
        }

        constructor() {
            super();
            this._loader = createCoffeeLoader({ autoCloseMs: 0 });
        }

        connectedCallback() {
            this._syncFromAttributes();
        }

        disconnectedCallback() {
            this._loader.destroy();
        }

        attributeChangedCallback() {
            this._syncFromAttributes();
        }

        _syncFromAttributes() {
            const drink = this.getAttribute('drink') || 'espresso';
            const accentColor = this.getAttribute('accent-color') || '#2E6F40';
            const sound = this.hasAttribute('sound');
            this._loader.setOptions({ drink, accentColor, sound });

            if (this.hasAttribute('open')) {
                const rawProg = this.getAttribute('progress');
                if (rawProg !== null) {
                    this._loader.setProgress(Number(rawProg));
                } else if (!this._loader.getState().isOpen) {
                    this._loader.start({ indeterminate: true });
                }
            } else if (this._loader.getState().isOpen) {
                this._loader.stop();
            }
        }
    }

    customElements.define('litha-coffee-loader', LithaCoffeeLoaderElement);
}
