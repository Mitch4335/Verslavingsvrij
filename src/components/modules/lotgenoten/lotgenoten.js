// src/components/modules/lotgenoten/lotgenoten.js

function loadCSS() {
    const cssUrl = new URL('./lotgenoten.css', import.meta.url).href;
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

export function renderLotgenotenModule(containerElement, onComplete) {
    loadCSS();
    window.scrollTo(0, 0);

    const container = containerElement || document.getElementById('app-content');
    if (!container) return;

    const actiefTraject = localStorage.getItem('actieveVerslaving') || 'alcohol';
    // Stappen:
    // 0: Introductie
    // 1: Soorten meetings
    // 2: Avond deel 1 (binnenkomst, opening, delen & luisteren)
    // 3: Avond deel 2 (mijlpalen, na de meeting, vrijblijvendheid)
    // 4: Tips voor je eerste keer
    // 5: Vind een groep
    // 6: Afronding
    let currentStepIndex = 0;

    const fellowshipData = {
        'alcohol': {
            naam: 'AA (Anonieme Alcoholisten)',
            url: 'https://aa-nederland.nl/vind-een-meeting/',
            beschrijving: 'Voor iedereen die wil stoppen met drinken.',
            icoon: '🍺'
        },
        'cannabis': {
            naam: 'NA (Narcotics Anonymous)',
            url: 'https://na-holland.nl/meetings/',
            beschrijving: 'Voor iedereen voor wie middelen of blowen een probleem zijn.',
            icoon: '🌿'
        },
        'cocaine': {
            naam: 'CA (Cocaine Anonymous)',
            url: 'https://ca-holland.org/meetings/',
            beschrijving: 'Voor iedereen die wil stoppen met cocaïne en andere middelen.',
            icoon: '❄️'
        },
        'gokken': {
            naam: 'GA (Gamblers Anonymous / AGOG)',
            url: 'https://www.ganederland.nl/meetings/',
            beschrijving: 'Voor iedereen die wil stoppen met gokken en grip wil krijgen.',
            icoon: '🎰'
        }
    };

    const fData = fellowshipData[actiefTraject] || fellowshipData['alcohol'];

    const tekstMap = {
        'alcohol': { middel: 'alcohol' },
        'cannabis': { middel: 'wiet of hasj' },
        'cocaine': { middel: 'cocaïne' },
        'gokken': { middel: 'gokken' }
    };
    const tData = tekstMap[actiefTraject] || tekstMap['alcohol'];

    container.innerHTML = `
        <div style="padding: 20px;">
            <div class="progress-bar-container" style="background: #e2e8f0; height: 6px; border-radius: 3px; margin-bottom: 24px; overflow: hidden; max-width: 700px; margin-left: auto; margin-right: auto;">
                <div class="progress-bar" id="lo-progress-bar" style="width: 16%; background: #2563eb; height: 100%; transition: width 0.4s ease-out;"></div>
            </div>
            
            <div class="module-container lotgenoten-container" style="max-width: 700px; margin: 0 auto;">
                <div style="margin-bottom: 24px;" id="lo-main-header">
                    <span style="font-size: 14px; font-weight: 600; color: #2563eb; text-transform: uppercase; letter-spacing: 0.5px;">Omgeving & Steun</span>
                    <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;" id="lo-header-title">Lotgenoten</h2>
                </div>

                <div id="lo-page-content"></div>
            </div>
        </div>
    `;

    const pageContent = container.querySelector('#lo-page-content');
    const progressBar = container.querySelector('#lo-progress-bar');
    const headerTitle = container.querySelector('#lo-header-title');
    const headerWrapper = container.querySelector('#lo-main-header');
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
            headerTitle.textContent = "De kracht van herkenning";
            html = `
                <div class="stagger-1 info-block info-block-border-blue" style="margin-bottom: 14px;">
                    <h3 style="color: #0f172a; font-size: 17px; margin: 0 0 8px 0;">Herkenning zonder oordeel</h3>
                    <p style="font-size: 15px; color: #334155; margin: 0; line-height: 1.55;">
                        Praten met mensen die hetzelfde hebben meegemaakt geeft vaak rust: zij herkennen de valkuilen en smoesjes zonder oordeel.
                    </p>
                </div>

                <div class="stagger-2 info-block info-block-border-green" style="margin-bottom: 24px;">
                    <h3 style="color: #0f172a; font-size: 17px; margin: 0 0 8px 0;">Stap voor stap laagdrempelig</h3>
                    <p style="font-size: 15px; color: #334155; margin: 0; line-height: 1.55;">
                        We kijken kort welke groepen er zijn, hoe een avond verloopt en hoe je rustig een passende plek kunt vinden.
                    </p>
                </div>

                <div class="stagger-3 button-group" style="display: flex; justify-content: flex-end;">
                    <button type="button" id="btn-volgende" style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">
                        Soorten groepen &rarr;
                    </button>
                </div>
            `;
        }
        else if (currentStepIndex === 1) {
            headerTitle.textContent = "Soorten meetings";
            html = `
                <div class="stagger-1" style="margin-bottom: 18px;">
                    <span style="font-size: 13px; font-weight: 600; color: #f59e0b; text-transform: uppercase; letter-spacing: 0.5px;">Stap 1 van 5</span>
                    <p style="font-size: 15px; color: #475569; margin: 6px 0 0 0;">Kies een vorm die bij jouw voorkeur past:</p>
                </div>

                <div class="stagger-2 info-block info-block-border-blue" style="margin-bottom: 14px;">
                    <h4 style="margin: 0 0 8px 0; color: #1e293b; font-size: 16px;">12-stappenprogramma (zoals AA, NA of CA)</h4>
                    <p style="margin: 0; font-size: 14.5px; color: #475569; line-height: 1.55;">
                        Werkt met een vast stappenplan, erkenning van het probleem en steun van mede-leden. Sommigen ervaren het spirituele element als steun, anderen minder.
                    </p>
                </div>

                <div class="stagger-3 info-block info-block-border-green" style="background: #f0fdf4; border-color: #bbf7d0; margin-bottom: 24px;">
                    <h4 style="margin: 0 0 8px 0; color: #166534; font-size: 16px;">Vrije praatgroepen (zonder 12-stappen)</h4>
                    <p style="margin: 0; font-size: 14.5px; color: #15803d; line-height: 1.55;">
                        Zoals de <strong>Buitenveldertgroepen</strong>: ongedwongen praten over ervaringen in het hier en nu, zonder vast stappenplan of theorie.
                    </p>
                </div>

                <div class="stagger-4 button-group" style="display: flex; justify-content: space-between;">
                    <button type="button" id="btn-vorige" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">
                        &larr; Vorige
                    </button>
                    <button type="button" id="btn-volgende" style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">
                        Verloop van een avond &rarr;
                    </button>
                </div>
            `;
        }
        else if (currentStepIndex === 2) {
            headerTitle.textContent = "Hoe ziet een avond eruit? (1/2)";
            html = `
                <div class="stagger-1" style="margin-bottom: 18px;">
                    <span style="font-size: 13px; font-weight: 600; color: #ec4899; text-transform: uppercase; letter-spacing: 0.5px;">Stap 2 van 5</span>
                    <p style="font-size: 15px; color: #475569; margin: 6px 0 0 0;">Meetings zijn meestal anoniem en laagdrempelig, bijvoorbeeld in een buurthuis:</p>
                </div>

                <div style="margin-bottom: 24px;">
                    <div class="stagger-1 event-step">
                        <div class="event-icon-wrapper">☕</div>
                        <div class="event-content">
                            <h4>Binnenkomst</h4>
                            <p>Koffie pakken, rustig landen en desgewenst even kennismaken — alles is vrijblijvend.</p>
                        </div>
                    </div>

                    <div class="stagger-2 event-step">
                        <div class="event-icon-wrapper">📖</div>
                        <div class="event-content">
                            <h4>Opening</h4>
                            <p>Een voorzitter opent kort de avond. Je hoeft je niet voor te stellen als je dat liever niet wilt.</p>
                        </div>
                    </div>

                    <div class="stagger-3 event-step">
                        <div class="event-icon-wrapper">🗣️</div>
                        <div class="event-content">
                            <h4>Delen & luisteren</h4>
                            <p>Luisteren zonder oordeel of onderbreken staat centraal. Je mag ook gewoon alleen luisteren.</p>
                        </div>
                    </div>
                </div>

                <div class="stagger-4 button-group" style="display: flex; justify-content: space-between;">
                    <button type="button" id="btn-vorige" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">
                        &larr; Vorige
                    </button>
                    <button type="button" id="btn-volgende" style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">
                        Vervolg van de avond &rarr;
                    </button>
                </div>
            `;
        }
        else if (currentStepIndex === 3) {
            headerTitle.textContent = "Hoe ziet een avond eruit? (2/2)";
            html = `
                <div class="stagger-1" style="margin-bottom: 18px;">
                    <span style="font-size: 13px; font-weight: 600; color: #ec4899; text-transform: uppercase; letter-spacing: 0.5px;">Stap 3 van 5</span>
                </div>

                <div style="margin-bottom: 20px;">
                    <div class="stagger-1 event-step">
                        <div class="event-icon-wrapper">🏅</div>
                        <div class="event-content">
                            <h4>Mijlpalen (bij 12-stappen)</h4>
                            <p>Soms worden muntjes of 'chips' gedeeld voor alcohol- of middelvrije periodes als steun in de rug.</p>
                        </div>
                    </div>

                    <div class="stagger-2 event-step">
                        <div class="event-icon-wrapper">🤝</div>
                        <div class="event-content">
                            <h4>Na afloop</h4>
                            <p>Kort napraten en eventueel contact leggen met mensen die je verder kunnen helpen.</p>
                        </div>
                    </div>
                </div>

                <div class="stagger-3 info-block info-block-border-green" style="background: #f8fafc; margin-bottom: 24px;">
                    <p style="margin: 0; font-size: 14px; color: #334155; line-height: 1.5;">
                        <strong>Vrijblijvend:</strong> Je bepaalt zelf hoe vaak en wanneer je gaat — wekelijks, af en toe of om te proberen.
                    </p>
                </div>

                <div class="stagger-4 button-group" style="display: flex; justify-content: space-between;">
                    <button type="button" id="btn-vorige" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">
                        &larr; Vorige
                    </button>
                    <button type="button" id="btn-volgende" style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">
                        Tips voor de eerste keer &rarr;
                    </button>
                </div>
            `;
        }
        else if (currentStepIndex === 4) {
            headerTitle.textContent = "Tips voor je eerste keer";
            html = `
                <div class="stagger-1" style="margin-bottom: 18px;">
                    <span style="font-size: 13px; font-weight: 600; color: #8b5cf6; text-transform: uppercase; letter-spacing: 0.5px;">Stap 4 van 5</span>
                    <p style="font-size: 15px; color: #475569; margin: 6px 0 0 0;">Zo houd je de drempel klein:</p>
                </div>

                <div class="stagger-2 info-block info-block-border-purple" style="margin-bottom: 12px;">
                    <h4 style="margin: 0 0 6px 0; color: #1e293b; font-size: 15.5px;">🎧 Haal eruit wat past</h4>
                    <p style="margin: 0; font-size: 14px; color: #475569; line-height: 1.5;">
                        Niet elk verhaal raakt of past even goed. Neem mee wat voor jou bruikbaar is en laat de rest liggen.
                    </p>
                </div>

                <div class="stagger-3 info-block info-block-border-blue" style="margin-bottom: 12px;">
                    <h4 style="margin: 0 0 6px 0; color: #1e293b; font-size: 15.5px;">🤝 Neem iemand mee of ga weg als het niet past</h4>
                    <p style="margin: 0; font-size: 14px; color: #475569; line-height: 1.5;">
                        Bij open meetings mag je iemand meenemen, en je mag altijd eerder vertrekken als het niet goed voelt.
                    </p>
                </div>

                <div class="stagger-4 info-block info-block-border-green" style="margin-bottom: 24px;">
                    <h4 style="margin: 0 0 6px 0; color: #1e293b; font-size: 15.5px;">💻 Begin online</h4>
                    <p style="margin: 0; font-size: 14px; color: #475569; line-height: 1.5;">
                        Een online meeting is een laagdrempelige manier om eerst even mee te luisteren.
                    </p>
                </div>

                <div class="stagger-4 button-group" style="display: flex; justify-content: space-between;">
                    <button type="button" id="btn-vorige" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">
                        &larr; Vorige
                    </button>
                    <button type="button" id="btn-volgende" style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">
                        Vind een groep &rarr;
                    </button>
                </div>
            `;
        }
        else if (currentStepIndex === 5) {
            headerTitle.textContent = "Een groep bij jou in de buurt";
            html = `
                <div class="stagger-1" style="margin-bottom: 18px;">
                    <span style="font-size: 13px; font-weight: 600; color: #10b981; text-transform: uppercase; letter-spacing: 0.5px;">Stap 5 van 5</span>
                    <p style="font-size: 15px; color: #475569; margin: 6px 0 0 0;">Passend bij jouw traject (${tData.middel}):</p>
                </div>

                <div class="stagger-2" style="margin-bottom: 18px;">
                    <a href="${fData.url}" target="_blank" rel="noopener noreferrer" class="meeting-link-card">
                        <span style="font-size: 36px; display: block; margin-bottom: 10px;">${fData.icoon}</span>
                        <h3 style="margin: 0 0 6px 0; font-size: 20px;">Meetings van ${fData.naam}</h3>
                        <p style="margin: 0; font-size: 14.5px; opacity: 0.92;">${fData.beschrijving}</p>
                        <div style="margin-top: 16px; background: rgba(255,255,255,0.2); display: inline-block; padding: 7px 18px; border-radius: 20px; font-weight: 700; font-size: 13.5px;">
                            Bekijk aanbod &nearr;
                        </div>
                    </a>
                </div>

                <div class="stagger-3 info-block info-block-border-orange" style="margin-bottom: 24px;">
                    <h4 style="margin: 0 0 10px 0; font-size: 15.5px; color: #1e293b;">Alternatief zonder 12-stappen</h4>
                    <a href="https://www.zelfhelp.nl/" target="_blank" rel="noopener noreferrer" class="alt-link-card">
                        <div>
                            <strong style="display: block; font-size: 15px;">Buitenveldertgroepen</strong>
                            <span style="font-size: 14px; color: #64748b;">Zelfhelp.nl</span>
                        </div>
                        <span style="color: #3b82f6; font-weight: 800;">&nearr;</span>
                    </a>
                </div>

                <div class="stagger-4 button-group" style="display: flex; justify-content: space-between;">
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
                    <div style="font-size: 64px; margin-bottom: 16px; display: inline-block;">👥</div>
                    <h2 style="font-size: 24px; color: #1e293b; margin-bottom: 12px;">Goed bezig!</h2>
                    <p style="font-size: 16px; color: #475569; line-height: 1.6; margin-bottom: 28px; max-width: 440px; margin-left: auto; margin-right: auto;">
                        Je hebt nu een helder beeld van lotgenotengroepen en waar je terechtkunt als je daar behoefte aan hebt.
                    </p>
                    <div class="button-group" style="justify-content: center; gap: 16px;">
                        <button type="button" id="btn-close-module" style="background-color: #2563eb; color: white; border: none; padding: 14px 32px; border-radius: 8px; font-weight: 700; cursor: pointer; font-size: 15px; transition: background 0.2s;">
                            Terug naar routekaart
                        </button>
                    </div>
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
            if (e.target.closest('#btn-close-module')) {
                if (onComplete) onComplete();
                return;
            }
        });
    }

    renderStep();
}