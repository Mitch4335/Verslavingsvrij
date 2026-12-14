// src/components/modules/anatomie-van-trek/anatomie-van-trek.js

function loadCSS() {
    const cssUrl = new URL('./anatomie-van-trek.css', import.meta.url).href;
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

export function renderAnatomieVanTrek(containerElement, onComplete) {
    loadCSS();
    window.scrollTo(0, 0);

    const container = containerElement || document.getElementById('app-content');
    if (!container) return;

    const actiefTraject = localStorage.getItem('actieveVerslaving') || 'alcohol';
    
    let actieWerkwoord = 'gebruiken';
    let actieWerkwoordJe = 'gebruikt'; 
    let middelNaam = 'middelen';
    let middelEmoji = '⚡';
    
    if (actiefTraject === 'alcohol') {
        actieWerkwoord = 'drinken';
        actieWerkwoordJe = 'drinkt';
        middelNaam = 'alcohol';
        middelEmoji = '🍺';
    } else if (actiefTraject === 'cannabis') {
        actieWerkwoord = 'blowen';
        actieWerkwoordJe = 'blowt';
        middelNaam = 'wiet';
        middelEmoji = '🌿';
    } else if (actiefTraject === 'cocaine') {
        actieWerkwoord = 'gebruiken';
        actieWerkwoordJe = 'gebruikt';
        middelNaam = 'cocaïne';
        middelEmoji = '❄️';
    } else if (actiefTraject === 'gokken') {
        actieWerkwoord = 'gokken';
        actieWerkwoordJe = 'gokt';
        middelNaam = 'gokspellen';
        middelEmoji = '🎰';
    }

    const htmlContent = `
        <div class="module-container anatomie-container">
            <style>
                @keyframes slideUpFade { 0% { opacity: 0; transform: translateY(15px); } 100% { opacity: 1; transform: translateY(0); } }
                @keyframes popIn { 0% { opacity: 0; transform: scale(0.8); } 70% { transform: scale(1.04); } 100% { opacity: 1; transform: scale(1); } }
                @keyframes bellSwing { 0%, 100% { transform: rotate(0deg); } 25% { transform: rotate(14deg); } 75% { transform: rotate(-14deg); } }

                .stagger-1 { animation: slideUpFade 0.4s ease forwards; opacity: 0; animation-delay: 0.1s; }
                .stagger-2 { animation: slideUpFade 0.4s ease forwards; opacity: 0; animation-delay: 0.2s; }
                .stagger-3 { animation: slideUpFade 0.4s ease forwards; opacity: 0; animation-delay: 0.3s; }
                .stagger-4 { animation: slideUpFade 0.4s ease forwards; opacity: 0; animation-delay: 0.4s; }

                .pavlov-step {
                    background: #f8fafc;
                    border: 1px solid #e2e8f0;
                    border-radius: 12px;
                    padding: 16px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 12px;
                    opacity: 0;
                    animation: popIn 0.45s ease forwards;
                }
                .pavlov-step-1 { animation-delay: 0.15s; }
                .pavlov-step-2 { animation-delay: 0.55s; }
                .pavlov-step-highlight {
                    background: #eff6ff;
                    border: 1px solid #bfdbfe;
                }
                .pavlov-emojis {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    font-size: 24px;
                    flex-shrink: 0;
                }
                .bell-anim {
                    display: inline-block;
                    animation: bellSwing 1.8s ease-in-out infinite;
                }

                .info-block { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin-bottom: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
                .info-block-border-blue { border-left: 4px solid #3b82f6; }
                .info-block-border-orange { border-left: 4px solid #f59e0b; }
                .info-block-border-red { border-left: 4px solid #ef4444; }
                .info-block-border-green { border-left: 4px solid #10b981; }
            </style>

            <div class="progress-bar-container" style="background: #e2e8f0; height: 6px; border-radius: 3px; margin-bottom: 24px; overflow: hidden; max-width: 700px; margin-left: auto; margin-right: auto;">
                <div class="progress-bar" id="trek-progress-bar" style="width: 20%; background: #2563eb; height: 100%; transition: width 0.4s ease-out;"></div>
            </div>

            <!-- STAP 0: INTRODUCTIE (2 blokken) -->
            <section class="wizard-step active" id="trek-step-intro" style="display: block;">
                <div style="max-width: 700px; margin: 0 auto; padding: 20px; font-family: inherit;">
                    <div style="margin-bottom: 24px;">
                        <span style="font-size: 14px; font-weight: 600; color: #2563eb; text-transform: uppercase; letter-spacing: 0.5px;">Psycho-educatie</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">De anatomie van trek</h2>
                    </div>

                    <div style="display: flex; flex-direction: column; gap: 16px; margin-bottom: 28px;">
                        <div class="stagger-1 info-block info-block-border-blue" style="margin-bottom: 0;">
                            <span style="font-size: 24px; display: block; margin-bottom: 8px;">🌊</span>
                            <p style="margin: 0; font-size: 15px; color: #334155; line-height: 1.6;">
                                <strong>Overweldigend, maar voorspelbaar.</strong> Trek (of 'zucht') kan je plotseling overvallen. Toch volgt dit gevoel een heel logisch en voorspelbaar patroon in je brein.
                            </p>
                        </div>
                        <div class="stagger-2 info-block info-block-border-orange" style="margin-bottom: 0;">
                            <span style="font-size: 24px; display: block; margin-bottom: 8px;">🏄‍♂️</span>
                            <p style="margin: 0; font-size: 15px; color: #334155; line-height: 1.6;">
                                <strong>Surfen op de golf.</strong> In deze korte module ontdek je hoe trek ontstaat, waarom de drang vanzelf weer zakt en hoe je brein herstelt.
                            </p>
                        </div>
                    </div>

                    <div class="stagger-3 button-group" style="display: flex; justify-content: flex-end;">
                        <button type="button" class="btn-primary next-step" data-next="trek-step-1" style="background-color: #2563eb; color: white; border: none; padding: 12px 28px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 15px;">Start de uitleg &rarr;</button>
                    </div>
                </div>
            </section>

            <!-- STAP 1: DE HOND VAN PAVLOV -->
            <section class="wizard-step" id="trek-step-1" style="display: none;">
                <div style="max-width: 700px; margin: 0 auto; padding: 20px; font-family: inherit;">
                    <div style="margin-bottom: 20px;">
                        <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #3b82f6; text-transform: uppercase; letter-spacing: 0.5px;">Stap 1 van 4</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">De hond van Pavlov</h2>
                        <p style="font-size: 15px; color: #475569; margin: 6px 0 0 0;">Om trek te begrijpen, helpt een beroemd experiment over hoe het brein automatische koppelingen maakt.</p>
                    </div>

                    <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 24px;">
                        <div class="pavlov-step pavlov-step-1">
                            <div>
                                <div style="font-size: 12px; font-weight: 800; color: #64748b; text-transform: uppercase;">1. De koppeling</div>
                                <div style="font-size: 14px; color: #334155; margin-top: 2px;">Elke keer als de hond eten krijgt, klinkt eerst een belletje. De hond gaat kwijlen.</div>
                            </div>
                            <div class="pavlov-emojis">
                                <span class="bell-anim">🔔</span><span>+</span><span>🍖</span><span>→</span><span>🐶💧</span>
                            </div>
                        </div>

                        <div class="pavlov-step pavlov-step-2 pavlov-step-highlight">
                            <div>
                                <div style="font-size: 12px; font-weight: 800; color: #1d4ed8; text-transform: uppercase;">2. De reflex</div>
                                <div style="font-size: 14px; color: #1e3a8a; margin-top: 2px;">Na een tijdje is alléén het belletje al genoeg om de hond te laten kwijlen — zelfs zonder eten.</div>
                            </div>
                            <div class="pavlov-emojis">
                                <span class="bell-anim">🔔</span><span>→</span><span>🐶💧</span>
                            </div>
                        </div>
                    </div>

                    <!-- HIER PLAKKEN -->
                    <div class="stagger-3" style="background: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #64748b; padding: 14px 16px; border-radius: 10px; margin-bottom: 24px;">
                        <p style="margin: 0; font-size: 14px; color: #334155; line-height: 1.55;">
                            <strong>Conditionering:</strong> dit aangeleerde koppelen van een prikkel aan een automatische reactie noemen we in de psychologie <em>conditionering</em>.
                        </p>
                    </div>

                    <div class="stagger-4 button-group" style="display: flex; justify-content: space-between;">
                        <button class="btn-secondary prev-step" data-prev="trek-step-intro" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Vorige</button>
                        <button class="btn-primary next-step" data-next="trek-step-1b" style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">Hoe werkt dit bij jou? &rarr;</button>
                    </div>
                </div>
            </section>

            <!-- STAP 2: JOUW BREIN (ZELFDE PRINCIPE BIJ STRESS) -->
            <section class="wizard-step" id="trek-step-1b" style="display: none;">
                <div style="max-width: 700px; margin: 0 auto; padding: 20px; font-family: inherit;">
                    <div style="margin-bottom: 20px;">
                        <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #3b82f6; text-transform: uppercase; letter-spacing: 0.5px;">Stap 2 van 4</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Jouw eigen 'belletje'</h2>
                        <p style="font-size: 15px; color: #475569; margin: 6px 0 0 0;">Bij ${middelNaam} werkt jouw brein precies hetzelfde — bijvoorbeeld bij stress na een drukke dag.</p>
                    </div>

                    <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 20px;">
                        <div class="pavlov-step pavlov-step-1">
                            <div>
                                <div style="font-size: 12px; font-weight: 800; color: #64748b; text-transform: uppercase;">1. De koppeling</div>
                                <div style="font-size: 14px; color: #334155; margin-top: 2px;">Stress + ${actieWerkwoord} geeft even ontspanning. Je brein koppelt die twee aan elkaar.</div>
                            </div>
                            <div class="pavlov-emojis">
                                <span>😫</span><span>+</span><span>${middelEmoji}</span><span>→</span><span>😌</span>
                            </div>
                        </div>

                        <div class="pavlov-step pavlov-step-2 pavlov-step-highlight">
                            <div>
                                <div style="font-size: 12px; font-weight: 800; color: #1d4ed8; text-transform: uppercase;">2. De reflex</div>
                                <div style="font-size: 14px; color: #1e3a8a; margin-top: 2px;">Later is alleen stress (jouw 'belletje') al genoeg voor automatische trek om te ${actieWerkwoord}.</div>
                            </div>
                            <div class="pavlov-emojis">
                                <span>😫</span><span>→</span><span>⚡</span>
                            </div>
                        </div>
                    </div>

                    <div class="stagger-3" style="background: #eff6ff; border: 1px solid #bfdbfe; border-left: 4px solid #3b82f6; padding: 14px 16px; border-radius: 10px; margin-bottom: 24px;">
                        <p style="margin: 0; font-size: 14px; color: #1e40af; line-height: 1.55;">
                            <strong>Goed om te weten:</strong> Trek is dus geen zwakte, maar een automatische reactie op een situatie. Verander je de situatie, dan zakt de trek mee.
                        </p>
                    </div>

                    <div class="stagger-4 button-group" style="display: flex; justify-content: space-between;">
                        <button class="btn-secondary prev-step" data-prev="trek-step-1" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Vorige</button>
                        <button class="btn-primary next-step" data-next="trek-step-2" style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">De Trekgolf &rarr;</button>
                    </div>
                </div>
            </section>

            <!-- STAP 3: DE TREKGOLF -->
            <section class="wizard-step" id="trek-step-2" style="display: none;">
                <div style="max-width: 700px; margin: 0 auto; padding: 20px; font-family: inherit;">
                    <div style="margin-bottom: 20px;">
                        <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #ef4444; text-transform: uppercase; letter-spacing: 0.5px;">Stap 3 van 4</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">De Trekgolf (Urge Surfing)</h2>
                    </div>

                    <div class="info-block info-block-border-red stagger-1">
                        <p style="font-size: 15px; color: #334155; line-height: 1.6; margin: 0 0 12px 0;">
                            Trek voelt vaak alsof het eindeloos blijft oplopen tot je toegeeft. <strong>Dat is een illusie.</strong>
                        </p>
                        <p style="font-size: 15px; color: #334155; line-height: 1.6; margin: 0 0 16px 0;">
                            Net als een golf zwelt de drang aan, bereikt een piek en zakt daarna vanzelf weer weg — ook als je er <em>niet</em> aan toegeeft.
                        </p>
                        
                        <!-- De geanimeerde Wave SVG -->
                        <div class="wave-graphic stagger-2">
                            <span class="wave-label start">Prikkel</span>
                            <span class="wave-label peak">Piekmoment (20-30 min.)</span>
                            <span class="wave-label end">Rust</span>
                            <div class="wave-svg-wrapper">
                                <svg viewBox="0 0 1000 100" preserveAspectRatio="none" class="traveling-wave-svg">
                                    <path class="traveling-wave-path" vector-effect="non-scaling-stroke">
                                        <animate 
                                            attributeName="d" 
                                            dur="6s" 
                                            repeatCount="indefinite"
                                            keyTimes="0; 0.25; 0.5; 0.75; 1"
                                            values="
                                                M 0 80 L 0 80 C 10 80, 25 80, 50 80 C 75 80, 90 80, 100 80 L 1000 80;
                                                M 0 80 L 100 80 C 150 80, 200 50, 250 50 C 300 50, 350 80, 400 80 L 1000 80;
                                                M 0 80 L 300 80 C 380 80, 440 20, 500 20 C 560 20, 620 80, 700 80 L 1000 80;
                                                M 0 80 L 600 80 C 650 80, 700 50, 750 50 C 800 50, 850 80, 900 80 L 1000 80;
                                                M 0 80 L 900 80 C 910 80, 925 80, 950 80 C 975 80, 990 80, 1000 80 L 1000 80
                                            "
                                        />
                                    </path>
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div class="stagger-3 button-group" style="display: flex; justify-content: space-between; margin-top: 24px;">
                        <button class="btn-secondary prev-step" data-prev="trek-step-1b" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Vorige</button>
                        <button class="btn-primary next-step" data-next="trek-step-3" style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">Gewenning &rarr;</button>
                    </div>
                </div>
            </section>

            <!-- STAP 4: TOLERANTIE & CHECKBOX -->
            <section class="wizard-step" id="trek-step-3" style="display: none;">
                <div style="max-width: 700px; margin: 0 auto; padding: 20px; font-family: inherit;">
                    <div style="margin-bottom: 20px;">
                        <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #f59e0b; text-transform: uppercase; letter-spacing: 0.5px;">Stap 4 van 4</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Gewenning (Tolerantie)</h2>
                    </div>

                    <div class="info-block info-block-border-orange stagger-1">
                        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
                            <span style="font-size: 22px;">📈</span>
                            <h4 style="font-size: 16px; margin: 0; color: #1e293b;">Steeds meer nodig</h4>
                        </div>
                        <p style="font-size: 14.5px; color: #475569; line-height: 1.6; margin: 0;">
                            Als je vaak ${actieWerkwoordJe}, wordt je brein minder gevoelig voor dopamine. Je hebt steeds meer ${middelNaam} nodig voor hetzelfde effect — en geniet minder van gewone dingen zoals sport, eten of sociaal contact.
                        </p>
                    </div>

                    <div class="info-block info-block-border-green stagger-2" style="background: #f0fdf4; border-color: #bbf7d0; box-shadow: none;">
                        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
                            <span style="font-size: 22px;">🌱</span>
                            <h4 style="font-size: 16px; margin: 0; color: #166534;">Het goede nieuws: je brein herstelt</h4>
                        </div>
                        <p style="font-size: 14.5px; color: #15803d; line-height: 1.6; margin: 0;">
                            Lukt het om een paar weken (bijna) niet te ${actieWerkwoord}? Dan wordt je brein weer gevoeliger voor dopamine en worden alledaagse dingen vanzelf weer leuker.
                        </p>
                    </div>
                    

                    <div class="stagger-4 button-group" style="display: flex; justify-content: space-between; margin-top: 24px;">
                        <button class="btn-secondary prev-step" data-prev="trek-step-2" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Vorige</button>
                        <button class="btn-primary" id="btn-finish-trek" style="background-color: #10b981; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px; transition: opacity 0.2s;">
                            Module Afronden 🎉
                        </button>
                    </div>
                </div>
            </section>

            <!-- STAP 5: AFRONDING -->
            <section class="wizard-step" id="trek-step-finish" style="display: none;">
                <div style="max-width: 600px; margin: 40px auto; padding: 32px; font-family: inherit; text-align: center; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                    <div class="stagger-1">
                        <div style="font-size: 64px; margin-bottom: 16px;">🌊</div>
                        <h2 style="font-size: 24px; color: #1e293b; margin-bottom: 12px;">Klaar voor de golf</h2>
                        <p style="font-size: 15px; color: #475569; line-height: 1.6; margin-bottom: 28px; max-width: 420px; margin-left: auto; margin-right: auto;">
                            Je weet nu dat trek een tijdelijke, voorspelbare golf is. De volgende keer dat hij opkomt, hoef je er niet aan toe te geven, maar kun je ermee oefenen de trek te verdragen tot deze uitdooft.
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

    // --- EVENT LISTENERS ---
    const containerEl = document.querySelector('.anatomie-container');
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
            
            const afrondBtn = e.target.closest('#btn-finish-trek');
            if (afrondBtn && !afrondBtn.disabled) {
                triggerConfetti();
                showStep('trek-step-finish');
                return;
            }
            
            const backDashBtn = e.target.closest('#btn-back-dashboard');
            if (backDashBtn) {
                if (typeof onComplete === 'function') onComplete();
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

            if (stepId === 'trek-step-2') {
                const svgWrapper = targetStep.querySelector('.wave-svg-wrapper');
                if (svgWrapper) {
                    svgWrapper.innerHTML = svgWrapper.innerHTML;
                }
            }
        }

        const progressBarContainer = containerEl.querySelector('.progress-bar-container');
        const progressBar = containerEl.querySelector('#trek-progress-bar');
        
        if (stepId === 'trek-step-finish') {
            if (progressBarContainer) progressBarContainer.style.display = 'none';
        } else {
            if (progressBarContainer) progressBarContainer.style.display = 'block';
            if (progressBar) {
                const progressMap = {
                    'trek-step-intro': '20%',
                    'trek-step-1': '40%',
                    'trek-step-1b': '60%',
                    'trek-step-2': '80%',
                    'trek-step-3': '100%'
                };
                progressBar.style.width = progressMap[stepId] || '20%';
            }
        }
    }
}