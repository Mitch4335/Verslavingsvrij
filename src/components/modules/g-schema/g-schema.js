// src/components/modules/g-schema/g-schema.js

function loadCSS() {
    const cssUrl = new URL('./g-schema.css', import.meta.url).href;
    if (!document.querySelector(`link[href="${cssUrl}"]`)) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = cssUrl;
        document.head.appendChild(link);
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/[&<>'"]/g,
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}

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

const emotieOpties = [
    { id: 'Blij', label: '😊 Blij', bijvoeglijk: 'blije' },
    { id: 'Ontspannen', label: '😌 Ontspannen', bijvoeglijk: 'ontspannen' },
    { id: 'Bedroefd', label: '😢 Bedroefd', bijvoeglijk: 'bedroefde' },
    { id: 'Bang', label: '😨 Bang', bijvoeglijk: 'bange' },
    { id: 'Boos', label: '😠 Boos', bijvoeglijk: 'boze' },
    { id: 'Beschaamd', label: '😳 Beschaamd', bijvoeglijk: 'beschaamde' }
];

function getGevoelBijvoeglijk(emotieId) {
    const found = emotieOpties.find(e => e.id === emotieId || e.label === emotieId);
    return found ? found.bijvoeglijk : 'dit';
}

export function renderGSchemaModule(onComplete) {
    loadCSS();
    window.scrollTo(0, 0);

    const container = document.getElementById('app-content') || document.getElementById('app');
    if (!container) return;

    const actiefTraject = localStorage.getItem('actieveVerslaving') || 'alcohol';
    const risicosData = JSON.parse(localStorage.getItem(`arminius_risicosituaties_data_${actiefTraject}`)) || { top3: [] };

    let actieWerkwoord = 'gebruiken';
    let actieZelfstandig = 'gebruik';
    if (actiefTraject === 'alcohol') {
        actieWerkwoord = 'drinken';
        actieZelfstandig = 'drinken';
    } else if (actiefTraject === 'cannabis') {
        actieWerkwoord = 'blowen';
        actieZelfstandig = 'blowen';
    } else if (actiefTraject === 'gokken') {
        actieWerkwoord = 'gokken';
        actieZelfstandig = 'gokken';
    }

    const effectOpties = [
        { id: 'waarschijnlijker', label: `Het is waarschijnlijker dat ik ga ${actieWerkwoord}` },
        { id: 'minder_waarschijnlijk', label: `Het is minder waarschijnlijk dat ik ga ${actieWerkwoord}` }
    ];

    const motiverendeVoorbeelden = [
        `Ik wil vandaag trouw blijven aan mijn doel — die drang zakt ook weer af.`,
        `Rust krijg ik ook zonder te ${actieWerkwoord}; morgen wil ik weer helder en trots zijn.`,
        `Even een glas water of een korte pauze nemen helpt nu meer dan toegeven.`
    ];

    const storageKey = `arminius_gschema_data_${actiefTraject}`;
    const saved = JSON.parse(localStorage.getItem(storageKey)) || {};

    let formData = {
        gebeurtenis: saved.gebeurtenis || '',
        gedachte: saved.gedachte || '',
        gevoelEmoji: saved.gevoelEmoji || (Array.isArray(saved.gevoelens) && saved.gevoelens[0]) || '',
        gevoel: saved.gevoel || '',
        kansVoor: saved.kansVoor || '',
        gedrag: saved.gedrag || '',
        alternatief: saved.alternatief || '',
        altGevoelEmoji: saved.altGevoelEmoji || (Array.isArray(saved.altGevoelens) && saved.altGevoelens[0]) || '',
        altGevoel: saved.altGevoel || '',
        kansNa: saved.kansNa || '',
        altGedrag: saved.altGedrag || ''
    };

    const top3Situaties = risicosData.top3.map(t => t.situatie);

    const demoData = {
        1: [
            { badge: 'G1', title: 'GEBEURTENIS', text: 'Je wordt \'s nachts wakker van een geluid beneden.', neutral: true },
            { badge: 'G2', title: 'GEDACHTE', text: '“Er is een inbreker in huis!”', neutral: false },
            { badge: 'G3', title: 'GEVOEL', text: 'Extreme angst, hartkloppingen, paniek.', neutral: false },
            { badge: 'G4', title: 'GEDRAG', text: 'Meteen de politie bellen, doodstil onder de deken liggen.', neutral: false },
            { badge: 'G5', title: 'GEVOLG', text: 'Adrenaline giert door je lijf, je komt de hele nacht niet meer in slaap.', neutral: false }
        ],
        2: [
            { badge: 'G1', title: 'GEBEURTENIS', text: 'Je wordt \'s nachts wakker van een geluid beneden.', neutral: true },
            { badge: 'G2', title: 'GEDACHTE', text: '“Oh, de kat zal wel weer met een speeltje rommelen.”', neutral: false },
            { badge: 'G3', title: 'GEVOEL', text: 'Lichte irritatie, maar al snel geruststelling.', neutral: false },
            { badge: 'G4', title: 'GEDRAG', text: 'Zucht eens diep, draait je om en slaapt direct verder.', neutral: false },
            { badge: 'G5', title: 'GEVOLG', text: 'Je behoudt je rust en slaapt de nacht lekker uit.', neutral: false }
        ]
    };

    let renderTimeout = null;
    let hasViewedScenario2 = false;

    function setButtonEnabled(btn, enabled) {
        if (!btn) return;
        btn.disabled = !enabled;
        btn.style.opacity = enabled ? '1' : '0.35';
        btn.style.filter = enabled ? 'none' : 'grayscale(40%)';
        btn.style.cursor = enabled ? 'pointer' : 'not-allowed';
    }

    container.innerHTML = `
        <div style="padding: 20px;">
            <style>
                .gschema-container .gschema-textarea {
                    width: 100% !important;
                    box-sizing: border-box !important;
                    font-family: 'Nunito', 'Inter', system-ui, sans-serif !important;
                    font-size: 16px !important;
                    font-weight: 600 !important;
                    color: #0f172a !important;
                    background-color: #ffffff !important;
                    border: 1.5px solid #cbd5e1 !important;
                    border-radius: 12px !important;
                    padding: 14px 16px !important;
                    line-height: 1.5 !important;
                    box-shadow: inset 0 1px 2px rgba(15, 23, 42, 0.04) !important;
                    transition: border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease !important;
                }
                .gschema-container .gschema-textarea::placeholder {
                    color: #94a3b8 !important;
                    font-weight: 500 !important;
                    font-size: 15px !important;
                }
                .gschema-container .gschema-textarea:focus {
                    outline: none !important;
                    border-color: #2563eb !important;
                    background-color: #f8fbff !important;
                    box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.14) !important;
                }
                .gs-choice-chip {
                    display: inline-flex;
                    align-items: center;
                    padding: 9px 14px;
                    border-radius: 999px;
                    border: 1.5px solid #cbd5e1;
                    background: #ffffff;
                    color: #1e293b;
                    font-size: 14px;
                    font-weight: 700;
                    cursor: pointer;
                    transition: all 0.15s ease;
                }
                .gs-choice-chip.selected {
                    border-color: #2563eb;
                    background: #eff6ff;
                    color: #1d4ed8;
                    box-shadow: 0 2px 6px rgba(37, 99, 235, 0.14);
                }
                .gs-option-btn {
                    width: 100%;
                    text-align: left;
                    padding: 13px 16px;
                    border-radius: 12px;
                    border: 1.5px solid #cbd5e1;
                    background: #ffffff;
                    color: #0f172a;
                    font-size: 15px;
                    font-weight: 700;
                    cursor: pointer;
                    transition: all 0.15s ease;
                    margin-bottom: 10px;
                }
                .gs-option-btn:hover {
                    border-color: #93c5fd;
                    background: #f8fafc;
                }
                .gs-option-btn.selected {
                    border-color: #2563eb;
                    background: #eff6ff;
                    color: #1d4ed8;
                    box-shadow: 0 2px 8px rgba(37, 99, 235, 0.14);
                }
                .gs-prompt-card {
                    background: #f8fafc;
                    border: 1.5px solid #e2e8f0;
                    border-radius: 12px;
                    padding: 11px 14px;
                    font-size: 14px;
                    font-weight: 600;
                    color: #1e293b;
                    cursor: pointer;
                    text-align: left;
                    width: 100%;
                    margin-bottom: 8px;
                    transition: border-color 0.15s, background 0.15s;
                }
                .gs-prompt-card:hover {
                    border-color: #93c5fd;
                    background: #eff6ff;
                }
            </style>

            <div class="progress-bar-container" style="background: #e2e8f0; height: 6px; border-radius: 3px; margin-bottom: 24px; overflow: hidden; max-width: 700px; margin-left: auto; margin-right: auto;">
                <div class="progress-bar" id="gs-progress-bar" style="width: 12%; background: #2563eb; height: 100%; transition: width 0.4s ease-out;"></div>
            </div>
            
            <div class="module-container gschema-container" style="max-width: 700px; margin: 0 auto;">
                
                <!-- STAP 0: MODULE INTRODUCTIE -->
                <section class="wizard-step active" id="gs-step-0" style="display: block;">
                    <div style="margin-bottom: 32px;">
                        <span style="font-size: 14px; font-weight: 700; color: #2563eb; text-transform: uppercase; letter-spacing: 0.5px;">Psycho-educatie</span>
                        <h2 style="font-size: 28px; font-weight: 800; color: #1e293b; margin-top: 4px; margin-bottom: 16px;">Het G-schema</h2>
                    </div>

                    <div class="stagger-1 info-block info-block-border-blue">
                        <span style="font-size: 24px; display: block; margin-bottom: 8px;">💭</span>
                        <p style="margin: 0; font-size: 15px; color: #334155; line-height: 1.6;">
                            Niet de gebeurtenis zelf bepaalt hoe je je voelt en handelt, maar de <strong>gedachte</strong> en het <strong>gevoel</strong> op dat moment.
                        </p>
                    </div>

                    <div class="stagger-2 info-block info-block-border-green">
                        <span style="font-size: 24px; display: block; margin-bottom: 8px;">🔍</span>
                        <p style="margin: 0; font-size: 15px; color: #334155; line-height: 1.6;">
                            We doorlopen een risicosituatie in kleine stappen en kijken vooral naar wat je voelt, wat het effect daarvan is op ${actieZelfstandig} en welke motiverende gedachte je helpt bij je doel.
                        </p>
                    </div>

                    <div class="stagger-3" style="display: flex; justify-content: flex-end; margin-top: 24px;">
                        <button type="button" class="btn-primary next-step" data-next="gs-step-demo" style="background-color: #2563eb; color: white; border: none; padding: 12px 28px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 15px;">Doorgaan naar module &rarr;</button>
                    </div>
                </section>

                <!-- STAP DEMO: VOORBEELD -->
                <section class="wizard-step" id="gs-step-demo" style="display: none;">
                    <div class="stagger-1" style="margin-bottom: 24px;">
                        <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #f59e0b; text-transform: uppercase; letter-spacing: 0.5px;">Voorbeeld uit de praktijk</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Hoe gedachten sturen</h2>
                    </div>

                    <div class="stagger-2 info-block info-block-border-orange">
                        <p style="font-size: 15px; font-weight: 600; color: #1e293b; line-height: 1.6; margin-top: 0; margin-bottom: 16px;">
                            Stel je voor: het is diep in de nacht en je wordt wakker van een vreemd geluid beneden. Dezelfde gebeurtenis kan door een andere gedachte compleet anders uitpakken:
                        </p>

                        <div class="demo-toggle-group">
                            <button type="button" class="demo-btn active" id="btn-scenario-1" data-scenario="1">A: De Inbreker</button>
                            <button type="button" class="demo-btn" id="btn-scenario-2" data-scenario="2">B: De Kat</button>
                        </div>

                        <div class="chain-box theme-red" id="demo-chain-box"></div>
                    </div>

                    <div class="stagger-3" style="display: flex; justify-content: space-between; margin-top: 32px;">
                        <button type="button" class="btn-secondary prev-step" data-prev="gs-step-0" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Terug</button>
                        <button type="button" class="btn-primary next-step" id="btn-start-eigen-schema" data-next="gs-step-1" disabled style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: not-allowed; font-size: 14px; opacity: 0.35; filter: grayscale(40%); transition: all 0.2s;">Start je eigen schema &rarr;</button>
                    </div>
                </section>

                <!-- STAP 1: G1 GEBEURTENIS -->
                <section class="wizard-step" id="gs-step-1" style="display: none;">
                    <div class="stagger-1" style="margin-bottom: 24px;">
                        <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #3b82f6; text-transform: uppercase; letter-spacing: 0.5px;">Stap 1 van 7</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">De Gebeurtenis (G1)</h2>
                    </div>

                    <div class="stagger-2 info-block info-block-border-blue">
                        <p class="form-hint" style="margin-top: 0;">
                            Beschrijf kort een concreet moment waarop een risicogedachte opkwam rond ${actieWerkwoord}. Waar was je, wat was er aan de hand?
                        </p>
                        
                        ${top3Situaties.length > 0 ? `
                            <div style="margin-bottom: 16px; padding: 12px; background: #f8fafc; border-radius: 8px;">
                                <label style="font-size: 14px; font-weight: 700; color: #64748b; display: block; margin-bottom: 8px;">Tik op een situatie uit je Top 3 als startpunt:</label>
                                <div class="chip-grid">
                                    ${top3Situaties.map(sit => `<button type="button" class="gschema-chip gs-top3-fill" data-val="${escapeHtml(sit)}" style="cursor:pointer;">${escapeHtml(sit)}</button>`).join('')}
                                </div>
                            </div>
                        ` : ''}

                        <div class="form-group" style="margin-bottom: 0;">
                            <textarea class="gschema-textarea" id="gs-input-gebeurtenis" placeholder="Bijv. Vrijdagmiddag na het werk zat ik alleen op de bank...">${escapeHtml(formData.gebeurtenis)}</textarea>
                        </div>
                    </div>

                    <div class="stagger-3" style="display: flex; justify-content: space-between;">
                        <button type="button" class="btn-secondary prev-step" data-prev="gs-step-demo" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Vorige</button>
                        <button type="button" class="btn-primary next-step" id="btn-next-1" data-next="gs-step-2" ${!formData.gebeurtenis.trim() ? 'disabled' : ''} style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px; transition: all 0.2s;">Volgende: Gedachte &rarr;</button>
                    </div>
                </section>

                <!-- STAP 2: G2 GEDACHTE -->
                <section class="wizard-step" id="gs-step-2" style="display: none;">
                    <div class="stagger-1" style="margin-bottom: 24px;">
                        <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #8b5cf6; text-transform: uppercase; letter-spacing: 0.5px;">Stap 2 van 7</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">De Risicogedachte (G2)</h2>
                    </div>

                    <div class="stagger-2 info-block info-block-border-purple">
                        <p class="form-hint" style="margin-top: 0;">Welke gedachte kwam er in dat moment bij je op? Bijvoorbeeld iets als <em>"Ik lust wel een biertje"</em>, <em>"Ik wil rust"</em> of <em>"Eén keer kan geen kwaad"</em>.</p>
                        <div class="form-group" style="margin-bottom: 0;">
                            <textarea class="gschema-textarea" id="gs-input-gedachte" placeholder="Bijv. Ik lust wel een biertje / ik wil even rust...">${escapeHtml(formData.gedachte)}</textarea>
                        </div>
                    </div>

                    <div class="stagger-3" style="display: flex; justify-content: space-between;">
                        <button type="button" class="btn-secondary prev-step" data-prev="gs-step-1" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Vorige</button>
                        <button type="button" class="btn-primary next-step" id="btn-next-2" data-next="gs-step-3" ${!formData.gedachte.trim() ? 'disabled' : ''} style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px; transition: all 0.2s;">Volgende: Gevoel &rarr;</button>
                    </div>
                </section>

                <!-- STAP 3: G3 GEVOEL (EXACT 1 EMOTIE) -->
                <section class="wizard-step" id="gs-step-3" style="display: none;">
                    <div class="stagger-1" style="margin-bottom: 24px;">
                        <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #ec4899; text-transform: uppercase; letter-spacing: 0.5px;">Stap 3 van 7</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Gevoel bij deze gedachte (G3)</h2>
                    </div>

                    <div class="stagger-2 info-block" style="border-left-color: #ec4899;">
                        <label style="font-size: 14px; font-weight: 700; color: #1e293b; display: block; margin-bottom: 10px;">
                            Kies 1 gevoel dat het beste past bij deze gedachte:
                        </label>
                        <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px;" id="gevoel-chips-voor">
                            ${emotieOpties.map(em => {
                                const sel = formData.gevoelEmoji === em.id ? 'selected' : '';
                                return `<button type="button" class="gs-choice-chip ${sel}" data-em="${escapeHtml(em.id)}">${escapeHtml(em.label)}</button>`;
                            }).join('')}
                        </div>

                        <div class="form-group" style="margin-bottom: 0;">
                            <label style="font-size: 13px; font-weight: 700; color: #475569; display: block; margin-bottom: 6px;">Korte toelichting (optioneel):</label>
                            <textarea class="gschema-textarea" style="min-height: 76px;" id="gs-input-gevoel" placeholder="Bijv. Onrust in mijn lijf, sterke trek...">${escapeHtml(formData.gevoel)}</textarea>
                        </div>
                    </div>

                    <div class="stagger-3" style="display: flex; justify-content: space-between;">
                        <button type="button" class="btn-secondary prev-step" data-prev="gs-step-2" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Vorige</button>
                        <button type="button" class="btn-primary next-step" id="btn-next-3" data-next="gs-step-4" ${!formData.gevoelEmoji ? 'disabled' : ''} style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px; transition: all 0.2s;">Volgende: Gedrag (G4) &rarr;</button>
                    </div>
                </section>

                <!-- STAP 4: GEDRAG (G4) - EFFECT VAN DIT GEVOEL OP GEBRUIK -->
                <section class="wizard-step" id="gs-step-4" style="display: none;">
                    <div class="stagger-1" style="margin-bottom: 24px;">
                        <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #f59e0b; text-transform: uppercase; letter-spacing: 0.5px;">Stap 4 van 7</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Gedrag (G4)</h2>
                    </div>

                    <div class="stagger-2 info-block info-block-border-orange">
                        <label id="gs-kans-voor-vraag" style="font-size: 15px; font-weight: 700; color: #1e293b; display: block; margin-bottom: 12px;">
                            Wat is het effect van dit ${escapeHtml(getGevoelBijvoeglijk(formData.gevoelEmoji))} gevoel op het ${actieZelfstandig}?
                        </label>
                        <div id="kans-voor-options">
                            ${effectOpties.map(opt => {
                                const sel = formData.kansVoor === opt.id ? 'selected' : '';
                                return `<button type="button" class="gs-option-btn ${sel}" data-kans="${opt.id}">${opt.label}</button>`;
                            }).join('')}
                        </div>

                        <div class="form-group" style="margin-top: 16px; margin-bottom: 0;">
                            <label style="font-size: 13px; font-weight: 700; color: #475569; display: block; margin-bottom: 6px;">Wat deed je of had je de neiging te doen? (optioneel)</label>
                            <textarea class="gschema-textarea" style="min-height: 76px;" id="gs-input-gedrag" placeholder="Bijv. Alvast een glas pakken of langs de winkel lopen...">${escapeHtml(formData.gedrag)}</textarea>
                        </div>
                    </div>

                    <div class="stagger-3" style="display: flex; justify-content: space-between;">
                        <button type="button" class="btn-secondary prev-step" data-prev="gs-step-3" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Vorige</button>
                        <button type="button" class="btn-primary next-step" id="btn-next-4" data-next="gs-step-5" style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">Volgende: Motiverende gedachte &rarr;</button>
                    </div>
                </section>

                <!-- STAP 5: MOTIVERENDE GEDACHTE -->
                <section class="wizard-step" id="gs-step-5" style="display: none;">
                    <div class="stagger-1" style="margin-bottom: 24px;">
                        <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #10b981; text-transform: uppercase; letter-spacing: 0.5px;">Stap 5 van 7</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Motiverende gedachte</h2>
                    </div>

                    <div class="stagger-2 info-block info-block-border-green">
                        <div id="gs-display-gedachte-container" style="background: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #2563eb; padding: 12px 16px; border-radius: 8px; margin-bottom: 18px; display: none;">
                            <span style="font-size: 11px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 4px;">Jouw risicogedachte (G2):</span>
                            <p id="gs-display-gedachte-text" style="margin: 0; font-size: 15px; font-weight: 700; color: #1e293b; font-style: italic;"></p>
                        </div>

                        <div class="form-group" style="margin-bottom: 0;">
                            <label style="font-size: 14px; font-weight: 700; color: #1e293b; display: block; margin-bottom: 8px;">
                                Formuleer een motiverende gedachte die jou helpt bij je doel:
                            </label>
                            <textarea class="gschema-textarea" id="gs-input-alternatief" placeholder="Bijv. Ik kies nu voor rust zonder te ${actieWerkwoord}, zodat ik morgen trots ben...">${escapeHtml(formData.alternatief)}</textarea>

                            <div style="margin-top: 12px;">
                                <span style="font-size: 12px; font-weight: 700; color: #64748b; display: block; margin-bottom: 6px;">Tik op een voorbeeld om over te nemen:</span>
                                ${motiverendeVoorbeelden.map(vb => `<button type="button" class="gs-prompt-card gs-fill-alt" data-alt="${escapeHtml(vb)}">💡 “${escapeHtml(vb)}”</button>`).join('')}
                            </div>
                        </div>
                    </div>

                    <div class="stagger-3" style="display: flex; justify-content: space-between;">
                        <button type="button" class="btn-secondary prev-step" data-prev="gs-step-4" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Vorige</button>
                        <button type="button" class="btn-primary next-step" id="btn-next-5" data-next="gs-step-6" ${!formData.alternatief.trim() ? 'disabled' : ''} style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px; transition: all 0.2s;">Volgende: Gevoel nu &rarr;</button>
                    </div>
                </section>

                <!-- STAP 6: GEVOEL BIJ MOTIVERENDE GEDACHTE (EXACT 1 EMOTIE) -->
                <section class="wizard-step" id="gs-step-6" style="display: none;">
                    <div class="stagger-1" style="margin-bottom: 24px;">
                        <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #10b981; text-transform: uppercase; letter-spacing: 0.5px;">Stap 6 van 7</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Gevoel bij deze gedachte</h2>
                    </div>

                    <div class="stagger-2 info-block info-block-border-green">
                        <label style="font-size: 14px; font-weight: 700; color: #1e293b; display: block; margin-bottom: 10px;">
                            Kies 1 gevoel dat je nu merkt bij deze motiverende gedachte:
                        </label>
                        <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px;" id="gevoel-chips-na">
                            ${emotieOpties.map(em => {
                                const sel = formData.altGevoelEmoji === em.id ? 'selected' : '';
                                return `<button type="button" class="gs-choice-chip alt-chip ${sel}" data-em="${escapeHtml(em.id)}">${escapeHtml(em.label)}</button>`;
                            }).join('')}
                        </div>

                        <div class="form-group" style="margin-bottom: 0;">
                            <label style="font-size: 13px; font-weight: 700; color: #475569; display: block; margin-bottom: 6px;">Korte toelichting (optioneel):</label>
                            <textarea class="gschema-textarea" style="min-height: 76px;" id="gs-input-alt-gevoel" placeholder="Bijv. Rustiger, meer ruimte en vertrouwen...">${escapeHtml(formData.altGevoel)}</textarea>
                        </div>
                    </div>

                    <div class="stagger-3" style="display: flex; justify-content: space-between;">
                        <button type="button" class="btn-secondary prev-step" data-prev="gs-step-5" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Vorige</button>
                        <button type="button" class="btn-primary next-step" id="btn-next-6" data-next="gs-step-7" ${!formData.altGevoelEmoji ? 'disabled' : ''} style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px; transition: all 0.2s;">Volgende: Effect op ${actieZelfstandig} &rarr;</button>
                    </div>
                </section>

                <!-- STAP 7: EFFECT VAN DIT GEVOEL OP GEBRUIK NU -->
                <section class="wizard-step" id="gs-step-7" style="display: none;">
                    <div class="stagger-1" style="margin-bottom: 24px;">
                        <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #2563eb; text-transform: uppercase; letter-spacing: 0.5px;">Stap 7 van 7</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Effect op ${actieZelfstandig} nu</h2>
                    </div>

                    <div class="stagger-2 info-block info-block-border-blue">
                        <label id="gs-kans-na-vraag" style="font-size: 15px; font-weight: 700; color: #1e293b; display: block; margin-bottom: 12px;">
                            Wat is het effect van dit ${escapeHtml(getGevoelBijvoeglijk(formData.altGevoelEmoji))} gevoel op het ${actieZelfstandig}?
                        </label>
                        <div id="kans-na-options">
                            ${effectOpties.map(opt => {
                                const sel = formData.kansNa === opt.id ? 'selected' : '';
                                return `<button type="button" class="gs-option-btn gs-kans-na-btn ${sel}" data-kans="${opt.id}">${opt.label}</button>`;
                            }).join('')}
                        </div>

                        <div class="form-group" style="margin-top: 16px; margin-bottom: 0;">
                            <label style="font-size: 13px; font-weight: 700; color: #475569; display: block; margin-bottom: 6px;">Welke stap of actie kies je hierna? (optioneel)</label>
                            <textarea class="gschema-textarea" style="min-height: 76px;" id="gs-input-alt-gedrag" placeholder="Bijv. Een glas water pakken, even buiten lopen of iets anders gaan doen...">${escapeHtml(formData.altGedrag)}</textarea>
                        </div>
                    </div>

                    <div class="stagger-3" style="display: flex; justify-content: space-between;">
                        <button type="button" class="btn-secondary prev-step" data-prev="gs-step-6" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Vorige</button>
                        <button type="button" class="btn-primary" id="btn-finish-schema" ${!formData.alternatief.trim() ? 'disabled' : ''} style="background-color: #10b981; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px; transition: all 0.2s;">Schema Opslaan & Afronden 🎉</button>
                    </div>
                </section>

                <!-- STAP 8: SUCCES -->
                <section class="wizard-step" id="gs-step-8" style="display: none;">
                    <div style="max-width: 600px; margin: 40px auto; padding: 32px; text-align: center; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                        <div class="stagger-1">
                            <div style="font-size: 64px; margin-bottom: 16px;">💭</div>
                            <h2 style="font-size: 24px; color: #1e293b; margin-bottom: 12px;">G-schema Voltooid!</h2>
                            <p style="font-size: 16px; color: #334155; line-height: 1.6; margin-bottom: 32px;">
                                Mooi werk! Je hebt onderzocht welk gevoel je risicogedachte oproept en wat het effect van een motiverende gedachte en het bijbehorende gevoel is op ${actieZelfstandig}.
                            </p>
                        </div>
                        <div class="stagger-2">
                            <button type="button" id="btn-back-dashboard-final" style="background-color: #2563eb; color: white; border: none; padding: 14px 32px; border-radius: 8px; font-weight: 700; cursor: pointer; font-size: 15px; transition: background 0.2s;">
                                Terug naar overzicht
                            </button>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    `;

    const pageContainer = container.querySelector('.gschema-container');

    function syncAllButtons() {
        setButtonEnabled(pageContainer.querySelector('#btn-start-eigen-schema'), hasViewedScenario2);
        setButtonEnabled(pageContainer.querySelector('#btn-next-1'), Boolean(pageContainer.querySelector('#gs-input-gebeurtenis')?.value.trim()));
        setButtonEnabled(pageContainer.querySelector('#btn-next-2'), Boolean(pageContainer.querySelector('#gs-input-gedachte')?.value.trim()));
        setButtonEnabled(pageContainer.querySelector('#btn-next-3'), Boolean(formData.gevoelEmoji));
        const hasAlt = Boolean(pageContainer.querySelector('#gs-input-alternatief')?.value.trim());
        setButtonEnabled(pageContainer.querySelector('#btn-next-5'), hasAlt);
        setButtonEnabled(pageContainer.querySelector('#btn-next-6'), Boolean(formData.altGevoelEmoji));
        setButtonEnabled(pageContainer.querySelector('#btn-finish-schema'), hasAlt);
    }

    function updateEffectVragen() {
        const vraagVoor = pageContainer.querySelector('#gs-kans-voor-vraag');
        if (vraagVoor) {
            const bvv = getGevoelBijvoeglijk(formData.gevoelEmoji);
            vraagVoor.textContent = `Wat is het effect van dit ${bvv} gevoel op het ${actieZelfstandig}?`;
        }

        const vraagNa = pageContainer.querySelector('#gs-kans-na-vraag');
        if (vraagNa) {
            const bvn = getGevoelBijvoeglijk(formData.altGevoelEmoji);
            vraagNa.textContent = `Wat is het effect van dit ${bvn} gevoel op het ${actieZelfstandig}?`;
        }
    }

    syncAllButtons();
    updateEffectVragen();

    function playDemoScenario(scenarioNum) {
        const btn1 = pageContainer.querySelector('#btn-scenario-1');
        const btn2 = pageContainer.querySelector('#btn-scenario-2');
        const box = pageContainer.querySelector('#demo-chain-box');

        if (!btn1 || !btn2 || !box) return;

        if (scenarioNum === 1) {
            btn1.classList.add('active');
            btn2.classList.remove('active');
            box.classList.remove('theme-green');
            box.classList.add('theme-red');
        } else {
            btn2.classList.add('active');
            btn1.classList.remove('active');
            box.classList.remove('theme-red');
            box.classList.add('theme-green');

            hasViewedScenario2 = true;
            syncAllButtons();
        }

        if (renderTimeout) clearTimeout(renderTimeout);

        box.innerHTML = '';
        const items = demoData[scenarioNum];
        let currentIndex = 0;

        function appendNextItem() {
            if (currentIndex < items.length) {
                const item = items[currentIndex];
                const row = document.createElement('div');
                row.className = `chain-row ${item.neutral ? 'is-neutral' : ''}`;
                row.innerHTML = `
                    <div class="chain-badge">${item.badge}</div>
                    <div class="chain-content">
                        <h5>${item.title}</h5>
                        <p>${item.text}</p>
                    </div>
                `;
                box.appendChild(row);
                currentIndex++;

                renderTimeout = setTimeout(appendNextItem, 1200);
            }
        }
        appendNextItem();
    }

    if (pageContainer) {
        pageContainer.addEventListener('input', (e) => {
            if (['gs-input-gebeurtenis', 'gs-input-gedachte', 'gs-input-alternatief'].includes(e.target.id)) {
                syncAllButtons();
            }
        });

        pageContainer.addEventListener('click', (e) => {
            const nextBtn = e.target.closest('.next-step');
            if (nextBtn && !nextBtn.disabled) {
                showStep(nextBtn.getAttribute('data-next'));
                return;
            }
            const prevBtn = e.target.closest('.prev-step');
            if (prevBtn) {
                showStep(prevBtn.getAttribute('data-prev'));
                return;
            }

            const demoBtn = e.target.closest('.demo-btn');
            if (demoBtn) {
                playDemoScenario(parseInt(demoBtn.getAttribute('data-scenario'), 10));
                return;
            }

            const top3Fill = e.target.closest('.gs-top3-fill');
            if (top3Fill) {
                const ta = pageContainer.querySelector('#gs-input-gebeurtenis');
                if (ta) {
                    ta.value = top3Fill.getAttribute('data-val') || '';
                    ta.dispatchEvent(new Event('input', { bubbles: true }));
                }
                return;
            }

            const chipVoor = e.target.closest('#gevoel-chips-voor .gs-choice-chip');
            if (chipVoor) {
                const em = chipVoor.getAttribute('data-em');
                formData.gevoelEmoji = em;
                pageContainer.querySelectorAll('#gevoel-chips-voor .gs-choice-chip').forEach(b => b.classList.remove('selected'));
                chipVoor.classList.add('selected');
                syncAllButtons();
                updateEffectVragen();
                return;
            }

            const kansVoorBtn = e.target.closest('#kans-voor-options .gs-option-btn');
            if (kansVoorBtn) {
                formData.kansVoor = kansVoorBtn.getAttribute('data-kans');
                pageContainer.querySelectorAll('#kans-voor-options .gs-option-btn').forEach(b => b.classList.remove('selected'));
                kansVoorBtn.classList.add('selected');
                return;
            }

            const fillAltBtn = e.target.closest('.gs-fill-alt');
            if (fillAltBtn) {
                const ta = pageContainer.querySelector('#gs-input-alternatief');
                if (ta) {
                    ta.value = fillAltBtn.getAttribute('data-alt') || '';
                    ta.dispatchEvent(new Event('input', { bubbles: true }));
                }
                return;
            }

            const chipNa = e.target.closest('#gevoel-chips-na .alt-chip');
            if (chipNa) {
                const em = chipNa.getAttribute('data-em');
                formData.altGevoelEmoji = em;
                pageContainer.querySelectorAll('#gevoel-chips-na .alt-chip').forEach(b => b.classList.remove('selected'));
                chipNa.classList.add('selected');
                syncAllButtons();
                updateEffectVragen();
                return;
            }

            const kansNaBtn = e.target.closest('#kans-na-options .gs-kans-na-btn');
            if (kansNaBtn) {
                formData.kansNa = kansNaBtn.getAttribute('data-kans');
                pageContainer.querySelectorAll('#kans-na-options .gs-kans-na-btn').forEach(b => b.classList.remove('selected'));
                kansNaBtn.classList.add('selected');
                return;
            }

            const finishBtn = e.target.closest('#btn-finish-schema');
            if (finishBtn && !finishBtn.disabled) {
                const gevoelTekst = document.getElementById('gs-input-gevoel')?.value.trim() || '';
                const gevoelSamenvatting = [formData.gevoelEmoji, ...(gevoelTekst ? [gevoelTekst] : [])].filter(Boolean).join(' — ');

                const altGevoelTekst = document.getElementById('gs-input-alt-gevoel')?.value.trim() || '';
                const altGevoelSamenvatting = [formData.altGevoelEmoji, ...(altGevoelTekst ? [altGevoelTekst] : [])].filter(Boolean).join(' — ');

                formData = {
                    ...formData,
                    gebeurtenis: document.getElementById('gs-input-gebeurtenis')?.value || '',
                    gedachte: document.getElementById('gs-input-gedachte')?.value || '',
                    gevoel: gevoelSamenvatting,
                    gedrag: document.getElementById('gs-input-gedrag')?.value || '',
                    alternatief: document.getElementById('gs-input-alternatief')?.value || '',
                    altGevoel: altGevoelSamenvatting,
                    altGedrag: document.getElementById('gs-input-alt-gedrag')?.value || ''
                };
                localStorage.setItem(storageKey, JSON.stringify(formData));

                triggerConfetti();
                showStep('gs-step-8');
                return;
            }

            const dashBtn = e.target.closest('#btn-back-dashboard-final');
            if (dashBtn) {
                if (onComplete) onComplete();
                return;
            }
        });
    }

    function showStep(stepId) {
        window.scrollTo(0, 0);

        const steps = container.querySelectorAll('.wizard-step');
        steps.forEach(step => {
            step.style.display = 'none';
            step.classList.remove('active');
        });

        const targetStep = container.querySelector(`#${stepId}`);
        if (targetStep) {
            targetStep.style.display = 'block';
            targetStep.classList.add('active');

            if (stepId === 'gs-step-demo') {
                const activeBtn = targetStep.querySelector('.demo-btn.active');
                playDemoScenario(activeBtn ? parseInt(activeBtn.getAttribute('data-scenario'), 10) : 1);
            } else {
                if (renderTimeout) clearTimeout(renderTimeout);
            }

            if (stepId === 'gs-step-4' || stepId === 'gs-step-7') {
                updateEffectVragen();
            }

            if (stepId === 'gs-step-5') {
                const gedachteVal = document.getElementById('gs-input-gedachte')?.value || '';
                const displayEl = document.getElementById('gs-display-gedachte-text');
                const containerEl = document.getElementById('gs-display-gedachte-container');
                if (displayEl && containerEl) {
                    if (gedachteVal.trim()) {
                        displayEl.textContent = `“${gedachteVal}”`;
                        containerEl.style.display = 'block';
                    } else {
                        containerEl.style.display = 'none';
                    }
                }
            }
        }

        const progressBarContainer = container.querySelector('.progress-bar-container');
        const progressBar = container.querySelector('#gs-progress-bar');

        if (stepId === 'gs-step-8') {
            if (progressBarContainer) progressBarContainer.style.display = 'none';
        } else {
            if (progressBarContainer) progressBarContainer.style.display = 'block';
            if (progressBar) {
                const widths = {
                    'gs-step-0': '12%',
                    'gs-step-demo': '23%',
                    'gs-step-1': '36%',
                    'gs-step-2': '50%',
                    'gs-step-3': '64%',
                    'gs-step-4': '76%',
                    'gs-step-5': '88%',
                    'gs-step-6': '94%',
                    'gs-step-7': '100%'
                };
                progressBar.style.width = widths[stepId] || '12%';
            }
        }
    }
}