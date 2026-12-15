// src/components/modules/hulp/hulp.js

function loadCSS() {
    const cssUrl = new URL('./hulp.css', import.meta.url).href;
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

export function renderHulpModule(containerElement, onComplete) {
    loadCSS();
    window.scrollTo(0, 0);

    const container = containerElement || document.getElementById('app-content');
    if (!container) return;

    const actiefTraject = localStorage.getItem('actieveVerslaving') || 'alcohol';
    // Stappen:
    // 0: Introductie
    // 1: De Huisarts
    // 2: Ambulante behandeling
    // 3: Medische Detox
    // 4: Klinische opname & Medicatie
    // 5: Anoniem contact
    // 6: Afronding
    let currentStepIndex = 0;

    const tekstMap = {
        'alcohol': { middel: 'alcohol', infolijn: 'Alcohol Infolijn (0900-1995)' },
        'cannabis': { middel: 'drugs', infolijn: 'Drugs Infolijn (0900-1995)' },
        'cocaine': { middel: 'drugs', infolijn: 'Drugs Infolijn (0900-1995)' },
        'gokken': { middel: 'gokken', infolijn: 'Gokken Infolijn (0900-2121034)' }
    };
    const tData = tekstMap[actiefTraject] || tekstMap['alcohol'];
    const isAlcohol = actiefTraject === 'alcohol';

    container.innerHTML = `
        <div style="padding: 20px;">
            <div class="progress-bar-container" style="background: #e2e8f0; height: 6px; border-radius: 3px; margin-bottom: 24px; overflow: hidden; max-width: 700px; margin-left: auto; margin-right: auto;">
                <div class="progress-bar" id="hu-progress-bar" style="width: 16%; background: #2563eb; height: 100%; transition: width 0.4s ease-out;"></div>
            </div>
            
            <div class="module-container hulp-container" style="max-width: 700px; margin: 0 auto;">
                <div style="margin-bottom: 24px;" id="hu-main-header">
                    <span style="font-size: 14px; font-weight: 600; color: #2563eb; text-transform: uppercase; letter-spacing: 0.5px;">Omgeving & Steun</span>
                    <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;" id="hu-header-title">Hulp inschakelen</h2>
                </div>

                <div id="hu-page-content"></div>
            </div>
        </div>
    `;

    const pageContent = container.querySelector('#hu-page-content');
    const progressBar = container.querySelector('#hu-progress-bar');
    const headerTitle = container.querySelector('#hu-header-title');
    const headerWrapper = container.querySelector('#hu-main-header');
    const progressWrapper = container.querySelector('.progress-bar-container');

    function renderStep(preserveScroll = false) {
        const scrollY = window.scrollY;

        headerWrapper.style.display = (currentStepIndex === 6) ? 'none' : 'block';
        if (progressWrapper) {
            progressWrapper.style.display = (currentStepIndex === 6) ? 'none' : 'block';
        }

        if (progressBar) {
            const widths = {
                0: '16%',
                1: '33%',
                2: '50%',
                3: '67%',
                4: '84%',
                5: '100%'
            };
            progressBar.style.width = widths[currentStepIndex] || '16%';
        }

        let html = '';

        if (currentStepIndex === 0) {
            headerTitle.textContent = "Professionele hulp inschakelen";
            html = `
                <div style="display: flex; flex-direction: column; gap: 14px; margin-bottom: 24px;">
                    <div class="stagger-1 info-block info-block-border-blue" style="margin-bottom: 0;">
                        <h3 style="color: #0f172a; font-size: 17px; margin: 0 0 8px 0;">🤝 Extra steun is geen zwakte</h3>
                        <p style="margin: 0; font-size: 15px; color: #334155; line-height: 1.55;">
                            Lukt het alleen of met de app nog niet genoeg, of wil je een stok achter de deur? Hulp vragen is een praktische stap vooruit.
                        </p>
                    </div>

                    <div class="stagger-2 info-block info-block-border-green" style="margin-bottom: 0;">
                        <h3 style="color: #0f172a; font-size: 17px; margin: 0 0 8px 0;">🗺️ Kort overzicht van de route</h3>
                        <p style="margin: 0; font-size: 15px; color: #334155; line-height: 1.55;">
                            We lopen kort langs de huisarts, behandelvormen en anonieme contactopties, zodat je weet wat er bestaat.
                        </p>
                    </div>
                </div>

                <div class="stagger-3 button-group" style="display: flex; justify-content: flex-end;">
                    <button type="button" id="btn-volgende" style="background-color: #2563eb; color: white; border: none; padding: 12px 28px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 15px;">
                        De huisarts &rarr;
                    </button>
                </div>
            `;
        }
        else if (currentStepIndex === 1) {
            headerTitle.textContent = "De voordeur: de huisarts";
            html = `
                <div class="stagger-1" style="margin-bottom: 18px;">
                    <span style="font-size: 13px; font-weight: 600; color: #f59e0b; text-transform: uppercase; letter-spacing: 0.5px;">Stap 1 van 5</span>
                </div>

                <div class="stagger-2 info-block info-block-border-orange" style="margin-bottom: 14px;">
                    <p style="margin: 0 0 12px 0; font-size: 14.5px; color: #334155; line-height: 1.55;">
                        Gespecialiseerde hulp loopt meestal via de huisarts. Die heeft een strikt <strong>medisch beroepsgeheim</strong>.
                    </p>
                    <p style="margin: 0; font-size: 14.5px; color: #334155; line-height: 1.55;">
                        <strong>Wees eerlijk</strong> over wat en hoeveel je gebruikt — alleen met een realistisch beeld kan de juiste inschatting worden gemaakt.
                    </p>
                </div>

                <div class="stagger-3 info-block info-block-border-blue" style="margin-bottom: 24px;">
                    <h4 style="margin: 0 0 6px 0; color: #1e293b; font-size: 15.5px;">Eerst rust in het gebruik</h4>
                    <p style="margin: 0; font-size: 14px; color: #475569; line-height: 1.55;">
                        Bij meespelende klachten wordt vaak eerst gewerkt aan het verminderen of stoppen van het gebruik, zodat andere behandeling daarna beter kan landen.
                    </p>
                </div>

                <div class="stagger-4 button-group" style="display: flex; justify-content: space-between;">
                    <button type="button" id="btn-vorige" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">
                        &larr; Vorige
                    </button>
                    <button type="button" id="btn-volgende" style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">
                        Ambulante zorg &rarr;
                    </button>
                </div>
            `;
        }
        else if (currentStepIndex === 2) {
            headerTitle.textContent = "Ambulante behandeling";
            html = `
                <div class="stagger-1" style="margin-bottom: 18px;">
                    <span style="font-size: 13px; font-weight: 600; color: #10b981; text-transform: uppercase; letter-spacing: 0.5px;">Stap 2 van 5</span>
                </div>

                <div class="stagger-2 info-block info-block-border-green" style="margin-bottom: 24px;">
                    <h4 style="margin: 0 0 8px 0; color: #1e293b; font-size: 17px;">Afspraken op locatie, thuis verder oefenen</h4>
                    <p style="margin: 0 0 12px 0; font-size: 14.5px; color: #475569; line-height: 1.55;">
                        Je komt op vaste momenten langs op locatie voor gesprekken en oefent de overige dagen zelfstandig thuis — vaak met <strong>Cognitieve Gedragstherapie (CGT)</strong> rond risicosituaties, trek en helpende gedachten.
                    </p>
                    <p style="margin: 0; font-size: 14px; color: #64748b; line-height: 1.55;">
                        De duur verschilt per persoon en hangt af van wat er nodig is om je doel vast te houden.
                    </p>
                </div>

                <div class="stagger-3 button-group" style="display: flex; justify-content: space-between;">
                    <button type="button" id="btn-vorige" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">
                        &larr; Vorige
                    </button>
                    <button type="button" id="btn-volgende" style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">
                        Medische detox &rarr;
                    </button>
                </div>
            `;
        }
        else if (currentStepIndex === 3) {
            headerTitle.textContent = "Medische detox";
            html = `
                <div class="stagger-1" style="margin-bottom: 18px;">
                    <span style="font-size: 13px; font-weight: 600; color: #10b981; text-transform: uppercase; letter-spacing: 0.5px;">Stap 3 van 5</span>
                </div>

                <div class="stagger-2 info-block info-block-border-blue" style="margin-bottom: 14px;">
                    <h4 style="margin: 0 0 8px 0; color: #1e293b; font-size: 17px;">Veilig ontgiften onder toezicht</h4>
                    <p style="margin: 0; font-size: 14.5px; color: #475569; line-height: 1.55;">
                        Een medische detox helpt als zelf afbouwen risicovol is of ontwenningsklachten medische begeleiding vragen.
                    </p>
                </div>

                <div class="stagger-3 info-block info-block-border-orange" style="margin-bottom: 24px;">
                    <p style="margin: 0; font-size: 14px; color: #475569; line-height: 1.55;">
                        <strong>Een 'wasstraat':</strong> Detox maakt het lichaam schoon, maar vervangt geen langere behandeling (zoals een klinische opname of ambulant traject) waarin je werkt aan gewoonten en terugvalpreventie.
                    </p>
                </div>

                <div class="stagger-4 button-group" style="display: flex; justify-content: space-between;">
                    <button type="button" id="btn-vorige" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">
                        &larr; Vorige
                    </button>
                    <button type="button" id="btn-volgende" style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">
                        Klinische opname & medicatie &rarr;
                    </button>
                </div>
            `;
        }
        else if (currentStepIndex === 4) {
            headerTitle.textContent = "Klinische opname & ondersteuning";
            html = `
                <div class="stagger-1" style="margin-bottom: 18px;">
                    <span style="font-size: 13px; font-weight: 600; color: #3b82f6; text-transform: uppercase; letter-spacing: 0.5px;">Stap 4 van 5</span>
                </div>

                <div class="stagger-2 info-block info-block-border-blue" style="margin-bottom: 14px;">
                    <h4 style="margin: 0 0 8px 0; color: #1e293b; font-size: 16.5px;">Klinische opname (weken tot maanden)</h4>
                    <p style="margin: 0; font-size: 14.5px; color: #475569; line-height: 1.55;">
                        Een langdurige behandelopname van weken tot maanden met vaste structuur, dagritme en intensieve begeleiding — iets anders dan een korte medische detox. Check vooraf altijd goed wat je zorgverzekeraar vergoedt.
                    </p>
                </div>

                ${isAlcohol ? `
                <div class="stagger-3 info-block info-block-border-green" style="background: #f0fdf4; border-color: #bbf7d0; margin-bottom: 24px;">
                    <h4 style="margin: 0 0 8px 0; color: #166534; font-size: 16.5px;">Medicatie bij alcohol</h4>
                    <ul style="margin: 0; padding-left: 18px; color: #15803d; font-size: 14px; line-height: 1.55;">
                        <li style="margin-bottom: 6px;"><strong>Aversiemedicatie (zoals disulfiram):</strong> maakt je ziek als je alcohol drinkt, als extra stok achter de deur.</li>
                        <li><strong>Anti-trek medicatie (zoals naltrexon of campral):</strong> dempt de zucht of het belonende effect.</li>
                    </ul>
                </div>
                ` : `
                <div class="stagger-3 info-block info-block-border-green" style="background: #f0fdf4; border-color: #bbf7d0; margin-bottom: 24px;">
                    <p style="margin: 0; font-size: 14px; color: #15803d; line-height: 1.55;">
                        Een arts kan per situatie beoordelen of aanvullende medische ondersteuning of begeleiding passend is.
                    </p>
                </div>
                `}

                <div class="stagger-4 button-group" style="display: flex; justify-content: space-between;">
                    <button type="button" id="btn-vorige" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">
                        &larr; Vorige
                    </button>
                    <button type="button" id="btn-volgende" style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">
                        Anoniem contact &rarr;
                    </button>
                </div>
            `;
        }
        else if (currentStepIndex === 5) {
            headerTitle.textContent = "Direct en anoniem contact";
            html = `
                <div class="stagger-1" style="margin-bottom: 18px;">
                    <span style="font-size: 13px; font-weight: 600; color: #8b5cf6; text-transform: uppercase; letter-spacing: 0.5px;">Stap 5 van 5</span>
                    <p style="font-size: 14.5px; color: #475569; margin: 6px 0 0 0;">Vrijblijvend sparren kan ook eerst anoniem:</p>
                </div>

                <div class="stagger-2" style="margin-bottom: 24px;">
                    <a href="https://mindkorrelatie.nl/" target="_blank" rel="noopener noreferrer" class="contact-card">
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <h4 style="margin: 0; font-size: 16px; color: #1e293b;">MIND Hulplijn</h4>
                            <span style="color: #3b82f6; font-size: 18px;">💬</span>
                        </div>
                        <p style="margin: 0; font-size: 14px; color: #475569;">Anoniem bellen, chatten of appen met een professional.</p>
                        <span style="color: #2563eb; font-weight: 700; font-size: 14px; margin-top: 6px;">Naar mindkorrelatie.nl &nearr;</span>
                    </a>

                    <a href="https://www.deluisterlijn.nl/" target="_blank" rel="noopener noreferrer" class="contact-card">
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <h4 style="margin: 0; font-size: 16px; color: #1e293b;">De Luisterlijn (088 0767 000)</h4>
                            <span style="color: #3b82f6; font-size: 18px;">📞</span>
                        </div>
                        <p style="margin: 0; font-size: 14px; color: #475569;">Dag en nacht bereikbaar voor een vertrouwelijk gesprek.</p>
                        <span style="color: #2563eb; font-weight: 700; font-size: 14px; margin-top: 6px;">Naar deluisterlijn.nl &nearr;</span>
                    </a>

                    <div class="contact-card" style="border-left: 4px solid #10b981; cursor: default;">
                        <h4 style="margin: 0; font-size: 15.5px; color: #1e293b;">Specifiek over ${tData.middel}</h4>
                        <p style="margin: 0; font-size: 14px; color: #475569;">Bel anoniem met de <strong>${tData.infolijn}</strong> voor vragen en opties in de regio.</p>
                    </div>
                </div>

                <div class="stagger-3 button-group" style="display: flex; justify-content: space-between;">
                    <button type="button" id="btn-vorige" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">
                        &larr; Vorige
                    </button>
                    <button type="button" id="btn-opslaan" style="background-color: #10b981; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">
                        Afronden 🎉
                    </button>
                </div>
            `;
        }
        else if (currentStepIndex === 6) {
            html = `
                <div class="stagger-1" style="max-width: 600px; margin: 40px auto; padding: 32px; text-align: center; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                    <div style="font-size: 64px; margin-bottom: 16px; display: inline-block;">🤝</div>
                    <h2 style="font-size: 24px; color: #1e293b; margin-bottom: 14px;">Trots!</h2>
                    <p style="font-size: 16px; color: #475569; line-height: 1.6; margin-bottom: 28px; max-width: 440px; margin-left: auto; margin-right: auto;">
                        Je weet nu hoe de route naar professionele steun eruitziet als je die ooit wilt of nodig hebt.
                    </p>
                </div>

                <div class="stagger-2" style="display: flex; justify-content: center;">
                    <button type="button" id="terug-naar-overzicht-btn" style="background-color: #2563eb; color: white; border: none; padding: 14px 32px; border-radius: 8px; font-weight: 700; cursor: pointer; font-size: 15px; box-shadow: 0 2px 4px rgba(37,99,235,0.2);">
                        Terug naar routekaart
                    </button>
                </div>
            `;
        }

        pageContent.innerHTML = html;

        if (preserveScroll) window.scrollTo(0, scrollY);
        else window.scrollTo(0, 0);
    }

    if (container) {
        container.addEventListener('click', (e) => {
            if (e.target.closest('#btn-volgende')) {
                currentStepIndex++;
                renderStep();
                return;
            }
            if (e.target.closest('#btn-vorige')) {
                currentStepIndex--;
                renderStep();
                return;
            }
            if (e.target.closest('#btn-opslaan')) {
                currentStepIndex = 6;
                triggerConfetti();
                renderStep();
                return;
            }
            if (e.target.closest('#terug-naar-overzicht-btn')) {
                if (onComplete) onComplete();
                return;
            }
        });
    }

    renderStep();
}