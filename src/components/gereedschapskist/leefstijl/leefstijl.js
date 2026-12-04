// src/components/gereedschapskist/leefstijl/leefstijl.js

function loadCSS() {
    const cssUrl = new URL('./leefstijl.css', import.meta.url).href;
    const existing = document.querySelector(`link[href="${cssUrl}"]`);
    if (existing) {
        if (existing.dataset.loaded === 'true' || existing.sheet) return Promise.resolve();
        return new Promise((resolve) => {
            existing.addEventListener('load', resolve, { once: true });
            existing.addEventListener('error', resolve, { once: true });
        });
    }
    return new Promise((resolve) => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = cssUrl;
        link.onload = () => {
            link.dataset.loaded = 'true';
            resolve();
        };
        link.onerror = resolve;
        document.head.appendChild(link);
    });
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g,
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}

// --- DATA VOOR DE INTERACTIEVE SCAN (3 VRAGEN PER THEMA) ---
const scanVragen = [
    // Voeding
    { id: 'voeding', themaLabel: 'Voeding', vraag: 'Eet je dagelijks voldoende groente en fruit?' },
    { id: 'voeding', themaLabel: 'Voeding', vraag: 'Kies je meestal voor verse, onbewerkte producten (in plaats van pakjes, snacks of snelle suikers)?' },
    { id: 'voeding', themaLabel: 'Voeding', vraag: 'Drink je overdag voldoende water?' },

    // Slaap
    { id: 'slaap', themaLabel: 'Slaap', vraag: 'Ga je meestal rond dezelfde tijd naar bed en sta je op een vast tijdstip op (ook in het weekend)?' },
    { id: 'slaap', themaLabel: 'Slaap', vraag: 'Bouw je \'s avonds bewust af, zonder fel schermlicht vlak voor het slapen?' },
    { id: 'slaap', themaLabel: 'Slaap', vraag: 'Word je \'s ochtends over het algemeen redelijk uitgerust wakker?' },

    // Structuur & Stress
    { id: 'structuur', themaLabel: 'Structuur & Stress', vraag: 'Heb je vaste ankers in je dag (zoals op vaste tijden opstaan, eten en slapen)?' },
    { id: 'structuur', themaLabel: 'Structuur & Stress', vraag: 'Neem je overdag bewust korte rustmomenten zonder prikkels of scherm?' },
    { id: 'structuur', themaLabel: 'Structuur & Stress', vraag: 'Lukt het je om bij spanning of een drukke dag even gas terug te nemen?' },

    // Beweging
    { id: 'beweging', themaLabel: 'Beweging', vraag: 'Beweeg of sport je regelmatig actief?' },
    { id: 'beweging', themaLabel: 'Beweging', vraag: 'Onderbreek je langdurig zitten overdag regelmatig door even op te staan of kort te lopen?' },
    { id: 'beweging', themaLabel: 'Beweging', vraag: 'Kom je dagelijks even naar buiten voor daglicht en frisse lucht?' }
];

const praktischeTips = {
    voeding: {
        titel: "Voeding opladen",
        intro: "Kies voor pure brandstof. Tik op de acties die je deze week wilt uitproberen.",
        tips: [
            {
                uitleg: "Kijk eens op het etiket: staat er een lange lijst met suikers en onbekende toevoegingen op? Laat het dan vaker liggen.",
                actie: "Deze week laat ik producten met een lange ingrediëntenlijst vaker liggen."
            },
            {
                uitleg: "Het beste etiket is géén etiket: pure producten zoals groente, fruit, ongezouten noten en eieren hebben geen lijstje nodig.",
                actie: "Deze week kies ik elke dag voor onbewerkte producten zoals groente, fruit, noten of eieren."
            },
            {
                uitleg: "Zet 's avonds een vol glas water naast je bed en drink het meteen leeg als je wakker wordt.",
                actie: "Deze week begin ik elke ochtend met een groot glas water."
            }
        ],
        kleur: '#eab308'
    },
    slaap: {
        titel: "Slaap opladen",
        intro: "Goed slapen is de basis voor je herstel. Kies wat je deze week gaat uitproberen.",
        tips: [
            {
                uitleg: "Blijf niet snoozen: zet je wekker buiten handbereik. Die extra tien minuten leveren geen diepe rust op, maar maken je vaak juist suf.",
                actie: "Deze week zet ik mijn wekker buiten handbereik om niet meer te snoozen."
            },
            {
                uitleg: "Plan eerder op de avond een 'piekerkwartier'. Schrijf je gedachten van je af, zodat je hoofd rustiger is als je naar bed gaat.",
                actie: "Deze week plan ik 's avonds een kort piekerkwartier in om mijn hoofd leeg te maken."
            },
            {
                uitleg: "Zet de verwarming in je slaapkamer uit. Een koele, donkere kamer (rond de 16 tot 18 graden) helpt je lichaam om dieper te slapen.",
                actie: "Deze week zorg ik voor een koele, donkere slaapkamer."
            }
        ],
        kleur: '#8b5cf6'
    },
    structuur: {
        titel: "Structuur & stress opladen",
        intro: "Breng rust in je dag door kleine, vaste ankers te bouwen.",
        tips: [
            {
                uitleg: "Maak je bed op zodra je opstaat. Het is een kleine moeite, maar je begint je dag direct met een gevoel van orde en regie.",
                actie: "Deze week maak ik elke ochtend direct mijn bed op als eerste vaste anker."
            },
            {
                uitleg: "Gebruik de 4-7-8-ademhaling als je onrust voelt: adem 4 seconden rustig in, houd 7 seconden vast en adem 8 seconden langzaam uit.",
                actie: "Deze week gebruik ik de 4-7-8-ademhaling zodra ik onrust of spanning voel."
            },
            {
                uitleg: "Trap niet in alles-of-niets-denken. Een uitglijder betekent niet dat alles mislukt is; pak daarna gewoon je normale ritme weer op.",
                actie: "Deze week pak ik na een uitglijder direct mijn normale routine weer op."
            }
        ],
        kleur: '#3b82f6'
    },
    beweging: {
        titel: "Beweging opladen",
        intro: "Je hoeft echt geen topsporter te zijn. Kleine, haalbare beweegmomenten maken al verschil.",
        tips: [
            {
                uitleg: "Gebruik de 2-minutenregel: onderbreek lang zitten elk uur door even 1 tot 2 minuten op te staan, te rekken of een rondje te lopen.",
                actie: "Deze week sta ik tijdens het zitten elk uur even 2 minuten op om te bewegen."
            },
            {
                uitleg: "Maak bewegen onderdeel van wat je toch al doet: loop rond tijdens het bellen of neem vaker de trap.",
                actie: "Deze week pak ik vaker de trap of loop ik rond tijdens het bellen."
            },
            {
                uitleg: "Ga elke dag even naar buiten. Daglicht en frisse lucht helpen je lichaam om spanning los te laten.",
                actie: "Deze week ga ik elke dag even naar buiten voor daglicht en frisse lucht."
            }
        ],
        kleur: '#10b981'
    }
};

// --- DATA VOOR DE KENNISBANK (MET CONCRETE ACTIE PER LES) ---
const leefstijlData = {
    voeding: {
        titel: "Voeding & energie", kort: "Voeding", subtitel: "Kies de juiste brandstof", icon: "🍏", bg: "#fefce8",
        intro: "Eten is meer dan je maag vullen. De juiste voeding geeft je hersenen de rust en energie om de dag stabiel door te komen.",
        lessen: [
            {
                id: "darmen", titel: "Je darmen en je hoofd", desc: "Hoe je buik en brein samenwerken.", icon: "🦠", mediaType: "bouwstoffen",
                tekst: `<h3>Een directe lijn tussen buik en brein</h3><p>In je darmen zit een uitgebreid netwerk van zenuwcellen en miljarden bacteriën. Via een belangrijke zenuwbaan (de nervus vagus) staan je darmen en je hersenen voortdurend met elkaar in contact. Wat je eet en hoe gestrest je bent, werkt twee kanten op: spanning slaat op je buik, en gevarieerd eten met genoeg vezels ondersteunt je darmgezondheid en je mentale balans.</p>`,
                actie: "Deze week voeg ik elke dag extra groente of vezels toe voor mijn darmen."
            },
            {
                id: "leaky", titel: "Bewerkt eten en je stemming", desc: "Waarom pure voeding beter werkt.", icon: "🔥", mediaType: "bewerkt",
                tekst: `<h3>Onrust door snelle fabrieksvoeding</h3><p>Veel suiker en sterk bewerkte producten (zoals kant-en-klaarmaaltijden, koek en frisdrank) belasten je lichaam en kunnen lichte ontstekingsreacties aanwakkeren. Je merkt dat niet als pijn, maar het kan er wel voor zorgen dat je je sneller moe, somber of prikkelbaar voelt. Pure, onbewerkte voeding geeft je lichaam veel meer rust.</p>`,
                actie: "Deze week kies ik bij trek voor een onbewerkte snack in plaats van fabrieksvoeding."
            },
            {
                id: "koolhydraten", titel: "Snelle en langzame energie", desc: "Voorkom pieken en dalen.", icon: "🌾", mediaType: "koolhydraten",
                tekst: `<h3>De achtbaan in je bloedsuiker</h3><p>Suikers en snelle koolhydraten (zoals witbrood en snoep) laten je bloedsuiker snel stijgen, gevolgd door een flinke dip. Die dip zorgt vaak voor onrust, trillerigheid of nieuwe trek. <strong>Langzame energie</strong> (zoals havermout en volkorenbrood) geeft je energie geleidelijk af, waardoor je je urenlang stabieler voelt.</p>`,
                actie: "Deze week vervang ik snelle suikers of witbrood door volkoren of havermout."
            }
        ]
    },
    slaap: {
        titel: "Slaap & herstel", kort: "Slaap", subtitel: "Groot onderhoud voor je brein", icon: "🌙", bg: "#f5f3ff",
        intro: "Slapen is geen verloren tijd. Terwijl jij slaapt, herstelt je lichaam en verwerken je hersenen alles wat je hebt meegemaakt.",
        lessen: [
            {
                id: "actief", titel: "Slapen is hard werken", desc: "Lichamelijk en emotioneel herstel.", icon: "🧠", mediaType: "slaapdruk",
                tekst: `<h3>Het verwerken van de dag</h3><p>Tijdens je slaap herstelt je lichaam spieren en weefsels. Tegelijkertijd ruimen je hersenen afvalstoffen op en verwerken ze in je diepe slaap en droomslaap alle prikkels en emoties van de dag. Slaap je te kort of onrustig, dan merk je dat meteen: je bent sneller geprikkeld en gevoeliger voor trek.</p>`,
                actie: "Deze week geef ik mijn nachtrust prioriteit door op tijd naar bed te gaan."
            },
            {
                id: "jetlag", titel: "De weekend-jetlag", desc: "Waarom uitslapen tegenwerkt.", icon: "⏱️", mediaType: "ritueel",
                tekst: `<h3>Je biologische klok</h3><p>Ga je in het weekend veel later naar bed en slaap je lang uit, dan raakt je biologische klok in de war. Dat lijkt op een kleine jetlag, zonder dat je hebt gevlogen. Het gevolg is dat je op zondagavond moeilijk inslaapt en je de rest van de week vermoeider voelt. Een vast ritme helpt enorm.</p>`,
                actie: "Deze week houd ik ook in het weekend ongeveer dezelfde bed- en opstaantijd aan."
            },
            {
                id: "avondritueel", titel: "Rust in de avond", desc: "Donkerte en het slaaphormoon.", icon: "💡", mediaType: "avond",
                tekst: `<h3>Licht is de schakelaar</h3><p>Je lichaam maakt het slaaphormoon <strong>melatonine</strong> pas goed aan als het donker wordt. Fel licht van telefoons, tablets en felle lampen remt dat proces af. Dim een uur voor het slapengaan het licht, leg je scherm weg en zorg voor een koele slaapkamer (16 tot 18 graden) zodat je lichaam makkelijk in slaap valt.</p>`,
                actie: "Deze week leg ik mijn telefoon een uur voor het slapengaan weg."
            }
        ]
    },
    structuur: {
        titel: "Stress & gewoontes", kort: "Structuur", subtitel: "Rust in je hoofd en je dag", icon: "🗓️", bg: "#eff6ff",
        intro: "Met een beetje structuur en inzicht in hoe je op spanning reageert, voorkom je dat je op de automatische piloot terugvalt in oud gedrag.",
        lessen: [
            {
                id: "stress", titel: "Hoe jij reageert op spanning", desc: "Vechten, vluchten, bevriezen of aanpassen.", icon: "⚡", mediaType: "omgeving",
                tekst: `<h3>Je brein op de automatische piloot</h3><p>Bij flinke spanning schakelt je zenuwstelsel razendsnel over op zelfbescherming. Sommige mensen worden boos of gaan in de aanval (vechten), anderen trekken zich terug of zoeken verdoving (vluchten). Je kunt ook dichtklappen en niets meer uit je handen krijgen (bevriezen), of jezelf juist wegcijferen om de sfeer goed te houden (aanpassen). Herkennen wat jij doet is de eerste stap om bij te sturen.</p>`,
                actie: "Deze week sta ik bij stress even stil om te herkennen hoe ik reageer."
            },
            {
                id: "terugval", titel: "Uitglijder of terugval?", desc: "Pas op voor alles-of-niets-denken.", icon: "📉", mediaType: "klein",
                tekst: `<h3>Een misstap is niet het einde</h3><p>Een korte uitglijder hoort bij het veranderen van gedrag. Het wordt pas een echte terugval als je daarna denkt: "Nu is het toch al verpest, ik kan net zo goed doorgaan." Dat heet alles-of-niets-denken. Zie een misstap als een leermoment en pak daarna direct je gezonde draad weer op.</p>`,
                actie: "Deze week laat ik alles-of-niets-denken los en focus ik op de eerstvolgende kleine stap."
            },
            {
                id: "koppelen", titel: "Gewoontes koppelen", desc: "Gebruik een bestaande routine.", icon: "🔗", mediaType: "koppelen",
                tekst: `<h3>Plak het vast aan iets bekends</h3><p>Wilskracht raakt op na een lange dag. Koppel een nieuwe gewoonte daarom aan iets wat je toch al elke dag doet. Bijvoorbeeld: direct na het tandenpoetsen drie keer rustig ademhalen, of na het opstaan meteen een glas water drinken. Zo wordt het vanzelf een automatisme.</p>`,
                actie: "Deze week koppel ik één nieuwe gezonde gewoonte direct aan een bestaande routine."
            }
        ]
    },
    beweging: {
        titel: "Lichaamsbeweging", kort: "Beweging", subtitel: "Spanning uit je lijf lopen", icon: "🏃", bg: "#f0fdf4",
        intro: "Bewegen is een van de beste manieren om opgebouwde spanning kwijt te raken — en het hoeft echt niet zwaar te zijn.",
        lessen: [
            {
                id: "mythe", titel: "De mythe van 10.000 stappen", desc: "Kleine stapjes tellen al mee.", icon: "🚶", mediaType: "wandelen",
                tekst: `<h3>Je hoeft geen marathon te lopen</h3><p>Het idee dat je elke dag 10.000 stappen móét zetten, begon ooit als een Japanse reclameslogan voor een stappenteller. Onderzoek laat zien dat de grootste gezondheidswinst al begint rond de 2.600 tot 4.000 stappen per dag. Elke extra wandeling helpt dus al om je hoofd leeg te maken en je beter te voelen.</p>`,
                actie: "Deze week ga ik erop letten dagelijks meer stappen te zetten."
            },
            {
                id: "zitten", titel: "Doorbreek het zitten", desc: "De 2-minutenregel.", icon: "⏱️", mediaType: "klein",
                tekst: `<h3>Korte pauzes, groot verschil</h3><p>Lang achter elkaar zitten maakt je lichaam stijf en loom. Onderbreek het zitten daarom elk uur met 1 of 2 minuten beweging: even opstaan, naar de keuken lopen of je schouders losdraaien. Dat houdt je bloedsuiker stabieler en haalt spanning uit je lijf.</p>`,
                actie: "Deze week onderbreek ik langdurig zitten met korte beweegpauzes."
            },
            {
                id: "buiten", titel: "De kracht van buiten zijn", desc: "Natuur en daglicht.", icon: "☀️", mediaType: "buiten",
                tekst: `<h3>Even naar buiten</h3><p>Wandelen in een park, bos of gewoon buiten in het daglicht helpt je zenuwstelsel om te schakelen van inspanning naar rust. Het verlaagt je stresshormonen en haalt je even weg uit piekergedachten of prikkels binnenshuis.</p>`,
                actie: "Deze week maak ik bewust een korte wandeling in de buitenlucht."
            }
        ]
    }
};

// Functie voor de SVG animaties (kennisbank)
function getMediaHtml(mediaType) {
    if (mediaType === 'koolhydraten') return `<div style="display:flex; justify-content:center; width:100%;"><span class="anim-float" style="animation-delay:0s;">🍞</span><span class="anim-float" style="animation-delay:1.5s;">🥣</span><span class="anim-float" style="animation-delay:0.7s;">🍠</span></div>`;
    if (mediaType === 'bouwstoffen') return `<div style="display:flex; justify-content:center; width:100%;"><span class="anim-pulse" style="animation-delay:0s;">🧠</span><span class="anim-pulse" style="animation-delay:1s;">⚡</span><span class="anim-pulse" style="animation-delay:2s;">🦠</span></div>`;
    if (mediaType === 'bewerkt') return `<div style="display:flex; justify-content:center; width:100%;"><span class="anim-float" style="filter:grayscale(50%);">🌭</span><span class="anim-float" style="animation-delay:1s; filter:grayscale(50%);">🔥</span><span class="anim-float" style="animation-delay:2s; filter:grayscale(50%);">🍩</span></div>`;
    if (mediaType === 'slaapdruk') return `<div style="display:flex; justify-content:center; width:100%;"><span class="anim-pulse">💭</span><span class="anim-pulse" style="animation-delay:1s;">🛠️</span><span class="anim-pulse" style="animation-delay:2s;">🔋</span></div>`;
    if (mediaType === 'ritueel') return `<div style="display:flex; justify-content:center; width:100%;"><span class="anim-float">⏰</span><span class="anim-float" style="animation-delay:1s;">📅</span><span class="anim-float" style="animation-delay:2s;">🔄</span></div>`;
    if (mediaType === 'avond') return `<div style="display:flex; justify-content:center; align-items:center; width:100%; height:100px; position:relative;"><span class="icon-transition">📵</span><span class="icon-transition" style="animation-delay:2s; opacity:0;">📝</span><span class="icon-transition" style="animation-delay:4s; opacity:0;">❄️</span></div>`;
    if (mediaType === 'omgeving') return `<div style="display:flex; justify-content:center; align-items:center; width:100%; height:100px; position:relative;"><span class="icon-transition">🏃</span><span class="icon-transition" style="animation-delay:1.5s; opacity:0;">🛡️</span><span class="icon-transition" style="animation-delay:3s; opacity:0;">🧊</span><span class="icon-transition" style="animation-delay:4.5s; opacity:0;">🤝</span></div>`;
    if (mediaType === 'koppelen') return `<div style="display:flex; justify-content:center; align-items:center; gap:24px; width:100%;"><span class="anim-pulse" style="font-size:48px;">🪥</span><span style="font-size:32px; color:#cbd5e1; font-weight:bold;">+</span><span class="anim-pulse" style="font-size:48px; animation-delay:0.5s;">🧘</span></div>`;
    if (mediaType === 'klein') return `<div style="display:flex; justify-content:center; width:100%;"><span class="anim-float">📉</span><span class="anim-float" style="animation-delay:0.5s;">⚠️</span><span class="anim-float" style="animation-delay:1s;">🔄</span></div>`;
    if (mediaType === 'wandelen') return `<div style="display:flex; justify-content:center; width:100%;"><span class="anim-float">🚶</span><span class="anim-float" style="animation-delay:1s;">🎯</span><span class="anim-float" style="animation-delay:2s;">2.6k</span></div>`;
    if (mediaType === 'sport') return `<div style="display:flex; justify-content:center; width:100%;"><span class="anim-pulse">🏋️</span><span class="anim-pulse" style="animation-delay:1s;">💦</span><span class="anim-pulse" style="animation-delay:2s;">🏃</span></div>`;
    if (mediaType === 'buiten') return `<div style="display:flex; justify-content:center; width:100%;"><span class="anim-float">☀️</span><span class="anim-float" style="animation-delay:1.5s;">🌳</span><span class="anim-float" style="animation-delay:0.7s;">🌲</span></div>`;
    return `<div style="font-size: 48px;">✨</div>`;
}

export async function renderLeefstijlModule(containerElement, onBackToKist) {
    await loadCSS();
    window.scrollTo(0, 0);

    const container = containerElement || document.getElementById('app-content');
    if (!container) return;

    let currentView = 'overview';
    let activeThema = null;
    let activeLes = null;
    let geselecteerdCustomThema = 'voeding';

    let batterijScores = JSON.parse(localStorage.getItem('arminius_leefstijl_scores')) || null;
    let gekozenActies = JSON.parse(localStorage.getItem('arminius_leefstijl_acties')) || [];
    let actieveVraagIndex = 0;
    let tempAntwoorden = {};

    function saveScores(scores) {
        batterijScores = scores;
        localStorage.setItem('arminius_leefstijl_scores', JSON.stringify(scores));
    }

    function saveActies() {
        localStorage.setItem('arminius_leefstijl_acties', JSON.stringify(gekozenActies));
    }

    function isActieGekozen(tekst) {
        return gekozenActies.some(a => a.tekst === tekst);
    }

    function toggleActie(domein, tekst) {
        const idx = gekozenActies.findIndex(a => a.tekst === tekst);
        if (idx > -1) {
            gekozenActies.splice(idx, 1);
            saveActies();
            return false;
        } else {
            gekozenActies.push({ domein, tekst });
            saveActies();
            return true;
        }
    }

    function renderActiesLijstHTML() {
        if (gekozenActies.length === 0) {
            return `
                <div class="scan-card" style="text-align: left; margin-bottom: 12px; padding: 18px 20px;">
                    <p style="margin: 0; font-size: 15px; color: #64748b; line-height: 1.5;">
                        Je hebt nog geen weekacties gekozen. Tik hieronder op een <strong>thema</strong> om acties te kiezen, of voeg direct je eigen goede gewoonte toe.
                    </p>
                </div>
            `;
        }

        const themaVolgorde = ['voeding', 'slaap', 'structuur', 'beweging'];
        const gesorteerdeActies = [...gekozenActies].sort((a, b) => {
            const idxA = themaVolgorde.indexOf(a.domein);
            const idxB = themaVolgorde.indexOf(b.domein);
            return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
        });

        return `
            <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 12px;">
                ${gesorteerdeActies.map(actie => {
                    const domeinInfo = leefstijlData[actie.domein] || { icon: '🎯', bg: '#eff6ff' };
                    return `
                        <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; background: #ffffff; border: 1px solid #e2e8f0; border-left: 4px solid ${(praktischeTips[actie.domein]?.kleur) || '#2563eb'}; border-radius: 12px; padding: 14px 16px; box-shadow: 0 2px 4px rgba(0,0,0,0.03);">
                            <div style="display: flex; align-items: center; gap: 12px; min-width: 0;">
                                <span style="font-size: 20px; flex-shrink: 0;">${domeinInfo.icon}</span>
                                <span style="font-size: 15px; color: #1e293b; font-weight: 600; line-height: 1.4;">${escapeHtml(actie.tekst)}</span>
                            </div>
                            <button type="button" class="btn-remove-actie" data-tekst="${escapeHtml(actie.tekst)}" title="Actie verwijderen" style="background: #f1f5f9; color: #64748b; border: none; width: 28px; height: 28px; border-radius: 50%; font-size: 16px; font-weight: 700; cursor: pointer; flex-shrink: 0; display: flex; align-items: center; justify-content: center;">&times;</button>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    function tekenBatterijBlokjes(score, kleur) {
        let blokjesHtml = '';
        for (let i = 1; i <= 3; i++) {
            const isGevuld = i <= score;
            const bg = isGevuld ? kleur : '#e2e8f0';
            blokjesHtml += `<div class="b-block" style="background-color: ${bg};"></div>`;
        }
        return `<div class="battery-blocks">${blokjesHtml}</div>`;
    }

    function renderView() {
        if (currentView === 'overview') {
            let html = `
                <div style="padding: 20px;">
                    <div class="module-container ls-container" style="max-width: 650px; margin: 0 auto;">
                        <div style="margin-bottom: 24px;" class="stagger-1">
                            <span style="font-size: 14px; font-weight: 800; color: #ec4899; text-transform: uppercase; letter-spacing: 1px;">Hulpmiddelen</span>
                            <h2 style="font-size: 28px; color: #1e293b; margin-top: 4px; font-weight: 800;">Leefstijl & Fundament</h2>
                        </div>
            `;

            // --- SCAN BOVENAAN ---
            if (!batterijScores) {
                html += `
                    <div class="scan-card stagger-1" style="margin-bottom: 24px;">
                        <div style="font-size: 36px; margin-bottom: 8px;">🔋</div>
                        <h4 style="margin: 0 0 6px 0; color: #1e293b; font-size: 18px;">Check je fundament</h4>
                        <p style="color: #64748b; font-size: 14px; margin: 0 0 16px 0; line-height: 1.5;">
                            Met 12 korte vragen zie je direct bij elk thema hoe vol jouw batterij op dit moment is.
                        </p>
                        <button class="btn-primary start-scan-btn">Doe de Leefstijl Scan</button>
                    </div>
                `;
            } else {
                html += `
                    <div class="stagger-1" style="margin-bottom: 20px;">
                        <button class="btn-secondary start-scan-btn" style="width: 100%; font-size: 15px; padding: 12px 20px;">
                            🔄 Leefstijl Scan opnieuw doen
                        </button>
                    </div>
                `;
            }

            // --- MIJN ACTIES VOOR DEZE WEEK ---
            html += `
                <h3 class="sectie-titel stagger-1">Mijn acties voor deze week</h3>
                <div id="ls-acties-lijst" class="stagger-1">
                    ${renderActiesLijstHTML()}
                </div>

                <!-- EIGEN GOEDE GEWOONTE TOEVOEGEN -->
                <div class="stagger-1" style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px; margin-bottom: 32px; box-shadow: 0 2px 4px rgba(0,0,0,0.03);">
                    <div style="font-size: 13px; font-weight: 700; color: #64748b; margin-bottom: 10px;">Zelf een goede gewoonte toevoegen</div>
                    <div id="ls-custom-thema-picker" style="display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px;">
                        ${Object.keys(leefstijlData).map(key => {
                            const info = leefstijlData[key];
                            const isActief = key === geselecteerdCustomThema;
                            const kleur = praktischeTips[key]?.kleur || '#2563eb';
                            return `
                                <button type="button" class="ls-thema-pill" data-thema="${key}" style="display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 9999px; border: 2px solid ${isActief ? kleur : '#e2e8f0'}; background: ${isActief ? info.bg : '#f8fafc'}; color: #1e293b; font-size: 13.5px; font-weight: ${isActief ? '700' : '600'}; cursor: pointer; font-family: inherit; transition: all 0.15s;">
                                    <span>${info.icon}</span>
                                    <span>${info.kort}</span>
                                </button>
                            `;
                        }).join('')}
                    </div>
                    <div style="display: flex; gap: 8px; align-items: center; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 10px; padding: 4px 4px 4px 12px;">
                        <input type="text" id="ls-custom-gewoonte-input" placeholder="+ Typ je eigen gewoonte..." style="flex: 1; min-width: 0; border: none; background: transparent; outline: none; font-size: 15px; color: #1e293b; font-family: inherit;">
                        <button type="button" id="btn-add-custom-gewoonte" style="background: #1e293b; color: #ffffff; border: none; padding: 10px 14px; border-radius: 8px; font-weight: 700; font-size: 14px; cursor: pointer; font-family: inherit; flex-shrink: 0;">Toevoegen</button>
                    </div>
                </div>
            `;

            // --- GECOMBINEERDE SECTIE: BATTERIJ & THEMA'S ---
            html += `<h3 class="sectie-titel stagger-2">Jouw fundament & thema's</h3>`;
            html += `<p class="stagger-2" style="font-size: 14px; color: #475569; margin: 0 0 14px 0;">Tik op een thema voor concrete acties en achtergrondinformatie.</p>`;
            html += `<div class="stagger-3">`;

            Object.keys(leefstijlData).forEach((key) => {
                const pijler = leefstijlData[key];
                const score = batterijScores ? batterijScores[key] : null;
                const kleur = praktischeTips[key]?.kleur || '#2563eb';

                html += `
                    <div class="pillar-card nav-to-thema" data-thema="${key}">
                        <div class="pillar-info" style="min-width: 0; flex: 1;">
                            <div class="pillar-icon" style="background-color: ${pijler.bg}; flex-shrink: 0;">${pijler.icon}</div>
                            <div style="min-width: 0;">
                                <h3 class="pillar-title">${pijler.titel}</h3>
                                <p class="pillar-subtitle">${pijler.subtitel}</p>
                            </div>
                        </div>
                        <div style="display: flex; align-items: center; gap: 12px; flex-shrink: 0;">
                            ${score ? tekenBatterijBlokjes(score, kleur) : ''}
                            <div class="pillar-arrow">&rarr;</div>
                        </div>
                    </div>
                `;
            });

            html += `
                        </div>
                        <div class="stagger-4" style="margin-top: 32px;">
                            <button id="btn-terug-kist" class="btn-secondary">&larr; Terug naar Hulpmiddelen</button>
                        </div>
                    </div>
                </div>
            `;
            container.innerHTML = html;

        } else if (currentView === 'vragenlijst') {
            const vraagObj = scanVragen[actieveVraagIndex];
            const pct = Math.round(((actieveVraagIndex + 1) / scanVragen.length) * 100);

            let html = `
                <div style="padding: 20px;">
                    <div class="module-container ls-container" style="max-width: 650px; margin: 0 auto;">
                        <div style="margin-bottom: 16px;">
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                                <span style="font-size: 14px; font-weight: 800; color: #2563eb; text-transform: uppercase;">${vraagObj.themaLabel}</span>
                                <span style="font-size: 14px; font-weight: 700; color: #94a3b8;">Vraag ${actieveVraagIndex + 1} van ${scanVragen.length}</span>
                            </div>
                            <div style="background: #e2e8f0; height: 6px; border-radius: 3px; overflow: hidden;">
                                <div style="width: ${pct}%; background: #2563eb; height: 100%; transition: width 0.3s ease;"></div>
                            </div>
                        </div>
                        
                        <div class="vraag-card stagger-1">
                            <h4>${vraagObj.vraag}</h4>
                            <div class="antwoord-opties">
                                <button class="antwoord-btn" data-score="1" data-domein="${vraagObj.id}">Zelden of nooit (kost me moeite)</button>
                                <button class="antwoord-btn" data-score="2" data-domein="${vraagObj.id}">Soms (ik probeer het wel)</button>
                                <button class="antwoord-btn" data-score="3" data-domein="${vraagObj.id}">Meestal (dit gaat best goed)</button>
                            </div>
                        </div>

                        <div class="stagger-2" style="margin-top: 24px;">
                            <button id="btn-annuleer-scan" class="btn-secondary">Annuleren</button>
                        </div>
                    </div>
                </div>
            `;
            container.innerHTML = html;

        } else if (currentView === 'thema') {
            const data = leefstijlData[activeThema];
            const tipsData = praktischeTips[activeThema];
            const score = batterijScores ? batterijScores[activeThema] : null;

            let html = `
                <div style="padding: 20px;">
                    <div class="module-container ls-container" style="max-width: 650px; margin: 0 auto;">
                        
                        <div style="margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px solid #e2e8f0;" class="stagger-1">
                            <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 12px;">
                                <div style="display: flex; align-items: center; gap: 14px; min-width: 0;">
                                    <div class="pillar-icon" style="background-color: ${data.bg}; flex-shrink: 0;">${data.icon}</div>
                                    <div style="min-width: 0;">
                                        <span style="font-size: 13px; font-weight: 800; color: #64748b; text-transform: uppercase;">Leefstijl</span>
                                        <h2 style="font-size: 24px; color: #1e293b; margin: 0; font-weight: 800;">${data.titel}</h2>
                                    </div>
                                </div>
                                ${score ? `<div style="flex-shrink: 0;">${tekenBatterijBlokjes(score, tipsData.kleur)}</div>` : ''}
                            </div>
                            <p style="margin: 0; font-size: 15px; color: #475569; line-height: 1.5;">${data.intro}</p>
                        </div>

                        <!-- DEEL 1: WAAROM DIT WERKT (KENNISBANK LESSEN) -->
                        <div class="stagger-2" style="margin-bottom: 36px;">
                            <h3 class="sectie-titel" style="margin-top: 0;">Waarom dit werkt</h3>
                            <p style="font-size: 14px; color: #64748b; margin: 0 0 14px 0;">Lees kort hoe jouw lichaam en brein hierop reageren.</p>
                            <div class="chapter-list">
                                ${data.lessen.map(les => {
                                    const gekozen = isActieGekozen(les.actie);
                                    return `
                                        <div class="chapter-card nav-to-les" data-les="${les.id}">
                                            <div class="chapter-icon">${les.icon}</div>
                                            <div class="chapter-text" style="flex: 1;">
                                                <h4>${les.titel} ${gekozen ? '✅' : ''}</h4>
                                                <p>${les.desc}</p>
                                            </div>
                                        </div>
                                    `;
                                }).join('')}
                            </div>
                        </div>

                        <!-- DEEL 2: DIRECT AAN DE SLAG (ACTIEPUNTEN) -->
                        <div class="stagger-3">
                            <h3 class="sectie-titel">Direct aan de slag</h3>
                            <p style="font-size: 14px; color: #64748b; margin: 0 0 14px 0;">Tik op de acties die je deze week wilt toepassen.</p>
                            <ul class="tip-list">
                                ${tipsData.tips.map(tip => {
                                    const gekozen = isActieGekozen(tip.actie);
                                    return `
                                        <li class="tip-item" style="flex-direction: column; align-items: stretch; gap: 12px;">
                                            <div style="display: flex; align-items: flex-start; gap: 12px;">
                                                <div class="tip-icon">💡</div>
                                                <p class="tip-text" style="margin: 0;">${tip.uitleg}</p>
                                            </div>
                                            <button type="button" class="btn-toggle-actie" data-variant="focus" data-domein="${activeThema}" data-tekst="${escapeHtml(tip.actie)}" style="width: 100%; padding: 14px 16px; border-radius: 10px; border: none; background: ${gekozen ? '#10b981' : '#2563eb'}; color: #ffffff; font-weight: 700; font-size: 15px; text-align: left; cursor: pointer; font-family: inherit; line-height: 1.4; transition: background 0.2s;">
                                                ${gekozen ? '✅ Gekozen: ' : '➕ '}${escapeHtml(tip.actie)}
                                            </button>
                                        </li>
                                    `;
                                }).join('')}
                            </ul>
                        </div>
                        
                        <div class="stagger-4" style="margin-top: 32px;">
                            <button class="btn-secondary btn-terug-overzicht">&larr; Terug naar overzicht</button>
                        </div>
                    </div>
                </div>
            `;
            container.innerHTML = html;

        } else if (currentView === 'les') {
            const themaData = leefstijlData[activeThema];
            const lesData = themaData.lessen.find(l => l.id === activeLes);
            const gekozen = isActieGekozen(lesData.actie);

            let html = `
                <div style="padding: 20px;">
                    <div class="module-container ls-container" style="max-width: 650px; margin: 0 auto;">
                        
                        <div class="lesson-header stagger-1">
                            <span style="font-size: 14px; font-weight: 800; color: #64748b; text-transform: uppercase; margin-bottom: 8px; display: block;">${themaData.titel}</span>
                            <h2>${lesData.titel}</h2>
                            <p>${lesData.desc}</p>
                        </div>

                        <div class="lesson-media-box stagger-2">
                            ${getMediaHtml(lesData.mediaType)}
                        </div>

                        <div class="lesson-content stagger-3">
                            ${lesData.tekst}
                        </div>

                        <div id="les-actie-box" class="stagger-3" style="margin-top: 28px; background: ${gekozen ? '#ecfdf5' : '#eff6ff'}; border: 2px solid ${gekozen ? '#10b981' : '#bfdbfe'}; border-radius: 14px; padding: 18px 16px; transition: background 0.2s, border-color 0.2s;">
                            <div id="les-actie-label" style="font-size: 13px; font-weight: 800; color: ${gekozen ? '#047857' : '#1d4ed8'}; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px;">
                                🎯 Zet dit om in actie
                            </div>
                            <button type="button" class="btn-toggle-actie" data-variant="les" data-domein="${activeThema}" data-tekst="${escapeHtml(lesData.actie)}" style="width: 100%; padding: 14px 16px; border-radius: 10px; border: none; background: ${gekozen ? '#10b981' : '#2563eb'}; color: #ffffff; font-weight: 700; font-size: 15px; text-align: left; cursor: pointer; font-family: inherit; line-height: 1.4; transition: background 0.2s;">
                                ${gekozen ? '✅ Toegevoegd aan je weekacties: ' : '➕ '}${escapeHtml(lesData.actie)}
                            </button>
                            <p id="les-actie-hint" style="margin: 10px 0 0 0; font-size: 13.5px; color: #475569; line-height: 1.4;">
                                ${gekozen ? 'Deze actie staat nu op je Leefstijl-overzicht. Tik nogmaals om te verwijderen.' : 'Tik op de knop om deze actie toe te voegen aan je Leefstijl-overzicht.'}
                            </p>
                        </div>
                        
                        <div class="stagger-3" style="margin-top: 32px;">
                            <button id="btn-terug-thema" class="btn-secondary">&larr; Terug</button>
                        </div>
                    </div>
                </div>
            `;
            container.innerHTML = html;
        }

        window.scrollTo(0, 0);
    }

    function voegEigenGewoonteToe() {
        const input = container.querySelector('#ls-custom-gewoonte-input');
        if (!input) return;
        const tekst = input.value.trim();
        if (!tekst) return;

        if (!isActieGekozen(tekst)) {
            gekozenActies.push({ domein: geselecteerdCustomThema, tekst });
            saveActies();
            const lijstEl = container.querySelector('#ls-acties-lijst');
            if (lijstEl) lijstEl.innerHTML = renderActiesLijstHTML();
        }
        input.value = '';
    }

    function navigateTo(nextView) {
        const prevView = currentView;
        if (window.pushSubHistory) {
            window.pushSubHistory(() => {
                currentView = prevView;
                renderView();
            });
        }
        currentView = nextView;
        renderView();
    }

    function bindEvents() {
        container.onclick = (e) => {
            if (e.target.closest('#btn-terug-kist')) {
                if (onBackToKist) onBackToKist();
                return;
            }
            if (e.target.closest('.btn-terug-overzicht') || e.target.closest('#btn-terug-overzicht')) {
                if (window.goBackSubHistory) window.goBackSubHistory(() => { currentView = 'overview'; renderView(); });
                else { currentView = 'overview'; renderView(); }
                return;
            }
            if (e.target.closest('#btn-terug-thema')) {
                if (window.goBackSubHistory) window.goBackSubHistory(() => { currentView = 'thema'; renderView(); });
                else { currentView = 'thema'; renderView(); }
                return;
            }
            if (e.target.closest('.start-scan-btn')) {
                tempAntwoorden = { voeding: [], slaap: [], structuur: [], beweging: [] };
                actieveVraagIndex = 0;
                navigateTo('vragenlijst');
                return;
            }
            if (e.target.closest('#btn-annuleer-scan')) {
                if (window.goBackSubHistory) window.goBackSubHistory(() => { currentView = 'overview'; renderView(); });
                else { currentView = 'overview'; renderView(); }
                return;
            }

            // Thema kiezen bij eigen gewoonte (zonder pagina-verversing)
            const themaPill = e.target.closest('.ls-thema-pill');
            if (themaPill) {
                geselecteerdCustomThema = themaPill.getAttribute('data-thema');
                container.querySelectorAll('.ls-thema-pill').forEach(pill => {
                    const key = pill.getAttribute('data-thema');
                    const isActief = key === geselecteerdCustomThema;
                    const kleur = praktischeTips[key]?.kleur || '#2563eb';
                    pill.style.borderColor = isActief ? kleur : '#e2e8f0';
                    pill.style.background = isActief ? leefstijlData[key].bg : '#f8fafc';
                    pill.style.fontWeight = isActief ? '700' : '600';
                });
                return;
            }

            // Eigen gewoonte toevoegen (zonder pagina-verversing)
            if (e.target.closest('#btn-add-custom-gewoonte')) {
                voegEigenGewoonteToe();
                return;
            }

            // Actie aan- of uitzetten (direct in de DOM, zonder pagina-verversing)
            const toggleActieBtn = e.target.closest('.btn-toggle-actie');
            if (toggleActieBtn) {
                const domein = toggleActieBtn.getAttribute('data-domein');
                const tekst = toggleActieBtn.getAttribute('data-tekst');
                const variant = toggleActieBtn.getAttribute('data-variant');
                const nuGekozen = toggleActie(domein, tekst);

                if (variant === 'les') {
                    const box = container.querySelector('#les-actie-box');
                    const label = container.querySelector('#les-actie-label');
                    const hint = container.querySelector('#les-actie-hint');

                    if (box) {
                        box.style.background = nuGekozen ? '#ecfdf5' : '#eff6ff';
                        box.style.borderColor = nuGekozen ? '#10b981' : '#bfdbfe';
                    }
                    if (label) {
                        label.style.color = nuGekozen ? '#047857' : '#1d4ed8';
                    }
                    toggleActieBtn.style.background = nuGekozen ? '#10b981' : '#2563eb';
                    toggleActieBtn.textContent = `${nuGekozen ? '✅ Toegevoegd aan je weekacties: ' : '➕ '}${tekst}`;
                    if (hint) {
                        hint.textContent = nuGekozen
                            ? 'Deze actie staat nu op je Leefstijl-overzicht. Tik nogmaals om te verwijderen.'
                            : 'Tik op de knop om deze actie toe te voegen aan je Leefstijl-overzicht.';
                    }
                } else {
                    toggleActieBtn.style.background = nuGekozen ? '#10b981' : '#2563eb';
                    toggleActieBtn.textContent = `${nuGekozen ? '✅ Gekozen: ' : '➕ '}${tekst}`;
                }
                return;
            }

            // Actie verwijderen vanaf het Leefstijl-overzicht (zonder pagina-verversing)
            const removeActieBtn = e.target.closest('.btn-remove-actie');
            if (removeActieBtn) {
                const tekst = removeActieBtn.getAttribute('data-tekst');
                gekozenActies = gekozenActies.filter(a => a.tekst !== tekst);
                saveActies();
                const lijstEl = container.querySelector('#ls-acties-lijst');
                if (lijstEl) lijstEl.innerHTML = renderActiesLijstHTML();
                return;
            }

            const antwoordBtn = e.target.closest('.antwoord-btn');
            if (antwoordBtn) {
                const score = parseInt(antwoordBtn.getAttribute('data-score'), 10);
                const domein = antwoordBtn.getAttribute('data-domein');

                if (!tempAntwoorden[domein]) tempAntwoorden[domein] = [];
                tempAntwoorden[domein].push(score);

                if (actieveVraagIndex < scanVragen.length - 1) {
                    actieveVraagIndex++;
                    renderView();
                } else {
                    const berekendeScores = {};
                    Object.keys(tempAntwoorden).forEach(key => {
                        const arr = tempAntwoorden[key];
                        const gem = arr.reduce((sum, val) => sum + val, 0) / arr.length;
                        berekendeScores[key] = Math.round(gem);
                    });
                    saveScores(berekendeScores);
                    if (window.goBackSubHistory) window.goBackSubHistory(() => { currentView = 'overview'; renderView(); });
                    else { currentView = 'overview'; renderView(); }
                }
                return;
            }

            const themaCard = e.target.closest('.nav-to-thema');
            if (themaCard) {
                activeThema = themaCard.getAttribute('data-thema');
                navigateTo('thema');
                return;
            }

            const lesCard = e.target.closest('.nav-to-les');
            if (lesCard) {
                activeLes = lesCard.getAttribute('data-les');
                navigateTo('les');
                return;
            }
        };

        container.onkeypress = (e) => {
            if (e.key === 'Enter' && e.target.id === 'ls-custom-gewoonte-input') {
                e.preventDefault();
                voegEigenGewoonteToe();
            }
        };
    }

    renderView();
    bindEvents();
}