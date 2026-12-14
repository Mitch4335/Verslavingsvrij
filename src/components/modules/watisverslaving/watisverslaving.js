// src/components/modules/watisverslaving/watisverslaving.js

function loadCSS() {
    const cssUrl = new URL('./watisverslaving.css', import.meta.url).href;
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

export function renderWatIsVerslavingModule(containerElement, onComplete) {
    loadCSS();
    window.scrollTo(0, 0);
    
    const container = containerElement || document.getElementById('app-content');
    if (!container) return;

    const actiefTraject = localStorage.getItem('actieveVerslaving') || 'alcohol';
    const lsKey = `arminius_module_watisverslaving_data_${actiefTraject}`;
    
    let savedData = { herkendeKenmerken: [] };
    const storedStr = localStorage.getItem(lsKey);
    if (storedStr) {
        try {
            const parsed = JSON.parse(storedStr);
            if (parsed) savedData = { ...savedData, ...parsed };
        } catch (e) {}
    }

    const tekstMap = {
        'alcohol': { middel: 'alcohol', handeling: 'drinken' },
        'cannabis': { middel: 'wiet of hasj', handeling: 'blowen' },
        'cocaine': { middel: 'cocaïne', handeling: 'gebruiken' },
        'gokken': { middel: 'gokken', handeling: 'spelen' }
    };
    const tData = tekstMap[actiefTraject] || tekstMap['alcohol'];

    const htmlContent = `
        <div class="module-container watisverslaving-container">
            <style>
                @keyframes slideUpFade { 0% { opacity: 0; transform: translateY(15px); } 100% { opacity: 1; transform: translateY(0); } }
                .stagger-1 { animation: slideUpFade 0.4s ease forwards; opacity: 0; animation-delay: 0.1s; }
                .stagger-2 { animation: slideUpFade 0.4s ease forwards; opacity: 0; animation-delay: 0.2s; }
                .stagger-3 { animation: slideUpFade 0.4s ease forwards; opacity: 0; animation-delay: 0.3s; }
                .stagger-4 { animation: slideUpFade 0.4s ease forwards; opacity: 0; animation-delay: 0.4s; }
                .stagger-5 { animation: slideUpFade 0.4s ease forwards; opacity: 0; animation-delay: 0.5s; }
                
                .info-block { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin-bottom: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
                .info-block-border-blue { border-left: 4px solid #3b82f6; }
                .info-block-border-orange { border-left: 4px solid #f59e0b; }
                .info-block-border-green { border-left: 4px solid #10b981; }
            </style>

            <div class="progress-bar-container" style="background: #e2e8f0; height: 6px; border-radius: 3px; margin-bottom: 24px; overflow: hidden;">
                <div class="progress-bar" id="wat-progress-bar" style="width: 14%; background: #2563eb; height: 100%; transition: width 0.3s ease;"></div>
            </div>

            <!-- STAP 0: INTRODUCTIE (2 blokken) -->
            <section class="wizard-step active" id="wat-step-intro" style="display: block;">
                <div style="max-width: 700px; margin: 0 auto; padding: 20px; font-family: inherit;">
                    <div style="margin-bottom: 24px;">
                        <span style="font-size: 14px; font-weight: 600; color: #2563eb; text-transform: uppercase; letter-spacing: 0.5px;">Psycho-educatie</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Wat is verslaving eigenlijk?</h2>
                    </div>

                    <div style="display: flex; flex-direction: column; gap: 16px; margin-bottom: 28px;">
                        <div class="stagger-1 info-block info-block-border-blue" style="margin-bottom: 0;">
                            <span style="font-size: 24px; display: block; margin-bottom: 8px;">🧠</span>
                            <p style="margin: 0; font-size: 15px; color: #334155; line-height: 1.6;">
                                <strong>Geen gebrek aan wilskracht.</strong> Verslaving is geen bewuste keuze en geen teken van zwakte, maar een ingewikkeld samenspel in je brein.
                            </p>
                        </div>
                        <div class="stagger-2 info-block info-block-border-green" style="margin-bottom: 0;">
                            <span style="font-size: 24px; display: block; margin-bottom: 8px;">🧩</span>
                            <p style="margin: 0; font-size: 15px; color: #334155; line-height: 1.6;">
                                <strong>Begrijpen helpt doorbreken.</strong> In deze korte module kijken we naar de kenmerken, hoe kwetsbaarheid ontstaat en waarom gebruik vaak een overlevingsstrategie is.
                            </p>
                        </div>
                    </div>

                    <div class="stagger-3 button-group" style="display: flex; justify-content: flex-end;">
                        <button type="button" class="btn-primary next-step" data-next="wat-step-1" style="background-color: #2563eb; color: white; border: none; padding: 12px 28px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 15px;">Start de uitleg &rarr;</button>
                    </div>
                </div>
            </section>

            <!-- STAP 1: KENMERKEN -->
            <section class="wizard-step" id="wat-step-1" style="display: none;">
                <div style="max-width: 700px; margin: 0 auto; padding: 20px; font-family: inherit;">
                    <div style="margin-bottom: 20px;">
                        <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #2563eb; text-transform: uppercase; letter-spacing: 0.5px;">Stap 1 van 6</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Gewoonte of verslaving?</h2>
                        <p style="font-size: 15px; color: #475569; margin: 6px 0 0 0;">Tik aan wat je bij jezelf herkent.</p>
                    </div>

                    <div class="stagger-1" style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 24px;">
                        <div class="check-card ${savedData.herkendeKenmerken.includes('tijd') ? 'active' : ''}" data-id="tijd">
                            <div class="check-box"></div>
                            <div>
                                <h3 style="margin: 0 0 4px 0; font-size: 16px; color: #1e293b;">Tijd, geld en energie</h3>
                                <p style="margin: 0; font-size: 14px; color: #64748b; line-height: 1.5;">Je bent in je hoofd veel bezig met ${tData.middel}, of het kost veel tijd, geld of herstel.</p>
                            </div>
                        </div>

                        <div class="check-card ${savedData.herkendeKenmerken.includes('nadelen') ? 'active' : ''}" data-id="nadelen">
                            <div class="check-box"></div>
                            <div>
                                <h3 style="margin: 0 0 4px 0; font-size: 16px; color: #1e293b;">Nadelen ervaren</h3>
                                <p style="margin: 0; font-size: 14px; color: #64748b; line-height: 1.5;">Het ${tData.handeling} geeft problemen voor je gezondheid, stemming, werk of relaties.</p>
                            </div>
                        </div>

                        <div class="check-card ${savedData.herkendeKenmerken.includes('controleverlies') ? 'active' : ''}" data-id="controleverlies">
                            <div class="check-box"></div>
                            <div>
                                <h3 style="margin: 0 0 4px 0; font-size: 16px; color: #1e293b;">Controleverlies</h3>
                                <p style="margin: 0; font-size: 14px; color: #64748b; line-height: 1.5;">Ondanks de nadelen lukt het niet goed om blijvend te minderen of te stoppen.</p>
                            </div>
                        </div>
                    </div>

                    <div class="stagger-2" style="background: #f8fafc; border: 1px dashed #cbd5e1; padding: 14px; border-radius: 8px; margin-bottom: 24px; text-align: center;">
                        <p style="margin: 0; font-size: 14px; color: #475569; font-style: italic;">Herken je één of meer punten? Dan spreken we al van afhankelijkheid. Je bent hierin niet alleen.</p>
                    </div>

                    <div class="stagger-3 button-group" style="display: flex; justify-content: space-between;">
                        <button class="btn-secondary prev-step" data-prev="wat-step-intro" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Vorige</button>
                        <button class="btn-primary next-step" data-next="wat-step-2" style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">Volgende &rarr;</button>
                    </div>
                </div>
            </section>

            <!-- STAP 2: WAAR GING HET MIS? -->
            <section class="wizard-step" id="wat-step-2" style="display: none;">
                <div style="max-width: 700px; margin: 0 auto; padding: 20px; font-family: inherit;">
                    <div style="margin-bottom: 20px;">
                        <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #f59e0b; text-transform: uppercase; letter-spacing: 0.5px;">Stap 2 van 6</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Waar ging het mis?</h2>
                    </div>

                    <div class="stagger-1 info-block info-block-border-orange">
                        <p style="margin: 0; font-size: 15px; color: #334155; line-height: 1.6;">
                            Vaak zoeken we één moment waarop het qua gebruik verkeerd is gegaan — zoals een scheiding, baanverlies of trauma. Soms escaleert het gebruik inderdaad na zo'n gebeurtenis.
                        </p>
                    </div>

                    <div class="stagger-2 info-block" style="border-left: 4px solid #ef4444; background: #fef2f2; border-color: #fecaca; box-shadow: none;">
                        <h4 style="margin: 0; color: #1e293b; font-size: 16px;">Nature èn nurture</h4>
                        <p style="margin: 0; font-size: 14px; color: #7f1d1d; line-height: 1.55;">
                            Veel mensen maken iets heftigs mee zonder verslaafd te raken. Hoe dat komt? Het draait om het samenspel tussen <strong>kwetsbaarheid</strong> (aanleg en omgeving) en <strong>uitlokking</strong> (een stressvolle gebeurtenis).
                        </p>
                    </div>

                    <div class="stagger-3 button-group" style="display: flex; justify-content: space-between; margin-top: 24px;">
                        <button class="btn-secondary prev-step" data-prev="wat-step-1" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Vorige</button>
                        <button class="btn-primary next-step" data-next="wat-step-3" style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">Kwetsbaarheid &rarr;</button>
                    </div>
                </div>
            </section>

            <!-- STAP 3: KWETSBAARHEID (Accordeon) -->
            <section class="wizard-step" id="wat-step-3" style="display: none;">
                <div style="max-width: 700px; margin: 0 auto; padding: 20px; font-family: inherit;">
                    <div style="margin-bottom: 20px;">
                        <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #8b5cf6; text-transform: uppercase; letter-spacing: 0.5px;">Stap 3 van 6</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Onzichtbare kwetsbaarheid</h2>
                        <p style="font-size: 15px; color: #475569; margin: 6px 0 0 0;">Tik op een onderdeel om te lezen hoe de bodem vaak al eerder gelegd wordt.</p>
                    </div>

                    <div style="margin-bottom: 28px;">
                        <div class="stagger-1 accordion-card">
                            <div class="accordion-header">
                                <div class="accordion-title-area">
                                    <span style="font-size: 24px;">🧬</span>
                                    <h4 style="margin: 0; color: #1e293b; font-size: 16px;">Genetica & Familie</h4>
                                </div>
                                <span class="chevron">▼</span>
                            </div>
                            <div class="accordion-content">
                                <p style="margin: 0; font-size: 14px; color: #475569; line-height: 1.6; padding-top: 12px;">Komt verslaving, angst of somberheid vaker voor in je familie? Dan kan je brein van nature gevoeliger zijn voor afhankelijkheid.</p>
                            </div>
                        </div>

                        <div class="stagger-2 accordion-card">
                            <div class="accordion-header">
                                <div class="accordion-title-area">
                                    <span style="font-size: 24px;">🏡</span>
                                    <h4 style="margin: 0; color: #1e293b; font-size: 16px;">Opvoeding & Normalisatie</h4>
                                </div>
                                <span class="chevron">▼</span>
                            </div>
                            <div class="accordion-content">
                                <p style="margin: 0; font-size: 14px; color: #475569; line-height: 1.6; padding-top: 12px;">Als je opgroeit in een omgeving waar een middel gewoon is — zeker bij stress of emoties — leer je onbewust dat het erbij hoort.</p>
                            </div>
                        </div>

                        <div class="stagger-3 accordion-card">
                            <div class="accordion-header">
                                <div class="accordion-title-area">
                                    <span style="font-size: 24px;">⚡</span>
                                    <h4 style="margin: 0; color: #1e293b; font-size: 16px;">Het Brein (Dopamine)</h4>
                                </div>
                                <span class="chevron">▼</span>
                            </div>
                            <div class="accordion-content">
                                <p style="margin: 0; font-size: 14px; color: #475569; line-height: 1.6; padding-top: 12px;">Sommige mensen hebben van nature een iets lagere dopaminespiegel en zoeken sneller externe prikkels om zich voldaan te voelen.</p>
                            </div>
                        </div>

                        <div class="stagger-4 accordion-card">
                            <div class="accordion-header">
                                <div class="accordion-title-area">
                                    <span style="font-size: 24px;">👥</span>
                                    <h4 style="margin: 0; color: #1e293b; font-size: 16px;">De Sociale Omgeving</h4>
                                </div>
                                <span class="chevron">▼</span>
                            </div>
                            <div class="accordion-content">
                                <p style="margin: 0; font-size: 14px; color: #475569; line-height: 1.6; padding-top: 12px;">Mensen die ${tData.handeling} trekken vaak naar elkaar toe. In zo'n groep wordt het gedrag normaal gevonden en is de verleiding extra groot.</p>
                            </div>
                        </div>
                    </div>

                    <div class="stagger-5 button-group" style="display: flex; justify-content: space-between;">
                        <button class="btn-secondary prev-step" data-prev="wat-step-2" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Vorige</button>
                        <button class="btn-primary next-step" data-next="wat-step-4" style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">Het Domino-effect &rarr;</button>
                    </div>
                </div>
            </section>

            <!-- STAP 4: DOMINO EFFECT -->
            <section class="wizard-step" id="wat-step-4" style="display: none;">
                <div style="max-width: 700px; margin: 0 auto; padding: 20px; font-family: inherit;">
                    <div style="margin-bottom: 20px;">
                        <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #10b981; text-transform: uppercase; letter-spacing: 0.5px;">Stap 4 van 6</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Het Domino-effect</h2>
                    </div>

                    <div class="stagger-1" style="background: #ffffff; border-radius: 16px; padding: 24px 20px; text-align: center; border: 1px solid #e2e8f0; margin-bottom: 20px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                        <div style="font-size: 52px; margin-bottom: 12px; letter-spacing: -4px;">🁣🁤🁥</div>
                        <p style="font-size: 15px; color: #334155; line-height: 1.6; max-width: 500px; margin: 0 auto;">
                            Door je aanleg, opvoeding en omgeving stonden de <strong>dominostenen</strong> vaak al klaar. Een stressvolle periode of heftige gebeurtenis geeft alleen het eerste tikje.
                        </p>
                    </div>

                    <div class="stagger-2 info-block" style="border-left: 4px solid #10b981; background: #f0fdf4; border-color: #bbf7d0; box-shadow: none; margin-bottom: 28px;">
                        <h4 style="margin: 0 0 6px 0; color: #166534; font-size: 15px;">Wat betekent dit voor jou?</h4>
                        <p style="margin: 0; font-size: 14px; color: #15803d; line-height: 1.55;">
                            Je aanleg en verleden heb je niet gekozen. Wél kun je nu de overgebleven dominostenen tegenhouden en nieuwe, gezonde patronen aanleren.
                        </p>
                    </div>

                    <div class="stagger-3 button-group" style="display: flex; justify-content: space-between;">
                        <button class="btn-secondary prev-step" data-prev="wat-step-3" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Vorige</button>
                        <button class="btn-primary next-step" data-next="wat-step-5" style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">Overleven &rarr;</button>
                    </div>
                </div>
            </section>

            <!-- STAP 5: OVERLEVINGSSTRATEGIEËN (Inklapbaar) -->
            <section class="wizard-step" id="wat-step-5" style="display: none;">
                <div style="max-width: 700px; margin: 0 auto; padding: 20px; font-family: inherit;">
                    <div style="margin-bottom: 20px;">
                        <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #ec4899; text-transform: uppercase; letter-spacing: 0.5px;">Stap 5 van 6</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Drie overlevingsstrategieën</h2>
                        <p style="font-size: 15px; color: #475569; margin: 6px 0 0 0;">Bij stress of problemen reageert je brein op drie manieren. Tik om ze te bekijken.</p>
                    </div>

                    <div style="margin-bottom: 28px;">
                        <div class="stagger-1 accordion-card">
                            <div class="accordion-header">
                                <div class="accordion-title-area">
                                    <span style="font-size: 24px;">⚔️</span>
                                    <h4 style="margin: 0; color: #1e293b; font-size: 16px;">Vechten (aanpakken)</h4>
                                </div>
                                <span class="chevron">▼</span>
                            </div>
                            <div class="accordion-content">
                                <p style="margin: 0; font-size: 14px; color: #475569; line-height: 1.6; padding-top: 12px;">De schouders eronder zetten, plannen maken en het probleem actief oplossen. Dit doe je als je denkt dat je er invloed op hebt.</p>
                            </div>
                        </div>

                        <div class="stagger-2 accordion-card">
                            <div class="accordion-header">
                                <div class="accordion-title-area">
                                    <span style="font-size: 24px;">🏃‍♂️</span>
                                    <h4 style="margin: 0; color: #1e293b; font-size: 16px;">Vluchten (alternatieven)</h4>
                                </div>
                                <span class="chevron">▼</span>
                            </div>
                            <div class="accordion-content">
                                <p style="margin: 0; font-size: 14px; color: #475569; line-height: 1.6; padding-top: 12px;">Weggaan uit een slechte situatie: bijvoorbeeld verhuizen, van baan wisselen of een ongezonde relatie stoppen. Handig als iets niet op te lossen is, maar je wel alternatieven hebt.</p>
                            </div>
                        </div>

                        <div class="stagger-3 accordion-card">
                            <div class="accordion-header">
                                <div class="accordion-title-area">
                                    <span style="font-size: 24px;">🧊</span>
                                    <h4 style="margin: 0; color: #1e40af; font-size: 16px;">Bevriezen (vermijden)</h4>
                                </div>
                                <span class="chevron">▼</span>
                            </div>
                            <div class="accordion-content">
                                <p style="margin: 0; font-size: 14px; color: #475569; line-height: 1.6; padding-top: 12px;">Je schuift het probleem voor je uit, opent de post niet meer of trekt je terug. Dit gebeurt als een probleem onoplosbaar lijkt en je geen uitweg ziet.</p>
                            </div>
                        </div>
                    </div>

                    <div class="stagger-4 button-group" style="display: flex; justify-content: space-between;">
                        <button class="btn-secondary prev-step" data-prev="wat-step-4" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Vorige</button>
                        <button class="btn-primary next-step" data-next="wat-step-6" style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">De kern &rarr;</button>
                    </div>
                </div>
            </section>

            <!-- STAP 6: VERSLAVING ALS BEVRIEZEN -->
<section class="wizard-step" id="wat-step-6" style="display: none;">
    <div style="max-width: 700px; margin: 0 auto; padding: 20px; font-family: inherit;">
        <div style="margin-bottom: 20px;">
            <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #2563eb; text-transform: uppercase; letter-spacing: 0.5px;">Stap 6 van 6</span>
            <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Verslaving is bevriezen</h2>
        </div>

        <!-- 1. Het probleem (koel & ingetogen) -->
        <div class="stagger-1" style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 14px; padding: 20px; text-align: center;">
            <div style="font-size: 36px; margin-bottom: 8px;">🧊</div>
            <p style="margin: 0; font-size: 15px; color: #475569; line-height: 1.6;">
                Met ${tData.middel} trek je je tijdelijk terug in een bubbel en zet je problemen op pauze. Dat geeft heel even opluchting, maar lost niets op.
            </p>
        </div>

        <!-- Visuele overgang -->
        <div class="stagger-2" style="display: flex; justify-content: center; margin: 12px 0;">
            <div style="width: 34px; height: 34px; border-radius: 50%; background: #ecfdf5; border: 1px solid #a7f3d0; color: #059669; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 18px;">
                ↓
            </div>
        </div>

        <!-- 2. Het doel van herstel (krachtig & hoopvol) -->
        <div class="stagger-3" style="background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%); color: #ffffff; border-radius: 16px; padding: 24px 20px; margin-bottom: 28px; box-shadow: 0 10px 25px -5px rgba(30, 58, 138, 0.25); text-align: center;">
            <span style="display: inline-block; background: rgba(16, 185, 129, 0.2); border: 1px solid rgba(52, 211, 153, 0.4); color: #6ee7b7; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; padding: 4px 12px; border-radius: 999px; margin-bottom: 12px;">
                🎯 Het doel van herstel
            </span>

            <h3 style="margin: 0 0 10px 0; font-size: 20px; font-weight: 800; color: #ffffff; line-height: 1.3;">
                Uit de bevriezing, terug in actie
            </h3>

            <p style="margin: 0 0 18px 0; font-size: 14.5px; color: #cbd5e1; line-height: 1.55;">
                In plaats van verdoven kies je weer bewust voor één van de gezonde reacties:
            </p>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; text-align: left;">
                <div style="background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255, 255, 255, 0.15); border-radius: 12px; padding: 12px;">
                    <div style="font-size: 22px; margin-bottom: 4px;">⚔️</div>
                    <div style="font-weight: 700; font-size: 14px; color: #ffffff;">Vechten</div>
                    <div style="font-size: 12.5px; color: #cbd5e1; margin-top: 2px;">Problemen stap voor stap aanpakken</div>
                </div>
                <div style="background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255, 255, 255, 0.15); border-radius: 12px; padding: 12px;">
                    <div style="font-size: 22px; margin-bottom: 4px;">🏃‍♂️</div>
                    <div style="font-weight: 700; font-size: 14px; color: #ffffff;">Vluchten</div>
                    <div style="font-size: 12.5px; color: #cbd5e1; margin-top: 2px;">Bewust kiezen voor gezonde alternatieven</div>
                </div>
            </div>
        </div>

        <div class="stagger-4 button-group" style="display: flex; justify-content: space-between;">
            <button class="btn-secondary prev-step" data-prev="wat-step-5" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Vorige</button>
            <button class="btn-primary" id="btn-finish-wat" style="background-color: #10b981; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">Module Afronden 🎉</button>
        </div>
    </div>
</section>

            <!-- STAP 7: AFRONDING -->
            <section class="wizard-step" id="wat-step-7" style="display: none;">
                <div style="max-width: 600px; margin: 40px auto; padding: 32px; font-family: inherit; text-align: center; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                    <div class="stagger-1">
                        <div style="font-size: 64px; margin-bottom: 16px;">💡</div>
                        <h2 style="font-size: 24px; color: #1e293b; margin-bottom: 12px;">Kennis is kracht</h2>
                        <p style="font-size: 15px; color: #475569; line-height: 1.6; margin-bottom: 28px; max-width: 420px; margin-left: auto; margin-right: auto;">
                            Je snapt nu beter hoe kwetsbaarheid werkt en dat verslaving in de kern een manier van bevriezen is. Een sterke basis om zelf weer de regie te pakken!
                        </p>
                    </div>
                    <div class="stagger-2">
                        <button type="button" id="btn-back-dashboard" style="background-color: #2563eb; color: white; border: none; padding: 14px 32px; border-radius: 8px; font-weight: 700; cursor: pointer; font-size: 15px; transition: background 0.2s;">
                            Terug naar overzicht
                        </button>
                    </div>
                </div>
            </section>
        </div>
    `;

    container.innerHTML = htmlContent;

    // --- EVENT LISTENERS (Event Delegation) ---
    const containerEl = document.querySelector('.watisverslaving-container');
    if (containerEl) {
        containerEl.addEventListener('click', (e) => {
            // Navigatie Knoppen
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
            
            // Afronden
            const finishBtn = e.target.closest('#btn-finish-wat');
            if (finishBtn) {
                triggerConfetti();
                showStep('wat-step-7');
                return;
            }
            const backDashBtn = e.target.closest('#btn-back-dashboard');
            if (backDashBtn) {
                if (typeof onComplete === 'function') onComplete();
                return;
            }

            // Checkbox Interactie (Stap 1)
            const checkCard = e.target.closest('.check-card');
            if (checkCard) {
                const id = checkCard.getAttribute('data-id');
                if (savedData.herkendeKenmerken.includes(id)) {
                    savedData.herkendeKenmerken = savedData.herkendeKenmerken.filter(k => k !== id);
                    checkCard.classList.remove('active');
                } else {
                    savedData.herkendeKenmerken.push(id);
                    checkCard.classList.add('active');
                }
                localStorage.setItem(lsKey, JSON.stringify(savedData));
                return;
            }

            // Accordeon Interactie (Stap 3 & Stap 5)
            const accordionHeader = e.target.closest('.accordion-header');
            if (accordionHeader) {
                const card = accordionHeader.parentElement;
                const parentStep = card.closest('.wizard-step');
                if (parentStep) {
                    parentStep.querySelectorAll('.accordion-card').forEach(c => {
                        if (c !== card) c.classList.remove('open');
                    });
                }
                card.classList.toggle('open');
                return;
            }
        });
    }

    function showStep(stepId) {
        window.scrollTo(0, 0);
        
        const steps = containerEl.querySelectorAll('.wizard-step');
        steps.forEach(step => {
            step.style.display = 'none';
            step.classList.remove('active');
        });
        
        const targetStep = containerEl.querySelector(`#${stepId}`);
        if (targetStep) {
            targetStep.style.display = 'block';
            targetStep.classList.add('active');
        }

        // Voortgangsbalk updaten
        const progressBarContainer = containerEl.querySelector('.progress-bar-container');
        const progressBar = containerEl.querySelector('#wat-progress-bar');
        
        if (stepId === 'wat-step-7') {
            if (progressBarContainer) progressBarContainer.style.display = 'none';
        } else {
            if (progressBarContainer) progressBarContainer.style.display = 'block';
            if (progressBar) {
                const progressMap = {
                    'wat-step-intro': '14%',
                    'wat-step-1': '28%',
                    'wat-step-2': '42%',
                    'wat-step-3': '56%',
                    'wat-step-4': '70%',
                    'wat-step-5': '85%',
                    'wat-step-6': '100%'
                };
                progressBar.style.width = progressMap[stepId] || '14%';
            }
        }
    }
}