// src/components/modules/risicosituaties/risicosituaties.js

function loadCSS() {
    const cssUrl = new URL('./risicosituaties.css', import.meta.url).href;
    if (!document.querySelector(`link[href="${cssUrl}"]`)) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = cssUrl;
        document.head.appendChild(link);
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g,
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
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

const triggersPerTraject = {
    alcohol: {
        momenten: [
            '🍻 Vrijdagmiddag',
            '🌙 In de avond',
            '🎉 In het weekend',
            '💼 Na werktijd',
            '🍳 Tijdens het koken',
            '🍽️ Bij het eten',
            '💢 Na een ruzie',
            '🌅 Vlak na het opstaan'
        ],
        omgeving: [
            '🍻 De horeca / kroeg',
            '🎈 Een feestje',
            '🏠 Alleen thuis zijn',
            '🛒 De supermarkt',
            '👥 Bepaalde vrienden',
            '🍽️ Restaurant',
            '🥂 Werkborrel',
            '👔 Collega\'s',
            '✈️ Vakantie'
        ],
        gevoelens: [
            '😫 Stress',
            '🥱 Verveling',
            '👤 Eenzaamheid',
            '🌪️ Onrust',
            '🌧️ Somberheid',
            '😁 Blijdschap',
            '😡 Boosheid',
            '😴 Vermoeidheid',
            '🛀 Ontspanning',
            '🍽️ Honger'
        ],
        afleiding: [
            '🚶 Wandelen',
            '💪 Sporten',
            '📱 Telefoongebruik',
            '🎧 Muziek',
            '📞 Iemand bellen / spreken / opzoeken',
            '📺 Tv kijken',
            '🎮 Gamen',
            '🧹 Opruimen'
        ]
    },
    cannabis: {
        momenten: [
            '🌙 In de avond',
            '🛌 Voor het slapen',
            '💼 Na werktijd',
            '🎉 In het weekend',
            '🍽️ Na het eten',
            '🌅 Vlak na het opstaan',
            '🎮 Tijdens het gamen / tv kijken',
            '📅 Vrijdagmiddag',
            '💢 Na een ruzie'
        ],
        omgeving: [
            '🏠 Alleen thuis zijn',
            '🏪 De coffeeshop',
            '👥 Bepaalde vrienden',
            '🎈 Een feestje',
            '📍 Bekende blowplekken',
            '🛋️ Op de bank',
            '👔 Collega\'s',
            '✈️ Vakantie'
        ],
        gevoelens: [
            '🥱 Verveling',
            '😫 Stress',
            '🌪️ Onrust',
            '🌧️ Somberheid',
            '👤 Eenzaamheid',
            '🛌 Slaapproblemen',
            '😴 Vermoeidheid',
            '😡 Boosheid',
            '🛀 Ontspanning',
            '😁 Blijdschap'
        ],
        afleiding: [
            '🚶 Wandelen',
            '💪 Sporten',
            '🍳 Koken / iets klaarmaken',
            '🎧 Muziek',
            '📞 Iemand bellen / spreken / opzoeken',
            '🚴 Fietsen',
            '🧹 Opruimen',
            '📺 Tv kijken / gamen'
        ]
    },
    cocaine: {
        momenten: [
            '🎉 In het weekend',
            '🍺 Na het drinken van alcohol',
            '🌙 Laat in de avond / nacht',
            '📅 Vrijdagmiddag',
            '💶 Salarisdag',
            '💼 Na een drukke werkweek',
            '🪩 Tijdens een afterparty',
            '💢 Na een ruzie'
        ],
        omgeving: [
            '🍻 De horeca / kroeg / club',
            '🎈 Een feestje',
            '👥 Bepaalde vrienden',
            '🏠 Alleen thuis zijn',
            '🎪 Festival',
            '📍 Plekken waar gebruikt wordt',
            '🥂 Werkborrel / collega\'s',
            '✈️ Vakantie'
        ],
        gevoelens: [
            '⚡ Opgewonden / zin in feest',
            '😫 Stress',
            '🥱 Verveling',
            '🌧️ Somberheid',
            '👤 Eenzaamheid',
            '🌪️ Onrust',
            '😔 Onzekerheid',
            '😡 Boosheid',
            '😴 Vermoeidheid',
            '😁 Blijdschap'
        ],
        afleiding: [
            '🚶 Wandelen',
            '💪 Sporten',
            '🚿 Douchen / koud water',
            '🎧 Muziek',
            '📞 Iemand bellen / spreken / opzoeken',
            '🍳 Koken / iets klaarmaken',
            '🎮 Gamen / tv kijken',
            '🧹 Opruimen'
        ]
    },
    gokken: {
        momenten: [
            '🌙 \'s Avonds op telefoon / laptop',
            '💶 Salarisdag / geld op rekening',
            '⚽ Tijdens live sportwedstrijden',
            '🎉 In het weekend',
            '📉 Na een verlies (terug willen winnen)',
            '💼 Na werktijd',
            '📅 Vrijdagmiddag',
            '💢 Na een ruzie'
        ],
        omgeving: [
            '🏠 Alleen thuis zijn',
            '🌐 Gokwebsites & apps',
            '🎰 Casino / speelhal / gokkast',
            '📈 Beurs- / cryptonieuws',
            '📧 Gokreclames / mails',
            '👥 Bepaalde vrienden',
            '🍻 De kroeg (gokkast)',
            '👔 Collega\'s'
        ],
        gevoelens: [
            '🥱 Verveling',
            '⚡ Opgewonden / kick zoeken',
            '😫 Stress',
            '🌪️ Onrust',
            '💸 Geldzorgen / financiële druk',
            '🌧️ Somberheid',
            '👤 Eenzaamheid',
            '😡 Boosheid',
            '😴 Vermoeidheid',
            '😁 Blijdschap'
        ],
        afleiding: [
            '🚶 Wandelen',
            '💪 Sporten',
            '🍳 Koken / iets klaarmaken',
            '🎧 Muziek',
            '📞 Iemand bellen / spreken / opzoeken',
            '🚿 Douchen / koud water',
            '📺 Tv kijken',
            '🧹 Opruimen'
        ]
    }
};

export function renderRisicosituaties(containerElement, onComplete) {
    loadCSS();
    window.scrollTo(0, 0);

    const container = containerElement || document.getElementById('app-content');
    if (!container) return;

    const actiefTraject = localStorage.getItem('actieveVerslaving') || 'alcohol';
    const storageKey = `arminius_risicosituaties_data_${actiefTraject}`;
    const trajectOpties = triggersPerTraject[actiefTraject] || triggersPerTraject.alcohol;

    let actieWerkwoord = 'gebruiken';
    if (actiefTraject === 'alcohol') actieWerkwoord = 'drinken';
    else if (actiefTraject === 'cannabis') actieWerkwoord = 'blowen';
    else if (actiefTraject === 'gokken') actieWerkwoord = 'gokken';

    const categorieen = [
        {
            id: 'momenten',
            icon: '⏱️',
            titel: 'Momenten & Gewoontes',
            desc: 'Tijdstippen of routines die gekoppeld zijn aan de behoefte.',
            opties: trajectOpties.momenten,
            accent: '#3b82f6'
        },
        {
            id: 'omgeving',
            icon: '📍',
            titel: 'Mensen & Plaatsen',
            desc: `Omgevingen of gezelschap die trek in ${actieWerkwoord} oproepen.`,
            opties: trajectOpties.omgeving,
            accent: '#f59e0b'
        },
        {
            id: 'gevoelens',
            icon: '🎭',
            titel: 'Gevoelens',
            desc: 'Emoties of lichamelijke toestanden die direct trek triggeren.',
            opties: trajectOpties.gevoelens,
            accent: '#8b5cf6'
        }
    ];

    const afleidingActies = trajectOpties.afleiding;

    function getPrioritizedActions(situatie, traject) {
        const actieDrinken = '🥤 Iets anders te drinken pakken (water/fris)';
        const actieFrisseLucht = '🌬️ Even naar buiten voor frisse lucht';
        const actieHanden = '🪥 Iets met mijn handen doen / tandenpoetsen';
        const actieGeenAlcohol = '🚫 Geen alcohol drinken op dit moment';
        const actieNaarHuis = '🏠 Direct naar huis gaan';
        const actieTelefoonWeg = '📵 Telefoon of laptop direct wegleggen';
        const actieAppSluiten = '❌ Website of app meteen sluiten';

        const actieWeggaan = '🚪 Weggaan uit de situatie';
        const actieAfleiding = '🧩 Afleiding zoeken';
        const actiePraten = '💬 Er met iemand over praten';
        const actieAccepteren = '🧠 Tegen mezelf zeggen dat de drang weggaat';
        const actieAdem = '🫁 Een ademhalingsoefening';
        const actieTellen = '🔢 Tot 10 tellen';

        let baseActions = [actieAfleiding, actiePraten, actieAccepteren, actieAdem, actieTellen];
        if (traject === 'alcohol') baseActions.unshift(actieDrinken);
        else if (traject === 'cannabis') baseActions.unshift(actieFrisseLucht, actieHanden);
        else if (traject === 'cocaine') baseActions.unshift(actieGeenAlcohol, actieNaarHuis);
        else if (traject === 'gokken') baseActions.unshift(actieTelefoonWeg, actieAppSluiten);

        const sit = situatie.toLowerCase();
        let priority = [];

        const weggaanSituaties = [
            'ruzie', 'supermarkt', 'horeca', 'kroeg', 'club', 'werkborrel',
            'onrust', 'boosheid', 'stress', 'feest', 'festival', 'vrienden',
            'coffeeshop', 'blowplek', 'afterparty', 'gebruikt wordt', 'casino', 'speelhal', 'gokkast'
        ];
        const weggaanIsLogisch = weggaanSituaties.some(kw => sit.includes(kw));

        if (weggaanIsLogisch) priority.push(actieWeggaan);

        if (traject === 'gokken' && (sit.includes('telefoon') || sit.includes('website') || sit.includes('app') || sit.includes('sport') || sit.includes('beurs') || sit.includes('reclame') || sit.includes('salaris') || sit.includes('verlies'))) {
            priority.push(actieTelefoonWeg, actieAppSluiten, actieAfleiding);
        } else if (traject === 'cocaine' && (sit.includes('alcohol') || sit.includes('kroeg') || sit.includes('club') || sit.includes('feest') || sit.includes('festival') || sit.includes('afterparty') || sit.includes('borrel'))) {
            priority.push(actieGeenAlcohol, actieNaarHuis, actiePraten);
        } else if (traject === 'cannabis' && (sit.includes('avond') || sit.includes('slapen') || sit.includes('bank') || sit.includes('eten') || sit.includes('gamen'))) {
            priority.push(actieFrisseLucht, actieHanden, actieAfleiding);
        } else if (sit.includes('restaurant') || sit.includes('koken')) {
            if (traject === 'alcohol') priority.push(actieDrinken);
            priority.push(actieTellen, actieAfleiding);
        } else if (sit.includes('alleen') || sit.includes('avond') || sit.includes('verveling') || sit.includes('eenzaam') || sit.includes('weekend') || sit.includes('slapen')) {
            if (traject === 'gokken') priority.push(actieTelefoonWeg);
            priority.push(actieAfleiding, actieAccepteren, actiePraten);
        } else if (sit.includes('ontspanning') || sit.includes('blijdschap') || sit.includes('vakantie')) {
            if (traject === 'alcohol') priority.push(actieDrinken);
            priority.push(actieAccepteren, actieAfleiding);
        } else if (sit.includes('stress') || sit.includes('boos') || sit.includes('ruzie') || sit.includes('onrust') || sit.includes('geldzorgen')) {
            priority.push(actieAdem, actieTellen, actiePraten);
        } else {
            if (traject === 'alcohol') priority.push(actieDrinken);
            else if (traject === 'cannabis') priority.push(actieFrisseLucht);
            else if (traject === 'cocaine') priority.push(actieGeenAlcohol);
            else if (traject === 'gokken') priority.push(actieTelefoonWeg);
            priority.push(actieAfleiding, actiePraten);
        }

        let all = [...new Set([...priority, ...baseActions])];
        if (!weggaanIsLogisch) all.push(actieWeggaan);

        return all;
    }

    let data = JSON.parse(localStorage.getItem(storageKey)) || {
        momenten: [],
        omgeving: [],
        gevoelens: [],
        top3: []
    };

    let activeActionSlot = 0; // Houdt bij welke Top 3-kaart openstaat in Stap 3
    const expandedCopingSlots = new Set();

    container.innerHTML = `
        <div style="padding: 20px;">
            <style>
                .risico-acc-card {
                    background: #ffffff;
                    border: 1px solid #e2e8f0;
                    border-radius: 14px;
                    margin-bottom: 14px;
                    overflow: hidden;
                    box-shadow: 0 2px 6px rgba(0,0,0,0.03);
                    transition: border-color 0.2s;
                }
                .risico-acc-card.open {
                    border-color: #93c5fd;
                }
                .risico-acc-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 16px 18px;
                    cursor: pointer;
                    user-select: none;
                    gap: 12px;
                }
                .risico-acc-body {
                    display: none;
                    padding: 0 18px 18px 18px;
                    border-top: 1px solid #f1f5f9;
                }
                .risico-acc-card.open .risico-acc-body {
                    display: block;
                    padding-top: 14px;
                }
                .risico-acc-chevron {
                    color: #64748b;
                    font-size: 13px;
                    transition: transform 0.2s;
                    flex-shrink: 0;
                }
                .risico-acc-card.open .risico-acc-chevron {
                    transform: rotate(180deg);
                }
                .count-pill {
                    font-size: 12px;
                    font-weight: 700;
                    padding: 3px 10px;
                    border-radius: 999px;
                    background: #f1f5f9;
                    color: #64748b;
                    white-space: nowrap;
                }
                .count-pill.has-items {
                    background: #dbeafe;
                    color: #1d4ed8;
                }
                .count-pill.done {
                    background: #dcfce7;
                    color: #15803d;
                }
                .top3-choice-chip {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 14px;
    border-radius: 999px;
    border: 1px solid #cbd5e1;
    background: #ffffff;
    color: #1e293b;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
    line-height: 1.3;
}
.top3-choice-chip:hover {
    border-color: #93c5fd;
    background: #f8fafc;
}
.top3-choice-chip.selected {
    border-color: #3b82f6;
    background: #eff6ff;
    color: #1e3a8a;
}
.top3-choice-badge {
    background: #2563eb;
    color: #ffffff;
    font-size: 11px;
    font-weight: 800;
    padding: 2px 7px;
    border-radius: 999px;
    line-height: 1.2;
}
.top3-clean-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 14px 16px;
    border-radius: 14px;
    border: 1px solid #bbf7d0;
    background: #f0fdf4;
    margin-bottom: 10px;
}
.top3-clean-card.empty {
    border: 1px dashed #cbd5e1;
    background: #f8fafc;
    color: #94a3b8;
}
.top3-clean-rank {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    background: #2563eb;
    color: #ffffff;
    font-weight: 800;
    font-size: 14px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}
.top3-clean-card.empty .top3-clean-rank {
    background: #e2e8f0;
    color: #64748b;
}
.top3-clean-title {
    font-size: 15px;
    font-weight: 700;
    color: #1e293b;
    line-height: 1.35;
}
.top3-clean-controls {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
}
.top3-mini-btn {
    background: rgba(255, 255, 255, 0.85);
    border: 1px solid #cbd5e1;
    color: #334155;
    width: 28px;
    height: 28px;
    border-radius: 8px;
    font-weight: 700;
    font-size: 13px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0;
}
.top3-mini-btn:disabled {
    opacity: 0.3;
    cursor: default;
}
                .move-btn:disabled {
                    opacity: 0.3;
                    cursor: default;
                }
            </style>

            <div class="progress-bar-container" style="background: #e2e8f0; height: 6px; border-radius: 3px; margin-bottom: 24px; overflow: hidden; max-width: 700px; margin-left: auto; margin-right: auto;">
                <div class="progress-bar" id="risico-progress-bar" style="width: 20%; background: #2563eb; height: 100%; transition: width 0.4s ease-out;"></div>
            </div>
            
            <div class="module-container risico-container" style="max-width: 700px; margin: 0 auto;">
                <div style="margin-bottom: 24px;" id="risico-main-header">
                    <span style="font-size: 14px; font-weight: 600; color: #2563eb; text-transform: uppercase; letter-spacing: 0.5px;">Zelfonderzoek</span>
                    <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Jouw Risicosituaties</h2>
                </div>

                <!-- STAP 0: INTRODUCTIE (2 blokken) -->
                <section class="wizard-step active" id="step-0-intro" style="display: block;">
                    <div style="display: flex; flex-direction: column; gap: 16px; margin-bottom: 28px;">
                        <div class="stagger-1 info-block info-block-border-yellow" style="margin-bottom: 0;">
                            <span style="font-size: 24px; display: block; margin-bottom: 8px;">🎯</span>
                            <p style="margin: 0; font-size: 15px; color: #334155; line-height: 1.6;">
                                <strong>De rode knoppen van je brein.</strong> Specifieke momenten, plekken of gevoelens koppelt je brein direct aan ${actieWerkwoord}. Door ze te herkennen, word je niet meer overvallen.
                            </p>
                        </div>
                        <div class="stagger-2 info-block info-block-border-green" style="margin-bottom: 0;">
                            <span style="font-size: 24px; display: block; margin-bottom: 8px;">🛡️</span>
                            <p style="margin: 0; font-size: 15px; color: #334155; line-height: 1.6;">
                                <strong>Jouw Top 3 & plan.</strong> We verzamelen je triggers, kiezen je 3 belangrijkste valkuilen en koppelen daar direct concrete acties aan.
                            </p>
                        </div>
                    </div>

                    <div class="stagger-3 button-group" style="display: flex; justify-content: flex-end;">
                        <button type="button" class="btn-primary next-step" data-next="step-1-triggers" style="background-color: #2563eb; color: white; border: none; padding: 12px 28px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 15px;">Start Zelfonderzoek &rarr;</button>
                    </div>
                </section>

                <!-- STAP 1: TRIGGERS SELECTEREN (Accordeon, 1 tegelijk open) -->
                <section class="wizard-step" id="step-1-triggers" style="display: none;">
                    <div class="stagger-1" style="margin-bottom: 20px;">
                        <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #3b82f6; text-transform: uppercase; letter-spacing: 0.5px;">Stap 1 van 3</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Wat zijn jouw triggers?</h2>
                        <p style="font-size: 15px; color: #475569; line-height: 1.5; margin-top: 6px;">
                            Open elke categorie en tik aan wat je herkent.
                        </p>
                    </div>

                    <div id="step1-accordions">
                        ${categorieen.map((cat, idx) => {
                            const customOpties = data[cat.id].filter(optie => !cat.opties.includes(optie));
                            const allItems = [
                                ...cat.opties.map(optie => ({ val: optie, label: optie, isSelected: data[cat.id].includes(optie) })),
                                ...customOpties.map(optie => ({ val: optie, label: `✏️ ${optie}`, isSelected: true }))
                            ];
                            const visibleItems = [
                                ...allItems.slice(0, 4),
                                ...allItems.slice(4).filter(item => item.isSelected)
                            ];
                            const hiddenItems = allItems.slice(4).filter(item => !item.isSelected);
                            const count = data[cat.id].length;

                            return `
                            <div class="risico-acc-card ${idx === 0 ? 'open' : ''}" data-cat="${cat.id}" style="border-left: 4px solid ${cat.accent};">
                                <div class="risico-acc-header step1-acc-toggle">
                                    <div style="display: flex; align-items: center; gap: 10px; min-width: 0;">
                                        <span style="font-size: 22px;">${cat.icon}</span>
                                        <span style="font-size: 16px; font-weight: 700; color: #1e293b;">${cat.titel}</span>
                                    </div>
                                    <div style="display: flex; align-items: center; gap: 8px;">
                                        <span class="count-pill ${count > 0 ? 'has-items' : ''}" id="pill-cat-${cat.id}">${count} gekozen</span>
                                        <span class="risico-acc-chevron">▼</span>
                                    </div>
                                </div>
                                <div class="risico-acc-body">
                                    <p style="font-size: 14px; color: #64748b; margin: 0 0 14px 0;">${cat.desc}</p>
                                    
                                    <div class="chip-group risico-category" data-cat="${cat.id}">
                                        ${visibleItems.map(item => `<div class="risico-chip ${item.isSelected ? 'selected' : ''}" data-value="${escapeHtml(item.val)}">${escapeHtml(item.label)}</div>`).join('')}

                                        ${hiddenItems.length > 0 ? `
                                            <div class="chip-group more-risico-${cat.id}" style="display: none; margin: 0; width: 100%;">
                                                ${hiddenItems.map(item => `<div class="risico-chip ${item.isSelected ? 'selected' : ''}" data-value="${escapeHtml(item.val)}">${escapeHtml(item.label)}</div>`).join('')}
                                            </div>
                                        ` : ''}
                                    </div>

                                    ${hiddenItems.length > 0 ? `
                                        <button type="button" class="btn-more-risico" data-target="more-risico-${cat.id}" style="background: none; border: none; color: #2563eb; font-weight: 600; cursor: pointer; padding: 0; font-size: 14px; margin-bottom: 14px;">+ Meer voorbeelden...</button>
                                    ` : ''}

                                    <div class="custom-input-wrapper">
                                        <input type="text" class="custom-risico-input input-custom-${cat.id}" placeholder="+ Voeg eigen situatie toe...">
                                        <button type="button" class="btn-add-custom btn-add-cat" data-target="${cat.id}">Toevoegen</button>
                                    </div>
                                </div>
                            </div>
                            `;
                        }).join('')}
                    </div>

                    <div class="button-group" style="display: flex; justify-content: space-between; margin-top: 28px;">
                        <button type="button" class="btn-secondary prev-step" data-prev="step-0-intro" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Vorige</button>
                        <button type="button" class="btn-primary" id="btn-to-step2" style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">Kies je Top 3 &rarr;</button>
                    </div>
                </section>

                <!-- STAP 2: ALLEEN TOP 3 KIEZEN & RANGSCHIKKEN -->
                <section class="wizard-step" id="step-2-top3" style="display: none;">
                    <div style="margin-bottom: 20px;">
                        <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #2563eb; text-transform: uppercase; letter-spacing: 0.5px;">Stap 2 van 3</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Kies je Top 3 valkuilen</h2>
                        <p style="font-size: 15px; color: #475569; line-height: 1.5; margin-top: 6px;">
                            Tik hieronder op maximaal 3 situaties die voor jou het lastigst zijn.
                        </p>
                    </div>

                    <div class="info-block info-block-border-blue" style="padding: 18px; margin-bottom: 18px;">
                        <div style="font-size: 13px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 10px;">
                            Jouw gekozen triggers
                        </div>
                        <div class="chip-group" id="step2-all-sources"></div>
                    </div>

                    <div class="info-block info-block-border-green" style="padding: 18px; margin-bottom: 24px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                            <span style="font-size: 16px; font-weight: 700; color: #1e293b;">Jouw Top 3</span>
                            <span id="top3-counter-pill" class="count-pill">0 / 3 gekozen</span>
                        </div>
                        <div id="top3-rank-list"></div>
                    </div>

                    <div class="button-group" style="display: flex; justify-content: space-between;">
                        <button type="button" class="btn-secondary prev-step" data-prev="step-1-triggers" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">&larr; Vorige</button>
                        <button type="button" class="btn-primary" id="btn-to-step3" style="background-color: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">Koppel acties &rarr;</button>
                    </div>
                </section>

                <!-- STAP 3: ACTIES KOPPELEN (1 valkuil tegelijk open) -->
                <section class="wizard-step" id="step-3-actions" style="display: none;">
                    <div style="margin-bottom: 20px;">
                        <span class="step-indicator" style="font-size: 14px; font-weight: 600; color: #10b981; text-transform: uppercase; letter-spacing: 0.5px;">Stap 3 van 3</span>
                        <h2 style="font-size: 24px; color: #1e293b; margin-top: 4px;">Koppel helpende acties</h2>
                        <p style="font-size: 15px; color: #475569; line-height: 1.5; margin-top: 6px;">
                            Kies per valkuil minstens één actie die jou helpt om niet toe te geven.
                        </p>
                    </div>

                    <div id="actions-accordion-list"></div>

                    <div class="button-group" style="display: flex; justify-content: space-between; margin-top: 28px;">
                        <button type="button" class="btn-secondary prev-step" data-prev="step-2-top3" style="background-color: #64748b; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">
                            &larr; Vorige
                        </button>
                        <button type="button" id="btn-finish-risico" style="background-color: #10b981; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px; transition: opacity 0.2s;" disabled>
                            Opslaan & Afronden 🎉
                        </button>
                    </div>
                </section>

                <!-- STAP 4: AFRONDING -->
                <section class="wizard-step" id="step-4-success" style="display: none;">
                    <div style="max-width: 600px; margin: 40px auto; padding: 32px; text-align: center; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                        <div class="stagger-1">
                            <div style="font-size: 64px; margin-bottom: 16px;">⚠️</div>
                            <h2 style="font-size: 24px; color: #1e293b; margin-bottom: 12px;">Valkuilen in kaart!</h2>
                            <p style="font-size: 15px; color: #475569; line-height: 1.6; margin-bottom: 28px;">
                                Je hebt je belangrijkste risicosituaties én je tegenacties scherp. Dit vormt straks de basis voor jouw persoonlijke Signaleringsplan.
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

    const pageContainer = container.querySelector('.risico-container');

    function updateCategoryPill(catId) {
        const pill = pageContainer.querySelector(`#pill-cat-${catId}`);
        if (!pill) return;
        const count = data[catId].length;
        pill.textContent = `${count} gekozen`;
        pill.classList.toggle('has-items', count > 0);
    }

    if (pageContainer) {
        pageContainer.addEventListener('click', (e) => {
            // Navigatie
            const nextBtn = e.target.closest('.next-step');
            if (nextBtn) {
                showStep(nextBtn.getAttribute('data-next'));
                return;
            }
            const prevBtn = e.target.closest('.prev-step');
            if (prevBtn) {
                const target = prevBtn.getAttribute('data-prev');
                if (target === 'step-2-top3') renderStep2Top3();
                showStep(target);
                return;
            }

            // Stap 1: Accordeon openen/sluiten (steeds max. 1 open)
            const step1Toggle = e.target.closest('.step1-acc-toggle');
            if (step1Toggle) {
                const card = step1Toggle.closest('.risico-acc-card');
                const wasOpen = card.classList.contains('open');
                pageContainer.querySelectorAll('#step1-accordions .risico-acc-card').forEach(c => c.classList.remove('open'));
                if (!wasOpen) card.classList.add('open');
                return;
            }

            // Stap 1: Categorie chip klikken
            const catChip = e.target.closest('#step-1-triggers .risico-chip');
            if (catChip) {
                const categoryId = catChip.closest('.risico-category').getAttribute('data-cat');
                const val = catChip.getAttribute('data-value');

                catChip.classList.toggle('selected');
                if (catChip.classList.contains('selected')) {
                    if (!data[categoryId].includes(val)) data[categoryId].push(val);
                } else {
                    data[categoryId] = data[categoryId].filter(v => v !== val);
                }
                updateCategoryPill(categoryId);
                return;
            }

            // Stap 1: Custom toevoegen
            const btnAddCat = e.target.closest('.btn-add-cat');
            if (btnAddCat) {
                const categoryId = btnAddCat.getAttribute('data-target');
                const inputEl = pageContainer.querySelector(`.input-custom-${categoryId}`);
                const val = inputEl.value.trim();

                if (val && !data[categoryId].includes(val)) {
                    data[categoryId].push(val);
                    const newChip = document.createElement('div');
                    newChip.className = 'risico-chip selected';
                    newChip.setAttribute('data-value', val);
                    newChip.textContent = `✏️ ${val}`;
                    pageContainer.querySelector(`.risico-category[data-cat="${categoryId}"]`).appendChild(newChip);
                    updateCategoryPill(categoryId);
                }
                inputEl.value = '';
                return;
            }

            // Stap 1: Meer voorbeelden tonen/verbergen
            const btnMoreRisico = e.target.closest('.btn-more-risico');
            if (btnMoreRisico) {
                const targetClass = btnMoreRisico.getAttribute('data-target');
                const targetDiv = btnMoreRisico.closest('.risico-acc-body').querySelector(`.${targetClass}`);
                if (targetDiv) {
                    const isHidden = targetDiv.style.display === 'none';
                    targetDiv.style.display = isHidden ? 'flex' : 'none';
                    btnMoreRisico.textContent = isHidden
                        ? '- Minder voorbeelden...'
                        : '+ Meer voorbeelden...';
                }
                return;
            }

            // Van Stap 1 naar Stap 2 (Top 3 kiezen)
            const btnToStep2 = e.target.closest('#btn-to-step2');
            if (btnToStep2) {
                const alleGeselecteerd = [...data.momenten, ...data.omgeving, ...data.gevoelens];
                if (alleGeselecteerd.length === 0) {
                    alert("Selecteer in ieder geval één risicosituatie om verder te gaan.");
                    return;
                }
                data.top3 = data.top3.filter(t => alleGeselecteerd.includes(t.situatie));
                renderStep2Top3();
                showStep('step-2-top3');
                return;
            }

            // Stap 2: Trigger aan/uit klikken voor Top 3
            const pickChip = e.target.closest('.step2-pick-chip');
            if (pickChip) {
                const sit = pickChip.getAttribute('data-situatie');
                const index = data.top3.findIndex(i => i.situatie === sit);
                if (index > -1) {
                    data.top3.splice(index, 1);
                } else if (data.top3.length < 3) {
                    data.top3.push({ situatie: sit, acties: [] });
                }
                renderStep2Top3();
                return;
            }

            // Stap 2: Omhoog / omlaag verplaatsen of verwijderen in Top 3
            const moveUpBtn = e.target.closest('.btn-rank-up');
            if (moveUpBtn) {
                const idx = parseInt(moveUpBtn.getAttribute('data-index'), 10);
                if (idx > 0) {
                    [data.top3[idx - 1], data.top3[idx]] = [data.top3[idx], data.top3[idx - 1]];
                    renderStep2Top3();
                }
                return;
            }
            const moveDownBtn = e.target.closest('.btn-rank-down');
            if (moveDownBtn) {
                const idx = parseInt(moveDownBtn.getAttribute('data-index'), 10);
                if (idx < data.top3.length - 1) {
                    [data.top3[idx + 1], data.top3[idx]] = [data.top3[idx], data.top3[idx + 1]];
                    renderStep2Top3();
                }
                return;
            }
            const removeTopBtn = e.target.closest('.btn-rank-remove');
            if (removeTopBtn) {
                const idx = parseInt(removeTopBtn.getAttribute('data-index'), 10);
                data.top3.splice(idx, 1);
                renderStep2Top3();
                return;
            }

            // Van Stap 2 naar Stap 3 (Acties koppelen)
            const btnToStep3 = e.target.closest('#btn-to-step3');
            if (btnToStep3 && !btnToStep3.disabled) {
                activeActionSlot = 0;
                renderStep3Actions();
                showStep('step-3-actions');
                return;
            }

            // Stap 3: Accordeon wisselen tussen valkuil 1, 2 en 3
            const step3Toggle = e.target.closest('.step3-acc-toggle');
            if (step3Toggle) {
                const idx = parseInt(step3Toggle.getAttribute('data-index'), 10);
                activeActionSlot = activeActionSlot === idx ? -1 : idx;
                renderStep3Actions();
                return;
            }

            // Stap 3: Meer voorbeelden acties openklappen
            const moreCopingBtn = e.target.closest('.btn-more-coping');
if (moreCopingBtn) {
    const slotIdx = parseInt(moreCopingBtn.getAttribute('data-slot'), 10);
    if (expandedCopingSlots.has(slotIdx)) {
        expandedCopingSlots.delete(slotIdx);
    } else {
        expandedCopingSlots.add(slotIdx);
    }
    renderStep3Actions();
    return;
}

// Stap 3: Coping chip klikken
            const copingChip = e.target.closest('.coping-chip');
            if (copingChip) {
                const rankIndex = parseInt(copingChip.getAttribute('data-slot'), 10);
                const actie = copingChip.getAttribute('data-actie');
                const top3Item = data.top3[rankIndex];

                if (top3Item) {
                    if (!top3Item.acties.includes(actie)) {
                        top3Item.acties.push(actie);
                    } else {
                        top3Item.acties = top3Item.acties.filter(a => a !== actie);
                    }
                    renderStep3Actions();
                }
                return;
            }

            // Stap 3: Custom actie toevoegen
            const btnAddCoping = e.target.closest('.btn-add-coping');
            if (btnAddCoping) {
                const rankIndex = parseInt(btnAddCoping.getAttribute('data-index'), 10);
                const body = btnAddCoping.closest('.risico-acc-body');
                const inputEl = body.querySelector('.input-coping');
                const actie = inputEl.value.trim();
                const top3Item = data.top3[rankIndex];

                if (actie && top3Item && !top3Item.acties.includes(actie)) {
                    top3Item.acties.push(`✏️ ${actie}`);
                    renderStep3Actions();
                }
                return;
            }

            // Afronden
            const btnFinish = e.target.closest('#btn-finish-risico');
            if (btnFinish && !btnFinish.disabled) {
                localStorage.setItem(storageKey, JSON.stringify(data));
                triggerConfetti();
                showStep('step-4-success');
                return;
            }

            // Terug naar dashboard
            const btnDash = e.target.closest('#btn-back-dashboard-final');
            if (btnDash) {
                if (typeof onComplete === 'function') onComplete();
                return;
            }
        });

        // Enter-toets voor eigen invoervelden
        pageContainer.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && e.target.classList.contains('custom-risico-input')) {
                e.preventDefault();
                const addBtn = e.target.nextElementSibling;
                if (addBtn) addBtn.click();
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
        const progressBar = container.querySelector('#risico-progress-bar');
        const mainHeader = container.querySelector('#risico-main-header');

        if (stepId === 'step-4-success') {
            if (progressBarContainer) progressBarContainer.style.display = 'none';
            if (mainHeader) mainHeader.style.display = 'none';
        } else {
            if (progressBarContainer) progressBarContainer.style.display = 'block';
            if (mainHeader) mainHeader.style.display = 'block';

            if (progressBar) {
                const progressMap = {
                    'step-0-intro': '20%',
                    'step-1-triggers': '45%',
                    'step-2-top3': '72%',
                    'step-3-actions': '100%'
                };
                progressBar.style.width = progressMap[stepId] || '20%';
            }
        }
    }

    function renderStep2Top3() {
    const alleGeselecteerd = [...new Set([...data.momenten, ...data.omgeving, ...data.gevoelens])];
    const targetCount = Math.min(3, alleGeselecteerd.length);

    const sourcesDiv = pageContainer.querySelector('#step2-all-sources');
    if (sourcesDiv) {
        sourcesDiv.innerHTML = alleGeselecteerd.map(sit => {
            const rankIdx = data.top3.findIndex(i => i.situatie === sit);
            const inTop = rankIdx > -1;
            return `
                <button type="button" class="top3-choice-chip step2-pick-chip ${inTop ? 'selected' : ''}" data-situatie="${escapeHtml(sit)}">
                    <span>${escapeHtml(sit)}</span>
                    ${inTop ? `<span class="top3-choice-badge">#${rankIdx + 1}</span>` : ''}
                </button>
            `;
        }).join('');
    }

    const pill = pageContainer.querySelector('#top3-counter-pill');
    if (pill) {
        pill.textContent = `${data.top3.length} / ${targetCount} gekozen`;
        pill.className = `count-pill ${data.top3.length >= targetCount && targetCount > 0 ? 'done' : (data.top3.length > 0 ? 'has-items' : '')}`;
    }

    const rankList = pageContainer.querySelector('#top3-rank-list');
    if (rankList) {
        let rowsHTML = '';
for (let i = 0; i < targetCount; i++) {
    const item = data.top3[i];
    if (item) {
        rowsHTML += `
            <div class="top3-clean-card">
                <div style="display: flex; align-items: center; gap: 12px; min-width: 0; flex: 1;">
                    <span class="top3-clean-rank">${i + 1}</span>
                    <span class="top3-clean-title">${escapeHtml(item.situatie)}</span>
                </div>
                <div class="top3-clean-controls">
                    <button type="button" class="top3-mini-btn btn-rank-remove" data-index="${i}" style="color: #dc2626;" title="Verwijderen">✕</button>
                    <span style="color: #94a3b8; font-size: 14px; letter-spacing: -1px; padding-left: 2px;">⋮⋮</span>
                </div>
            </div>
        `;
    } else {
        rowsHTML += `
            <div class="top3-clean-card empty">
                <div style="display: flex; align-items: center; gap: 12px;">
                    <span class="top3-clean-rank">${i + 1}</span>
                    <span style="font-size: 14px;">Tik hierboven op jouw #${i + 1} valkuil...</span>
                </div>
            </div>
        `;
    }
}
rankList.innerHTML = rowsHTML;
    }

    const btnNext = pageContainer.querySelector('#btn-to-step3');
    if (btnNext) {
        btnNext.disabled = targetCount === 0 || data.top3.length < targetCount;
        btnNext.style.opacity = btnNext.disabled ? '0.5' : '1';
    }
}

    function renderStep3Actions() {
        const listEl = pageContainer.querySelector('#actions-accordion-list');
        if (!listEl) return;

        listEl.innerHTML = data.top3.map((item, idx) => {
            const isOpen = idx === activeActionSlot;
            const hasActions = item.acties.length > 0;
            const isMoreOpen = expandedCopingSlots.has(idx);

            const allPrioritized = getPrioritizedActions(item.situatie, actiefTraject);
            const shownBase = allPrioritized.slice(0, 3);
            const hiddenBase = allPrioritized.slice(3);

            const renderChip = (actie) => {
                const sel = item.acties.includes(actie) ? 'selected' : '';
                return `<div class="risico-chip coping-chip ${sel}" data-slot="${idx}" data-actie="${escapeHtml(actie)}">${escapeHtml(actie)}</div>`;
            };

            item.acties.forEach(actie => {
                if (hiddenBase.includes(actie)) {
                    hiddenBase.splice(hiddenBase.indexOf(actie), 1);
                    shownBase.push(actie);
                }
            });

            const shownHTML = shownBase.map(renderChip).join('');
            const hiddenHTML = hiddenBase.map(renderChip).join('');
            const customHTML = item.acties
                .filter(a => !allPrioritized.includes(a) && !afleidingActies.includes(a))
                .map(renderChip).join('');

            const isAfleidingSelected = item.acties.includes('🧩 Afleiding zoeken') || item.acties.some(a => afleidingActies.includes(a));
            const afleidingHTML = isAfleidingSelected ? `
                <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; margin-top: 12px;">
                    <div style="font-size: 13px; font-weight: 700; color: #334155; margin-bottom: 8px;">Welke afleiding helpt jou?</div>
                    <div class="chip-group">
                        ${afleidingActies.map(renderChip).join('')}
                    </div>
                </div>
            ` : '';

            return `
                <div class="risico-acc-card ${isOpen ? 'open' : ''}" style="border-left: 4px solid ${hasActions ? '#10b981' : '#3b82f6'};">
                    <div class="risico-acc-header step3-acc-toggle" data-index="${idx}">
                        <div style="display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1;">
                            <span style="width: 26px; height: 26px; border-radius: 50%; background: ${hasActions ? '#10b981' : '#2563eb'}; color: #ffffff; font-weight: 800; font-size: 13px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;">
                                ${hasActions ? '✓' : idx + 1}
                            </span>
                            <span style="font-size: 15.5px; font-weight: 700; color: #1e293b; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(item.situatie)}</span>
                        </div>
                        <div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;">
                            <span class="count-pill ${hasActions ? 'done' : ''}">${item.acties.length} ${item.acties.length === 1 ? 'actie' : 'acties'}</span>
                            <span class="risico-acc-chevron">▼</span>
                        </div>
                    </div>

                    <div class="risico-acc-body">
                        <div class="chip-group coping-chip-container">
                            ${shownHTML}
                            ${customHTML}
<div class="chip-group ${isMoreOpen ? '' : 'hidden'} more-coping-${idx}" style="margin: 0;">
    ${hiddenHTML}
</div>
</div>

<button type="button" class="btn-more-coping" data-slot="${idx}" style="background: none; border: none; color: #2563eb; font-weight: 600; cursor: pointer; padding: 0; font-size: 14px; margin-top: 6px;">
    ${isMoreOpen ? '- Minder voorbeelden' : '+ Meer voorbeelden...'}
</button>
                        ${afleidingHTML}

                        <div class="custom-input-wrapper" style="margin-top: 12px;">
                            <input type="text" class="custom-risico-input input-coping" placeholder="+ Eigen actie toevoegen...">
                            <button type="button" class="btn-add-custom btn-add-coping" data-index="${idx}">Toevoegen</button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        const incompleet = data.top3.length === 0 || data.top3.some(t => t.acties.length === 0);
        const btnFinish = pageContainer.querySelector('#btn-finish-risico');
        if (btnFinish) {
            btnFinish.disabled = incompleet;
            btnFinish.style.opacity = incompleet ? '0.5' : '1';
        }
    }
}