// src/components/modules/helpende-gedachten/helpende-gedachten.js

function loadCSS() {
    const cssUrl = new URL('./helpende-gedachten.css', import.meta.url).href;
    if (!document.querySelector(`link[href="${cssUrl}"]`)) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = cssUrl;
        document.head.appendChild(link);
    }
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

export function renderHelpendeGedachtenModule(containerElement, onComplete) {
    loadCSS();
    window.scrollTo(0, 0);

    const container = containerElement || document.getElementById('app-content');
    if (!container) return;

    let isExtraRisicoOpen = false;
    let activeKoppelIndex = 0;

    const actiefTraject = localStorage.getItem('actieveVerslaving') || 'alcohol';
    const storageKey = `arminius_module_helpende_gedachten_data_${actiefTraject}`;
    const savedDataStr = localStorage.getItem(storageKey);

    let savedRisicogedachten = [];
    let gekoppeldeGedachten = {};

    if (savedDataStr) {
        try {
            const savedData = JSON.parse(savedDataStr);
            savedRisicogedachten = savedData.risicogedachten || [];
            gekoppeldeGedachten = savedData.gekoppeldeGedachten || {};
        } catch (e) {}
    }

    const standaardRisico = [
        { text: "Ik heb vandaag zo hard gewerkt, dit heb ik nu wel verdiend", icon: "🏆" },
        { text: "Morgen stop ik echt definitief, vandaag maakt niet meer uit", icon: "📅" },
        { text: "Ik ben al even gestopt, dus af en toe eentje moet nu wel kunnen", icon: "⚖️" },
        { text: "Iedereen doet gezellig mee, ik val zo buiten de boot als ik weiger", icon: "🍻" },
        { text: "De trek is nu zo sterk, ik kan me er toch niet tegen verzetten", icon: "🌊" }
    ];

    const extraRisico = [
        { text: "Ik voel me zo rot, dit is de enige manier om de pijn even niet te voelen", icon: "🌧️" },
        { text: "Het heeft toch geen zin meer, ik heb het nu toch al verpest", icon: "📉" },
        { text: "Ik ben veel vlotter en praat veel makkelijker als ik iets op heb", icon: "💬" },
        { text: "Ik kan het prima onder controle houden, ik bepaal zelf wel wat ik doe", icon: "👑" },
        { text: "Zonder dit voelt het leven gewoon veel te zwaar en lastig", icon: "🧱" },
        { text: "Niemand anders komt erachter als ik het stiekem doe", icon: "🕵️" },
        { text: "Ik heb nou eenmaal de middelen of het geld ervoor, dus waarom niet?", icon: "💰" },
        { text: "Ik presteer of focus gewoon een stuk beter met een beetje hulp", icon: "⚡" }
    ];

    const standaardHelpend = [
        "Trek is als een golf, het ebt vanzelf weer weg",
        "Als ik nu toegeef, begint de ellende weer van voor af aan",
        "Mijn lange termijn doel is veel belangrijker dan deze korte termijn drang",
        "Ik ben sterker dan deze tijdelijke gedachte",
        "Ik hoef me niet schuldig of ongezellig te voelen om 'nee' te zeggen",
        "Toegeven levert me uiteindelijk alleen maar meer stress op",
        "Elke keer dat ik nu niet toegeef, word ik sterker voor de volgende keer",
        "Het is oké om me even rot of gestrest te voelen, dat mag er zijn"
    ];

    const allPredefinedRisico = [...standaardRisico, ...extraRisico].map(i => i.text);

    function escapeHtml(str) {
        return String(str || '').replace(/[&<>'"]/g,
            tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
        );
    }

    container.innerHTML = `
        <div style="padding: 20px;">
            <style>
                .helpend-container .custom-helpend-input,
                .helpend-container .custom-risico-input {
                    font-family: 'Nunito', 'Inter', system-ui, sans-serif !important;
                    font-size: 15.5px !important;
                    font-weight: 600 !important;
                    color: #0f172a !important;
                    background-color: #ffffff !important;
                }
                .helpend-container .custom-helpend-input {
                    width: 100% !important;
                    box-sizing: border-box !important;
                    min-height: 92px !important;
                    padding: 12px 14px !important;
                    border: 1.5px solid #cbd5e1 !important;
                    border-radius: 12px !important;
                    line-height: 1.5 !important;
                }
                .helpend-container .custom-helpend-input:focus {
                    outline: none !important;
                    border-color: #10b981 !important;
                    box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.16) !important;
                }
                .hg-focus-nav {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 8px;
                    margin-bottom: 14px;
                    padding: 10px 12px;
                    background: #f8fafc;
                    border: 1px solid #e2e8f0;
                    border-radius: 12px;
                }
                .hg-focus-pills {
                    display: flex;
                    gap: 6px;
                    flex-wrap: wrap;
                }
                .hg-step-dot {
                    width: 28px;
                    height: 28px;
                    border-radius: 999px;
                    border: 1.5px solid #cbd5e1;
                    background: #ffffff;
                    color: #475569;
                    font-size: 12px;
                    font-weight: 800;
                    cursor: pointer;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                }
                .hg-step-dot.active {
                    border-color: #2563eb;
                    background: #2563eb;
                    color: #ffffff;
                }
                .hg-step-dot.done:not(.active) {
                    border-color: #10b981;
                    background: #ecfdf5;
                    color: #047857;
                }
                .hg-mini-btn {
                    padding: 7px 12px;
                    border-radius: 8px;
                    border: 1px solid #cbd5e1;
                    background: #ffffff;
                    color: #1e293b;
                    font-size: 13px;
                    font-weight: 700;
                    cursor: pointer;
                }
                .hg-mini-btn:disabled {
                    opacity: 0.4;
                    cursor: not-allowed;
                }
            </style>

            <div class="progress-bar-container" style="background: #e2e8f0; height: 6px; border-radius: 3px; margin-bottom: 24px; overflow: hidden; max-width: 700px; margin-left: auto; margin-right: auto;">
                <div class="progress-bar" id="helpend-progress-bar" style="width: 33%; background: #2563eb; height: 100%; transition: width 0.4s ease-out;"></div>
            </div>

            <div class="module-container helpend-container" style="max-width: 700px; margin: 0 auto;">
                
                <!-- STAP 0: INTRODUCTIE -->
                <section class="wizard-step active" id="help-step-intro" style="display: block;">
                    <div style="margin-bottom: 28px;">
                        <span style="font-size: 14px; font-weight: 600; color: #2563eb; text-transform: uppercase; letter-spacing: 0.5px;">Module Introductie</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Helpende Gedachten</h2>
                    </div>

                    <div class="stagger-1 info-block info-block-border-blue">
                        <span style="font-size: 24px; display: block; margin-bottom: 8px;">💭</span>
                        <p style="margin: 0; font-size: 15px; color: #334155; line-height: 1.6;">
                            Op lastige momenten komen er soms smoesjes of risicogedachten op, zoals <em>"Eén keer kan geen kwaad"</em> of <em>"Dit heb ik nu verdiend"</em>.
                        </p>
                    </div>

                    <div class="stagger-2 info-block info-block-border-blue">
                        <span style="font-size: 24px; display: block; margin-bottom: 8px;">🛡️</span>
                        <p style="margin: 0; font-size: 15px; color: #334155; line-height: 1.6;">
                            Je kiest eerst een paar herkenbare valkuilen en koppelt daar rustig, één voor één, een helpende gedachte aan.
                        </p>
                    </div>

                    <div class="stagger-3 button-group" style="display: flex; justify-content: flex-end;">
                        <button type="button" class="btn-primary next-step" data-next="help-step-1" style="background-color: #2563eb; color: white; border: none; padding: 12px 28px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 15px;">Doorgaan naar module &rarr;</button>
                    </div>
                </section>

                <!-- STAP 1: RISICOGEDACHTEN SELECTEREN -->
                <section class="wizard-step" id="help-step-1" style="display: none;">
                    <div class="stagger-1" style="margin-bottom: 20px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
                            <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #ef4444; text-transform: uppercase; letter-spacing: 0.5px;">Stap 1 van 2</span>
                            <span id="hg-selected-counter" style="font-size: 13px; font-weight: 700; color: #475569; background: #f1f5f9; padding: 4px 10px; border-radius: 999px;">0 gekozen</span>
                        </div>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Mijn Valkuilen</h2>
                        <p style="font-size: 15px; color: #475569; margin-top: 6px;">Kies de gedachten die bij jou het meest opspelen.</p>
                    </div>

                    <div class="stagger-2 info-block info-block-border-red">
                        <div class="helpend-chip-group" id="risico-standaard-lijst"></div>
                        <div class="helpend-chip-group" id="extra-risico-box" style="display: none;"></div>

                        <button type="button" class="btn-toggle-extra" id="toggle-extra-risico">+ Meer voorbeelden...</button>

                        <div class="helpend-chip-group" id="risico-custom-lijst"></div>

                        <div class="custom-input-wrapper">
                            <input type="text" id="custom-risico-input" class="custom-risico-input" placeholder="+ Eigen gedachte toevoegen..." />
                            <button type="button" id="add-custom-risico-btn" class="btn-add-custom">Toevoegen</button>
                        </div>
                    </div>

                    <div class="stagger-3 button-group" style="display: flex; justify-content: space-between;">
                        <button type="button" class="btn-secondary prev-step" data-prev="help-step-intro" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Vorige</button>
                        <button type="button" class="btn-primary" id="btn-to-step2" style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">Volgende: Helpende gedachte &rarr;</button>
                    </div>
                </section>

                <!-- STAP 2: ÉÉN VALKUIL TEGELIJK UITWERKEN -->
                <section class="wizard-step" id="help-step-2" style="display: none;">
                    <div class="stagger-1" style="margin-bottom: 18px;">
                        <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #10b981; text-transform: uppercase; letter-spacing: 0.5px;">Stap 2 van 2</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Helpende gedachte kiezen</h2>
                        <p style="font-size: 15px; color: #475569; margin-top: 6px;">Neem de tijd voor één gedachte per keer.</p>
                    </div>

                    <div class="stagger-2" id="koppel-lijst"></div>

                    <div class="stagger-3 button-group" style="display: flex; justify-content: space-between; margin-top: 24px;">
                        <button type="button" class="btn-secondary prev-step" data-prev="help-step-1" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Vorige</button>
                        <button type="button" class="btn-primary" id="finish-module-btn" style="background-color: #10b981; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px; transition: opacity 0.2s;" disabled>Opslaan & Afronden 🎉</button>
                    </div>
                </section>

                <!-- STAP 3: AFRONDING -->
                <section class="wizard-step" id="help-step-3" style="display: none;">
                    <div style="max-width: 600px; margin: 40px auto; padding: 32px; text-align: center; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                        <div class="stagger-1">
                            <div style="font-size: 64px; margin-bottom: 16px;">✨</div>
                            <h2 style="font-size: 24px; color: #1e293b; margin-bottom: 12px;">Module Afgerond!</h2>
                            <p style="font-size: 16px; color: #334155; line-height: 1.6; margin-bottom: 32px;">
                                Je helpende gedachten zijn opgeslagen en staan voor je klaar wanneer je ze nodig hebt.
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

    const pageContainer = container.querySelector('.helpend-container');

    function updateCounter() {
        const counterEl = pageContainer.querySelector('#hg-selected-counter');
        if (counterEl) {
            counterEl.textContent = `${savedRisicogedachten.length} gekozen`;
        }
    }

    function renderRisicoLijsten() {
        const customRisicoItems = savedRisicogedachten.filter(item => !allPredefinedRisico.includes(item));
        const selectedPredefined = [
            ...standaardRisico.filter(item => savedRisicogedachten.includes(item.text)),
            ...extraRisico.filter(item => savedRisicogedachten.includes(item.text))
        ];
        const unselectedStandaard = standaardRisico.filter(item => !savedRisicogedachten.includes(item.text));
        const unselectedExtra = extraRisico.filter(item => !savedRisicogedachten.includes(item.text));

        const visibleList = [...selectedPredefined, ...unselectedStandaard];
        const extraList = unselectedExtra;

        const standaardLijstEl = pageContainer.querySelector('#risico-standaard-lijst');
        if (standaardLijstEl) {
            standaardLijstEl.innerHTML = visibleList.map(item => {
                const isSelected = savedRisicogedachten.includes(item.text);
                return `
                    <button type="button" class="helpend-pill-btn predef-pill ${isSelected ? 'selected' : ''}" data-item="${escapeHtml(item.text)}">
                        <div class="helpend-btn-icon-wrapper">
                            <span>${item.icon}</span>
                            <span>${escapeHtml(item.text)}</span>
                        </div>
                        ${isSelected ? '<span class="helpend-checkmark">✓</span>' : ''}
                    </button>
                `;
            }).join('');
        }

        const extraLijstEl = pageContainer.querySelector('#extra-risico-box');
        if (extraLijstEl) {
            extraLijstEl.innerHTML = extraList.map(item => {
                const isSelected = savedRisicogedachten.includes(item.text);
                return `
                    <button type="button" class="helpend-pill-btn predef-pill ${isSelected ? 'selected' : ''}" data-item="${escapeHtml(item.text)}">
                        <div class="helpend-btn-icon-wrapper">
                            <span>${item.icon}</span>
                            <span>${escapeHtml(item.text)}</span>
                        </div>
                        ${isSelected ? '<span class="helpend-checkmark">✓</span>' : ''}
                    </button>
                `;
            }).join('');
        }

        const toggleBtn = pageContainer.querySelector('#toggle-extra-risico');
        if (toggleBtn) {
            toggleBtn.style.display = extraList.length === 0 ? 'none' : 'inline-block';
        }

        const customLijstEl = pageContainer.querySelector('#risico-custom-lijst');
        if (customLijstEl) {
            customLijstEl.innerHTML = customRisicoItems.map(item => `
                <button type="button" class="helpend-pill-btn custom-pill selected" data-item="${escapeHtml(item)}" title="Klik om te verwijderen">
                    <div class="helpend-btn-icon-wrapper">
                        <span>✏️</span>
                        <span>${escapeHtml(item)}</span>
                    </div>
                    <span class="helpend-checkmark">&times;</span>
                </button>
            `).join('');
        }

        updateCounter();
    }

    function renderKoppelLijst() {
        const koppelEl = pageContainer.querySelector('#koppel-lijst');
        if (!koppelEl) return;

        if (savedRisicogedachten.length === 0) {
            koppelEl.innerHTML = '';
            validateKoppelingen();
            return;
        }

        if (activeKoppelIndex >= savedRisicogedachten.length) {
            activeKoppelIndex = savedRisicogedachten.length - 1;
        }
        if (activeKoppelIndex < 0) activeKoppelIndex = 0;

        const risico = savedRisicogedachten[activeKoppelIndex];
        const currentHelpend = gekoppeldeGedachten[risico] || '';

        const dotsHTML = savedRisicogedachten.map((r, idx) => {
            const isDone = Boolean(gekoppeldeGedachten[r] && gekoppeldeGedachten[r].trim());
            const cls = idx === activeKoppelIndex ? 'active' : (isDone ? 'done' : '');
            return `<button type="button" class="hg-step-dot ${cls}" data-idx="${idx}" title="Gedachte ${idx + 1}">${idx + 1}</button>`;
        }).join('');

        koppelEl.innerHTML = `
            <div class="hg-focus-nav">
                <div class="hg-focus-pills">${dotsHTML}</div>
                <div style="display: flex; gap: 6px;">
                    <button type="button" class="hg-mini-btn" id="hg-prev-item" ${activeKoppelIndex === 0 ? 'disabled' : ''}>&larr;</button>
                    <button type="button" class="hg-mini-btn" id="hg-next-item" ${activeKoppelIndex === savedRisicogedachten.length - 1 ? 'disabled' : ''}>&rarr;</button>
                </div>
            </div>

            <div class="koppel-card">
                <div class="risico-banner">
                    <span>⚠️</span>
                    <span>${escapeHtml(risico)}</span>
                </div>

                <div class="tegen-sectie">
                    <label class="tegen-label">Jouw helpende gedachte (${activeKoppelIndex + 1} van ${savedRisicogedachten.length}):</label>

                    <select class="helpend-template-picker" data-risico="${escapeHtml(risico)}" style="margin-bottom: 10px;">
                        <option value="">💡 Kies een voorbeeld ter inspiratie...</option>
                        ${standaardHelpend.map(h => `<option value="${escapeHtml(h)}">${escapeHtml(h)}</option>`).join('')}
                    </select>

                    <div class="custom-helpend-wrapper" data-risico="${escapeHtml(risico)}">
                        <textarea class="custom-helpend-input" data-risico="${escapeHtml(risico)}" placeholder="Typ of kies hierboven een helpende gedachte...">${escapeHtml(currentHelpend)}</textarea>

                        <div class="save-controls">
                            <span class="save-status" data-risico="${escapeHtml(risico)}">✓ Opgeslagen</span>
                            <button type="button" class="btn-save-custom" data-risico="${escapeHtml(risico)}">Bevestigen</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        validateKoppelingen();
    }

    function validateKoppelingen() {
        const isValid = savedRisicogedachten.length > 0 && savedRisicogedachten.every(r => gekoppeldeGedachten[r] && gekoppeldeGedachten[r].trim() !== "");
        const finishBtn = pageContainer.querySelector('#finish-module-btn');
        if (finishBtn) {
            finishBtn.disabled = !isValid;
            finishBtn.style.opacity = isValid ? '1' : '0.4';
            finishBtn.style.cursor = isValid ? 'pointer' : 'not-allowed';
        }
    }

    renderRisicoLijsten();

    if (pageContainer) {
        pageContainer.addEventListener('click', (e) => {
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

            const toggleExtraBtn = e.target.closest('#toggle-extra-risico');
            if (toggleExtraBtn) {
                isExtraRisicoOpen = !isExtraRisicoOpen;
                const extraBox = pageContainer.querySelector('#extra-risico-box');
                if (extraBox) {
                    extraBox.style.display = isExtraRisicoOpen ? 'flex' : 'none';
                }
                toggleExtraBtn.textContent = isExtraRisicoOpen ? '- Minder voorbeelden...' : '+ Meer voorbeelden...';
                return;
            }

            const risicoChip = e.target.closest('.helpend-pill-btn');
            if (risicoChip) {
                const item = risicoChip.getAttribute('data-item');
                const idx = savedRisicogedachten.indexOf(item);
                if (idx > -1) {
                    savedRisicogedachten.splice(idx, 1);
                    delete gekoppeldeGedachten[item];
                } else {
                    savedRisicogedachten.push(item);
                }
                renderRisicoLijsten();
                return;
            }

            const addCustomBtn = e.target.closest('#add-custom-risico-btn');
            if (addCustomBtn) {
                const inputEl = pageContainer.querySelector('#custom-risico-input');
                const val = inputEl.value.trim();
                if (val && !savedRisicogedachten.includes(val)) {
                    savedRisicogedachten.push(val);
                    inputEl.value = '';
                    renderRisicoLijsten();
                }
                return;
            }

            const btnToStep2 = e.target.closest('#btn-to-step2');
            if (btnToStep2) {
                if (savedRisicogedachten.length === 0) {
                    alert("Selecteer eerst minimaal één gedachte.");
                    return;
                }
                activeKoppelIndex = 0;
                renderKoppelLijst();
                showStep('help-step-2');
                return;
            }

            const dotBtn = e.target.closest('.hg-step-dot');
            if (dotBtn) {
                activeKoppelIndex = parseInt(dotBtn.getAttribute('data-idx'), 10) || 0;
                renderKoppelLijst();
                return;
            }

            if (e.target.closest('#hg-prev-item')) {
                if (activeKoppelIndex > 0) {
                    activeKoppelIndex--;
                    renderKoppelLijst();
                }
                return;
            }

            if (e.target.closest('#hg-next-item')) {
                if (activeKoppelIndex < savedRisicogedachten.length - 1) {
                    activeKoppelIndex++;
                    renderKoppelLijst();
                }
                return;
            }

            const saveCustomBtn = e.target.closest('.btn-save-custom');
            if (saveCustomBtn) {
                const risico = saveCustomBtn.getAttribute('data-risico');
                const textarea = pageContainer.querySelector('.custom-helpend-input');
                const statusText = pageContainer.querySelector('.save-status');

                gekoppeldeGedachten[risico] = textarea ? textarea.value.trim() : '';
                validateKoppelingen();
                renderKoppelLijst();

                const updatedStatus = pageContainer.querySelector('.save-status');
                if (updatedStatus) {
                    updatedStatus.style.opacity = '1';
                    setTimeout(() => {
                        updatedStatus.style.opacity = '0';
                    }, 1800);
                }
                return;
            }

            const finishBtn = e.target.closest('#finish-module-btn');
            if (finishBtn && !finishBtn.disabled) {
                const schoneKoppelingen = {};
                savedRisicogedachten.forEach(r => {
                    if (gekoppeldeGedachten[r]) {
                        schoneKoppelingen[r] = gekoppeldeGedachten[r];
                    }
                });

                const dataToSave = {
                    risicogedachten: savedRisicogedachten,
                    gekoppeldeGedachten: schoneKoppelingen
                };
                localStorage.setItem(storageKey, JSON.stringify(dataToSave));

                triggerConfetti();
                showStep('help-step-3');
                return;
            }

            const dashBtn = e.target.closest('#btn-back-dashboard-final');
            if (dashBtn) {
                if (typeof onComplete === 'function') onComplete();
                return;
            }
        });

        pageContainer.addEventListener('change', (e) => {
            if (e.target.classList.contains('helpend-template-picker')) {
                const risico = e.target.getAttribute('data-risico');
                const val = e.target.value;
                const textarea = pageContainer.querySelector('.custom-helpend-input');

                if (val !== "") {
                    if (textarea) textarea.value = val;
                    gekoppeldeGedachten[risico] = val;
                    validateKoppelingen();
                    e.target.value = "";
                }
            }
        });

        pageContainer.addEventListener('input', (e) => {
            if (e.target.classList.contains('custom-helpend-input')) {
                const risico = e.target.getAttribute('data-risico');
                gekoppeldeGedachten[risico] = e.target.value;
                validateKoppelingen();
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
        }

        const progressBarContainer = container.querySelector('.progress-bar-container');
        const progressBar = container.querySelector('#helpend-progress-bar');

        if (stepId === 'help-step-3') {
            if (progressBarContainer) progressBarContainer.style.display = 'none';
        } else {
            if (progressBarContainer) progressBarContainer.style.display = 'block';
            if (progressBar) {
                if (stepId === 'help-step-intro') progressBar.style.width = '33%';
                else if (stepId === 'help-step-1') progressBar.style.width = '66%';
                else if (stepId === 'help-step-2') progressBar.style.width = '100%';
            }
        }
    }
}