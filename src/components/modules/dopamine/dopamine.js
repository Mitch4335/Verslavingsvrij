// src/components/modules/dopamine/dopamine.js
import { getActiveData } from '../../../data/contentManager.js';

function loadCSS() {
    const cssUrl = new URL('./dopamine.css', import.meta.url).href;
    if (!document.querySelector(`link[href="${cssUrl}"]`)) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = cssUrl;
        document.head.appendChild(link);
    }
}

// --- FUNCTIE VOOR CONFETTI ANIMATIE ---
function triggerConfetti(onFinish) {
    const canvas = document.createElement('canvas');
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100vw';
    canvas.style.height = '100vh';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '99999';
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const pieces = [];
    const colors = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

    for (let i = 0; i < 140; i++) {
        pieces.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height - canvas.height,
            size: Math.random() * 9 + 4,
            color: colors[Math.floor(Math.random() * colors.length)],
            speedY: Math.random() * 5 + 5,
            speedX: Math.random() * 6 - 3,
            rotation: Math.random() * 360,
            rotationSpeed: Math.random() * 12 - 6
        });
    }

    let animationFrame;
    function update() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let activePieces = 0;

        pieces.forEach(p => {
            p.y += p.speedY;
            p.x += p.speedX;
            p.rotation += p.rotationSpeed;
            if (p.y < canvas.height) activePieces++;

            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate((p.rotation * Math.PI) / 180);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
            ctx.restore();
        });

        if (activePieces > 0) {
            animationFrame = requestAnimationFrame(update);
        } else {
            cancelAnimationFrame(animationFrame);
            if (document.body.contains(canvas)) document.body.removeChild(canvas);
            if (onFinish) onFinish();
        }
    }
    update();
}

const STEP_ORDER = [
    'dopa-step-intro',
    'dopa-step-1',
    'dopa-step-2',
    'dopa-step-3',
    'dopa-step-4',
    'dopa-step-5',
    'dopa-step-6'
];

function restartStepAnimations(stepEl) {
    const animatedEls = stepEl.querySelectorAll(
        '.stagger-1, .stagger-2, .stagger-3, .stagger-4, .seq-item, .dopamine-animated-line, .svg-data-point'
    );
    animatedEls.forEach(el => {
        el.style.animation = 'none';
        void el.offsetWidth;
        el.style.animation = '';
    });
}

export function renderDopamineModule(onComplete) {
    window.scrollTo(0, 0);

    loadCSS();
    const currentData = getActiveData();
    const term = currentData.terminologie;
    const totalContentSteps = 5; // Stap 1 t/m 5 (exclusief intro en afrondscherm)

    const htmlContent = `
        <div class="module-container dopamine-container">
            <style>
                @keyframes slideUpFade {
                    0% { opacity: 0; transform: translateY(14px); }
                    100% { opacity: 1; transform: translateY(0); }
                }
                @keyframes popInStep {
                    0% { opacity: 0; transform: scale(0.96) translateY(8px); }
                    100% { opacity: 1; transform: scale(1) translateY(0); }
                }

                .stagger-1 { animation: slideUpFade 0.35s ease forwards; opacity: 0; animation-delay: 0.06s; }
                .stagger-2 { animation: slideUpFade 0.35s ease forwards; opacity: 0; animation-delay: 0.18s; }
                .stagger-3 { animation: slideUpFade 0.35s ease forwards; opacity: 0; animation-delay: 0.3s; }
                .stagger-4 { animation: slideUpFade 0.35s ease forwards; opacity: 0; animation-delay: 0.4s; }

                /* Chronologische opbouw voor Situatie -> Gedrag -> Gevolg -> Geheugen */
                .seq-item {
                    opacity: 0;
                    animation: popInStep 0.35s ease forwards;
                }
                .seq-1 { animation-delay: 0.15s; }
                .seq-arrow-1 { animation-delay: 0.45s; }
                .seq-2 { animation-delay: 0.75s; }
                .seq-arrow-2 { animation-delay: 1.05s; }
                .seq-3 { animation-delay: 1.35s; }
                .seq-feedback { animation-delay: 1.75s; }

                .dopamine-container {
                    box-sizing: border-box;
                    max-width: 100%;
                    overflow-x: hidden;
                }

                .info-block, .g-schema-container, .dopamine-chart {
                    box-sizing: border-box;
                    max-width: 100%;
                }

                .info-block {
                    background: #ffffff;
                    border: 1px solid #e2e8f0;
                    border-radius: 12px;
                    padding: 16px;
                    margin-bottom: 16px;
                    box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
                    overflow-x: hidden;
                }
                .info-block-border-blue { border-left: 4px solid #3b82f6; }
                .info-block-border-orange { border-left: 4px solid #f59e0b; }
                .info-block-border-green { border-left: 4px solid #10b981; }
                .info-block-border-red { border-left: 4px solid #ef4444; }
                .info-block-border-purple { border-left: 4px solid #8b5cf6; }

                .dopa-list {
                    margin: 0 0 14px 20px;
                    padding: 0;
                    color: #334155;
                    font-size: 15px;
                    line-height: 1.55;
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                }

                @media (max-width: 600px) {
                    .dopa-list {
                        font-size: var(--mobiel-tekstformaat, 16px);
                        line-height: 1.55;
                        color: #1e293b;
                    }
                }

                /* Standaard (mobiel): verticaal onder elkaar */
                .g-schema-container {
                    padding: 14px 10px !important;
                }
                .g-schema-flow {
                    display: flex !important;
                    flex-direction: column !important;
                    align-items: center !important;
                    gap: 6px !important;
                }
                .schema-node {
                    width: 100% !important;
                    max-width: 240px !important;
                    box-sizing: border-box !important;
                    text-align: center !important;
                }
                .schema-arrow {
                    transform: rotate(90deg) !important;
                    margin: 2px 0 !important;
                }
                .schema-feedback .feedback-line {
                    display: none !important;
                }
                .schema-feedback .feedback-text {
                    white-space: normal !important;
                    text-align: center !important;
                    margin-top: 10px !important;
                    font-size: 14px !important;
                }

                /* Laptop / desktop (vanaf 768px): horizontaal naast elkaar */
                @media (min-width: 768px) {
                    .info-block {
                        padding: 22px;
                    }
                    .g-schema-flow {
                        flex-direction: row !important;
                        justify-content: center !important;
                        gap: 12px !important;
                    }
                    .schema-node {
                        width: auto !important;
                        max-width: none !important;
                    }
                    .schema-arrow {
                        transform: none !important;
                        margin: 0 !important;
                    }
                    .schema-feedback .feedback-line {
                        display: block !important;
                    }
                }
            </style>

            <div class="progress-bar-container">
                <div class="progress-bar" id="dopamine-progress-bar" style="width: 17%; transition: width 0.3s ease;"></div>
            </div>

            <!-- STAP 0: INTRODUCTIE (2 blokken) -->
            <section class="wizard-step active" id="dopa-step-intro" style="display: block;">
                <div style="max-width: 700px; margin: 0 auto; padding: 20px; font-family: inherit;">
                    <div style="margin-bottom: 24px;">
                        <span style="font-size: 14px; font-weight: 600; color: #2563eb; text-transform: uppercase; letter-spacing: 0.5px;">Module Introductie</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Je brein en dopamine</h2>
                    </div>

                    <div style="display: flex; flex-direction: column; gap: 14px; margin-bottom: 24px;">
                        <div class="stagger-1 info-block info-block-border-blue" style="margin-bottom: 0;">
                            <span style="font-size: 22px; display: block; margin-bottom: 6px;">🧠</span>
                            <p style="margin: 0; font-size: 15px; color: #334155; line-height: 1.55;">
                                <strong>Dopamine als motivator.</strong> In deze module ontdek je wat er in je brein gebeurt als je de neiging voelt om te ${term.werkwoord}. Dopamine helpt ons doelen na te streven en gewoontes te herhalen.
                            </p>
                        </div>
                        <div class="stagger-2 info-block info-block-border-green" style="margin-bottom: 0;">
                            <span style="font-size: 22px; display: block; margin-bottom: 6px;">💡</span>
                            <p style="margin: 0; font-size: 15px; color: #334155; line-height: 1.55;">
                                <strong>Geen zwakte.</strong> Trek en hardnekkige gewoontes zijn geen teken van zwakte, maar een logische reactie van je hersenen.
                            </p>
                        </div>
                    </div>

                    <div class="stagger-3 button-group" style="display: flex; justify-content: flex-end;">
                        <button type="button" class="btn-primary next-step" data-next="dopa-step-1" style="background-color: #2563eb; color: white; border: none; padding: 12px 28px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 15px;">Start de uitleg &rarr;</button>
                    </div>
                </div>
            </section>

            <!-- STAP 1: WAT DOET DOPAMINE? (2 blokken) -->
            <section class="wizard-step" id="dopa-step-1" style="display: none;">
                <div style="max-width: 700px; margin: 0 auto; padding: 20px; font-family: inherit;">
                    <div style="margin-bottom: 20px;">
                        <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #2563eb; text-transform: uppercase; letter-spacing: 0.5px;">Stap 1 van ${totalContentSteps}</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">De motor van ons gedrag</h2>
                    </div>

                    <div class="info-block info-block-border-blue stagger-1">
                        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                            <span style="font-size: 22px;">🔋</span>
                            <h4 style="font-size: 18px; margin: 0; color: #1e293b;">Dopamine is een motivator</h4>
                        </div>
                        <p style="font-size: 15px; color: #334155; line-height: 1.55; margin: 0;">
                            Dopamine wordt vaak een 'beloningsstofje' genoemd, maar draait vooral om <strong>motivatie</strong>: het spoort je aan om gedrag dat goed voelt vaker te doen.
                        </p>
                    </div>

                    <div class="info-block info-block-border-green stagger-2">
                        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                            <span style="font-size: 22px;">🏋️</span>
                            <h4 style="font-size: 18px; margin: 0; color: #1e293b;">Een voorbeeld uit het dagelijks leven</h4>
                        </div>
                        <p style="font-size: 15px; color: #334155; line-height: 1.55; margin: 0 0 10px 0;">
                            Stel, je gaat naar de sportschool. Misschien had je vooraf weinig zin, maar tijdens het sporten voel je je beter en achteraf ben je <strong>trots op jezelf</strong>. Dat goede gevoel ontstaat door dopamine!
                        </p>
                        <p style="font-size: 15px; color: #334155; line-height: 1.55; margin: 0;">
                            Je brein slaat dit op in je geheugen, waardoor je gemotiveerd raakt om het vaker te doen.
                        </p>
                    </div>

                    <div class="stagger-3 button-group" style="display: flex; justify-content: space-between; margin-top: 20px;">
                        <button type="button" class="btn-secondary prev-step" data-prev="dopa-step-intro" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Terug</button>
                        <button type="button" class="btn-primary next-step" data-next="dopa-step-2" style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">Volgende &rarr;</button>
                    </div>
                </div>
            </section>

            <!-- STAP 2: EVOLUTIE & SCHEMA SITUATIE -> GEDRAG -> GEVOLG (2 blokken) -->
            <section class="wizard-step" id="dopa-step-2" style="display: none;">
                <div style="max-width: 700px; margin: 0 auto; padding: 20px; font-family: inherit;">
                    <div style="margin-bottom: 20px;">
                        <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #f59e0b; text-transform: uppercase; letter-spacing: 0.5px;">Stap 2 van ${totalContentSteps}</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Een ijzersterke koppeling</h2>
                    </div>

                    <div class="info-block stagger-1" style="background: #f8fafc; border-left: 4px solid #64748b;">
                        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
                            <span style="font-size: 22px;">🧬</span>
                            <h4 style="font-size: 17px; margin: 0; color: #1e293b;">Slim overlevingsmechanisme</h4>
                        </div>
                        <p style="margin: 0; font-size: 15px; color: #475569; line-height: 1.55;">
                            Ons brein beloont gedrag dat gezond is voor ons voortbestaan, zoals eten, drinken, beweging en sociaal contact.
                        </p>
                    </div>

                    <div class="info-block info-block-border-orange stagger-2">
                        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                            <span style="font-size: 22px;">🔄</span>
                            <h4 style="font-size: 18px; margin: 0; color: #1e293b;">Zo ontstaat een gewoonte</h4>
                        </div>
                        <p style="font-size: 15px; color: #334155; line-height: 1.55; margin: 0 0 14px 0;">
                            Een situatie leidt tot gedrag met een belonend gevolg. Kijk stap voor stap hoe die koppeling ontstaat:
                        </p>

                        <div class="g-schema-container">
                        <div class="g-schema-flow">
                            <div class="schema-node node-situatie seq-item seq-1">
                                <span class="node-title">Situatie</span>
                                <span class="node-sub">(stress)</span>
                            </div>
                            <div class="schema-arrow seq-item seq-arrow-1">➔</div>
                            <div class="schema-node node-gedrag seq-item seq-2">
                                <span class="node-title">Gedrag</span>
                                <span class="node-sub">(sporten)</span>
                            </div>
                            <div class="schema-arrow seq-item seq-arrow-2">➔</div>
                            <div class="schema-node node-gevolg seq-item seq-3">
                                <span class="node-title">Gevolg</span>
                                <span class="node-sub">(rust, fijn gevoel, trots)</span>
                            </div>
                        </div>
                        <div class="schema-feedback seq-item seq-feedback">
                            <div class="feedback-line"></div>
                            <div class="feedback-text">
                                <span>🧠</span>
                                <span>Geheugen slaat deze koppeling op</span>
                            </div>
                        </div>
                    </div>
                    </div>

                    <div class="stagger-3 button-group" style="display: flex; justify-content: space-between; margin-top: 20px;">
                        <button type="button" class="btn-secondary prev-step" data-prev="dopa-step-1" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Vorige</button>
                        <button type="button" class="btn-primary next-step" data-next="dopa-step-3" style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">Hoe werkt dit bij gebruik? &rarr;</button>
                    </div>
                </div>
            </section>

            <!-- STAP 3: KAPING VAN HET SYSTEEM (2 blokken) -->
            <section class="wizard-step" id="dopa-step-3" style="display: none;">
                <div style="max-width: 700px; margin: 0 auto; padding: 20px; font-family: inherit;">
                    <div style="margin-bottom: 20px;">
                        <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #f59e0b; text-transform: uppercase; letter-spacing: 0.5px;">Stap 3 van ${totalContentSteps}</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Waarom het zo heftig voelt</h2>
                    </div>

                    <div class="info-block info-block-border-orange stagger-1">
                    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                        <span style="font-size: 22px;">⚡</span>
                        <h4 style="font-size: 18px; margin: 0; color: #1e293b;">Het beloningssysteem wordt gekaapt</h4>
                    </div>
                    <p style="font-size: 15px; color: #334155; line-height: 1.55; margin: 0 0 10px 0;">
                        Middelen of gokken zijn niet gezond, maar ze <strong>kapen</strong> dit systeem. Ze houden je brein voor de gek doordat ze op drie manieren heftiger werken dan natuurlijk gedrag:
                    </p>
                    <ul class="dopa-list">
                        <li><strong>Sterker:</strong> een onnatuurlijk grote dopamine-explosie.</li>
                        <li><strong>Sneller:</strong> het effect is bijna direct voelbaar.</li>
                        <li><strong>Gemakkelijker:</strong> weinig moeite vooraf nodig.</li>
                    </ul>
                </div>

                    <div class="info-block info-block-border-orange stagger-2">
                        <div class="dopamine-chart" style="margin-top: 0;">
                            <div class="bar-row">
                                <span class="bar-label">Normaal (sporten/eten)</span>
                                <div class="bar-track"><div class="bar-fill bar-normal"></div></div>
                            </div>
                            <div class="bar-row">
                                <span class="bar-label" style="text-transform: capitalize;">${term.werkwoord}</span>
                                <div class="bar-track"><div class="bar-fill bar-spike"></div></div>
                            </div>
                        </div>
                    </div>

                    <div class="stagger-3 button-group" style="display: flex; justify-content: space-between; margin-top: 20px;">
                        <button type="button" class="btn-secondary prev-step" data-prev="dopa-step-2" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Vorige</button>
                        <button type="button" class="btn-primary next-step" data-next="dopa-step-4" style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">Volgende &rarr;</button>
                    </div>
                </div>
            </section>

            <!-- STAP 4: TRIGGERS & DE DOPAMINE-CURVE (2 blokken) -->
            <section class="wizard-step" id="dopa-step-4" style="display: none;">
                <div style="max-width: 700px; margin: 0 auto; padding: 20px; font-family: inherit;">
                    <div style="margin-bottom: 20px;">
                        <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #8b5cf6; text-transform: uppercase; letter-spacing: 0.5px;">Stap 4 van ${totalContentSteps}</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Trek en de dopamine-piek</h2>
                    </div>

                    <div class="info-block info-block-border-purple stagger-1">
                        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
                            <span style="font-size: 22px;">🎯</span>
                            <h4 style="font-size: 18px; margin: 0; color: #1e293b;">De situatie wekt trek op</h4>
                        </div>
                        <p style="font-size: 15px; color: #334155; line-height: 1.55; margin: 0 0 10px 0;">
                            Een situatie die de drang om te ${term.werkwoord} oproept, bestaat uit twee soorten factoren:
                        </p>
                        <ul class="dopa-list" style="margin-bottom: 0;">
                            <li><strong>Intern:</strong> emoties, stress, verveling of een lichamelijk gevoel.</li>
                            <li><strong>Extern:</strong> een bepaalde plek, tijdstip of gezelschap.</li>
                        </ul>
                    </div>

                    <div class="info-block info-block-border-purple stagger-2">
                        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                            <span style="font-size: 22px;">📈</span>
                            <h4 style="font-size: 18px; margin: 0; color: #1e293b;">De piek en de daling</h4>
                        </div>
                        <p style="font-size: 15px; color: #334155; line-height: 1.55; margin: 0 0 16px 0;">
                            Al bij de situatie stijgt je dopamine. Daardoor krijg je trekgevoelens en -gedachten. Bij het ${term.werkwoord} piekt deze kort, om daarna weer snel te dalen.
                        </p>

                        <div class="svg-graph-container">
                            <svg viewBox="0 0 400 220" width="100%" height="100%" style="overflow: visible;">
                                <line x1="40" y1="10" x2="40" y2="170" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>
                                <line x1="40" y1="170" x2="380" y2="170" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>

                                <text x="-120" y="25" transform="rotate(-90)" fill="#64748b" font-size="14" font-weight="700" font-family="inherit" letter-spacing="1">Dopamine</text>

                                <line x1="120" y1="165" x2="120" y2="175" stroke="#94a3b8" stroke-width="3" />
                                <text x="120" y="195" fill="#475569" font-size="14" font-weight="700" font-family="inherit" text-anchor="middle">Situatie</text>

                                <line x1="240" y1="165" x2="240" y2="175" stroke="#94a3b8" stroke-width="3" />
                                <text x="240" y="195" fill="#475569" font-size="14" font-weight="700" font-family="inherit" text-anchor="middle">Gedrag</text>
                                <text x="240" y="212" fill="#64748b" font-size="12" font-weight="600" font-family="inherit" text-anchor="middle">(gebruik)</text>

                                <path d="M 40,140 L 120,140 L 240,80 L 280,20 L 320,140 L 380,140" fill="none" stroke="#ef4444" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" class="dopamine-animated-line" />

                                <circle cx="120" cy="140" r="5" fill="#ef4444" class="svg-data-point point-1" />
                                <circle cx="240" cy="80" r="5" fill="#ef4444" class="svg-data-point point-2" />
                                <circle cx="280" cy="20" r="5" fill="#ef4444" class="svg-data-point point-3" />
                                <circle cx="320" cy="140" r="5" fill="#ef4444" class="svg-data-point point-4" />
                            </svg>
                        </div>
                    </div>

                    <div class="stagger-3 button-group" style="display: flex; justify-content: space-between; margin-top: 20px;">
                        <button type="button" class="btn-secondary prev-step" data-prev="dopa-step-3" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Vorige</button>
                        <button type="button" class="btn-primary next-step" data-next="dopa-step-5" style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">Hoe herstelt dit? &rarr;</button>
                    </div>
                </div>
            </section>

            <!-- STAP 5: VLAK GEVOEL & HERSTEL (2 blokken) -->
            <section class="wizard-step" id="dopa-step-5" style="display: none;">
                <div style="max-width: 700px; margin: 0 auto; padding: 20px; font-family: inherit;">
                    <div style="margin-bottom: 20px;">
                        <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #10b981; text-transform: uppercase; letter-spacing: 0.5px;">Stap 5 van ${totalContentSteps}</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Je brein kan herstellen</h2>
                    </div>

                    <div class="info-block info-block-border-red stagger-1" style="background: #fef2f2; border-color: #fca5a5; border-left-color: #ef4444;">
                        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
                            <span style="font-size: 22px;">🛡️</span>
                            <h4 style="font-size: 17px; margin: 0; color: #991b1b;">Waarom alles tijdelijk vlak voelt</h4>
                        </div>
                        <p style="margin: 0; font-size: 15px; color: #991b1b; line-height: 1.55;">
                            Om zichzelf tegen die enorme piek te beschermen, dempt je brein tijdelijk een deel van de dopamine-ontvangers. Gewone dingen voelen daardoor even saai of vlak.
                        </p>
                    </div>

                    <div class="info-block info-block-border-green stagger-2" style="background: #f0fdf4; border-color: #bbf7d0; border-left-color: #10b981;">
                        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
                            <span style="font-size: 22px;">🌱</span>
                            <h4 style="font-size: 18px; margin: 0; color: #166534;">Herstellend brein</h4>
                        </div>
                        <p style="font-size: 15px; color: #166534; line-height: 1.55; margin: 0;">
                            Minder of stop je een paar weken met ${term.werkwoord}, dan zet je brein de dopamine-ontvangers geleidelijk weer open. Alledaags plezier komt dan weer terug.
                        </p>
                    </div>

                    <div class="stagger-3 button-group" style="display: flex; justify-content: space-between; margin-top: 20px;">
                        <button type="button" class="btn-secondary prev-step" data-prev="dopa-step-4" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Vorige</button>
                        <button type="button" class="btn-primary" id="btn-finish-dopamine" style="background-color: #10b981; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">Module Afronden 🎉</button>
                    </div>
                </div>
            </section>

            <!-- STAP 6: AFRONDING & SUCCES -->
            <section class="wizard-step" id="dopa-step-6" style="display: none;">
                <div style="max-width: 600px; margin: 40px auto; padding: 32px; text-align: center; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                    <div style="font-size: 64px; margin-bottom: 16px; display: inline-block;">🧠</div>
                    <h2 style="font-size: 24px; color: #1e293b; margin-bottom: 12px;">Module Afgerond!</h2>
                    <p style="font-size: 16px; color: #334155; line-height: 1.6; margin-bottom: 20px;">
                        Goed gedaan! Je weet nu hoe dopamine en trek werken.
                    </p>
                    <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 14px; margin-bottom: 28px; text-align: left;">
                        <p style="margin: 0; font-size: 14.5px; color: #166534; line-height: 1.55;">
                            <strong>⏸️ Tip voor de praktijk:</strong> Houd je situaties bij in <strong>Registraties</strong>. Zo herken je jouw triggers sneller en kun je het 'filmpje' bewust op pauze zetten.
                        </p>
                    </div>
                    <button type="button" id="btn-back-dashboard" style="background-color: #2563eb; color: white; border: none; padding: 12px 28px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 15px; transition: background 0.2s;">
                        Terug naar overzicht
                    </button>
                </div>
            </section>
        </div>
    `;

    const appContainer = document.getElementById('app-content') || document.getElementById('app');
    if (appContainer) {
        appContainer.innerHTML = htmlContent;
    }

    const containerEl = document.querySelector('.dopamine-container');
    if (containerEl) {
        containerEl.addEventListener('click', (e) => {
            const nextBtn = e.target.closest('.next-step');
            if (nextBtn) {
                showStep(nextBtn.getAttribute('data-next'));
                return;
            }

            const prevBtn = e.target.closest('.prev-step');
            if (prevBtn) {
                showStep(prevBtn.getAttribute('data-prev'));
                return;
            }

            const finishBtn = e.target.closest('#btn-finish-dopamine');
            if (finishBtn) {
                triggerConfetti();
                showStep('dopa-step-6');
                return;
            }

            const backDashBtn = e.target.closest('#btn-back-dashboard');
            if (backDashBtn) {
                if (typeof onComplete === 'function') {
                    onComplete();
                }
            }
        });
    }
}

function showStep(stepId) {
    window.scrollTo(0, 0);

    const container = document.querySelector('.dopamine-container');
    if (!container) return;

    const steps = container.querySelectorAll('.wizard-step');
    steps.forEach(step => {
        step.style.display = 'none';
        step.classList.remove('active');
    });

    const targetStep = container.querySelector(`#${stepId}`);
    if (targetStep) {
        targetStep.style.display = 'block';
        targetStep.classList.add('active');
        restartStepAnimations(targetStep);
    }

    const progressBarContainer = container.querySelector('.progress-bar-container');
    const progressBar = container.querySelector('#dopamine-progress-bar');

    if (stepId === 'dopa-step-6') {
        if (progressBarContainer) progressBarContainer.style.display = 'none';
    } else {
        if (progressBarContainer) progressBarContainer.style.display = 'block';
        const stepIndex = STEP_ORDER.indexOf(stepId);
        const totalSteps = STEP_ORDER.length - 1; // exclusief afrondscherm
        if (progressBar && stepIndex >= 0) {
            const percentage = Math.round(((stepIndex + 1) / totalSteps) * 100);
            progressBar.style.width = `${percentage}%`;
        }
    }
}