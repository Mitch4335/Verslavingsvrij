// src/components/modules/persoonlijk/persoonlijk.js

function loadPersoonlijkCSS() {
    const cssUrl = new URL('./persoonlijk.css', import.meta.url).href;
    if (!document.querySelector(`link[href="${cssUrl}"]`)) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = cssUrl;
        document.head.appendChild(link);
    }
}

function loadChartJS(callback) {
    if (window.Chart) {
        callback();
    } else {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
        script.onload = callback;
        document.head.appendChild(script);
    }
}

const trajectConfig = {
    'alcohol': { naam: 'Alcohol', icon: '🍺' },
    'cannabis': { naam: 'Cannabis', icon: '🌿' },
    'cocaine': { naam: 'Cocaïne', icon: '❄️' },
    'gokken': { naam: 'Gokken', icon: '🎰' }
};

const mottos = [
    // Nederlands
    "Elke stap voorwaarts brengt helderheid en kracht.",
    "Niet 'op een dag', maar 'dag één'.",
    "De aanhouder wint.",
    "Eén dag tegelijk.",
    "Vooruitgang, geen perfectie.",
    "Kleine stappen maken een groot verschil.",
    "Vandaag kies ik voor mezelf.",
    "Je bent sterker dan je denkt.",
    "Vallen en weer opstaan.",
    "Een misstap wist mijn vooruitgang niet uit.",
    "Rust in mijn hoofd, regie over mijn leven.",
    "Na regen komt zonneschijn.",
    "Morgen weer een nieuwe dag.",
    "Ook dit gaat weer voorbij.",
    "Pluk de dag.",
    "Alles komt goed.",

    // Engels & overig
    "One day at a time.",
    "Progress, not perfection.",
    "Small steps every day.",
    "Your future self will thank you.",
    "Fall seven times, stand up eight.",
    "This too shall pass.",
    "Trust the process.",
    "You've got this.",
    "Carpe diem."
];

// Helper: Bepaalt de gewenste basiseenheid voor Cannabis op basis van het ingestelde doel ('joints' of 'gram')
function getCannabisTargetUnit(goalData) {
    if (goalData && goalData.type === 'minderen' && Array.isArray(goalData.minderingItems) && goalData.minderingItems.length > 0) {
        const units = goalData.minderingItems.map(i => String(i.verpakking || '').toLowerCase());
        const allGram = units.every(u => u.includes('gram'));
        if (allGram) return 'gram';
    }
    return 'joints';
}

// Helper: Rekent Cannabis om tussen joints en gram (vuistregel: 3 joints = 1 gram)
function convertCannabisAmount(amount, fromUnit, toUnit) {
    const val = parseFloat(String(amount || 0).replace(',', '.')) || 0;
    const fromIsGram = String(fromUnit || '').toLowerCase().includes('gram');
    const toIsGram = String(toUnit || '').toLowerCase().includes('gram');

    if (fromIsGram && !toIsGram) return val * 3;
    if (!fromIsGram && toIsGram) return val / 3;
    return val;
}

// Helper: Geeft het leesbare eenheidslabel voor grafieken en weekvoortgang
function getTrajectUnitLabel(traject, goalData) {
    if (traject === 'alcohol') return 'standaardglazen';
    if (traject === 'cannabis') return getCannabisTargetUnit(goalData);
    if (traject === 'cocaine') return 'gram';
    if (traject === 'gokken') return 'euro';
    return 'eenheden';
}

// Helper: Herkent bij welk traject een item uit extraMiddelen hoort
function getTrajectFromExtra(extra) {
    if (!extra) return null;
    if (extra.type === 'alcohol') return 'alcohol';
    const soort = String(extra.soort || extra.drank || '').toLowerCase();
    const eenheid = String(extra.eenheid || '').toLowerCase();

    if (soort.includes('bier') || soort.includes('wijn') || soort.includes('sterke drank') || soort.includes('mixdrank') || soort.includes('cocktail') || soort.includes('alcohol')) {
        return 'alcohol';
    }
    if (soort.includes('wiet') || soort.includes('hasj') || soort.includes('cannabis') || eenheid.includes('joint')) {
        return 'cannabis';
    }
    if (soort.includes('coca') || soort.includes('crack') || soort.includes('basecoke') || soort.includes('coke')) {
        return 'cocaine';
    }
    if (soort.includes('geld ingezet') || soort.includes('gok') || eenheid === 'euro') {
        return 'gokken';
    }
    return null;
}

// Helper: Controleert of een registratie relevant is voor dit traject (hoofdmiddel óf bijgebruik)
function isRegRelevantForTraject(reg, traject) {
    if (reg.middel === traject) return true;
    if (reg.extraMiddelen && Array.isArray(reg.extraMiddelen)) {
        return reg.extraMiddelen.some(extra => getTrajectFromExtra(extra) === traject);
    }
    return false;
}

// Helper: Telt de gebruikte hoeveelheid voor een specifiek traject (hoofdmiddel + bijgebruik)
function getRegAmount(reg, traject, goalData = null) {
    let total = 0;
    const cannabisTarget = traject === 'cannabis' ? getCannabisTargetUnit(goalData) : 'joints';

    // 1. Hoofdmiddel (alleen als er daadwerkelijk gebruikt/gedronken is)
    if (reg.middel === traject && reg.actieType !== 'alternatief') {
        if (traject === 'alcohol') {
            if (reg.gebruikDetails && reg.gebruikDetails.berekend) {
                total += parseFloat(String(reg.gebruikDetails.berekend).replace(',', '.')) || 0;
            } else if (reg.gebruikDetails && reg.gebruikDetails.aantal) {
                total += parseFloat(String(reg.gebruikDetails.aantal).replace(',', '.')) || 0;
            }
        } else if (traject === 'cannabis') {
            if (reg.gebruikDetails && reg.gebruikDetails.aantal) {
                total += convertCannabisAmount(reg.gebruikDetails.aantal, reg.gebruikDetails.eenheid, cannabisTarget);
            }
        } else {
            if (reg.gebruikDetails && reg.gebruikDetails.aantal) {
                total += parseFloat(String(reg.gebruikDetails.aantal).replace(',', '.')) || 0;
            }
        }
    }

    // 2. Extra middelen ("Ook gebruikt" of "Vervangend middel")
    if (reg.extraMiddelen && Array.isArray(reg.extraMiddelen)) {
        reg.extraMiddelen.forEach(extra => {
            if (getTrajectFromExtra(extra) === traject) {
                if (traject === 'alcohol') {
                    if (extra.berekend) {
                        total += parseFloat(String(extra.berekend).replace(',', '.')) || 0;
                    } else {
                        const rawVal = extra.weergaveAantal !== undefined ? extra.weergaveAantal : extra.aantal;
                        total += parseFloat(String(rawVal || 0).replace(',', '.')) || 0;
                    }
                } else if (traject === 'cannabis') {
                    const rawVal = extra.weergaveAantal !== undefined ? extra.weergaveAantal : extra.aantal;
                    total += convertCannabisAmount(rawVal, extra.eenheid, cannabisTarget);
                } else {
                    const rawVal = extra.weergaveAantal !== undefined ? extra.weergaveAantal : extra.aantal;
                    total += parseFloat(String(rawVal || 0).replace(',', '.')) || 0;
                }
            }
        });
    }

    return parseFloat(total.toFixed(2));
}

// Helper: Berekent de dagelijkse limiet op basis van Doelen Stellen
// Helper: Berekent de dagelijkse limiet op basis van Doelen Stellen
function getMaxAllowedPerDag(goalData, traject) {
    if (!goalData) return Infinity;
    if (goalData.type === 'stoppen') return 0;

    if (goalData.type === 'minderen' && goalData.minderingItems && goalData.minderingItems.length > 0) {
        const isOf = goalData.minderingItems.length > 1 && goalData.minderingCombinatie === 'of';

        if (traject === 'alcohol') {
            const values = goalData.minderingItems.map(item => {
                const liters = parseFloat(String(item.maat || 0).replace(',', '.'));
                const perc = parseFloat(String(item.percentage || 0).replace(',', '.'));
                const stGl = (liters * (perc / 100)) / 0.01;
                return stGl * (parseFloat(String(item.aantalPerDag || 0).replace(',', '.')));
            });
            return isOf ? Math.max(...values) : values.reduce((a, b) => a + b, 0);
        } else if (traject === 'cannabis') {
            const targetUnit = getCannabisTargetUnit(goalData);
            const values = goalData.minderingItems.map(item => convertCannabisAmount(item.aantalPerDag, item.verpakking, targetUnit));
            return isOf ? Math.max(...values) : values.reduce((a, b) => a + b, 0);
        } else {
            const values = goalData.minderingItems.map(i => parseFloat(String(i.aantalPerDag || 0).replace(',', '.')));
            return isOf ? Math.max(...values) : values.reduce((a, b) => a + b, 0);
        }
    }
    return Infinity;
}

// Helper: Berekent de wekelijkse limiet
function getMaxAllowedPerWeek(goalData, traject) {
    if (!goalData || goalData.type === 'stoppen') return 0;

    if (goalData.type === 'minderen' && goalData.minderingItems && goalData.minderingItems.length > 0) {
        const isOf = goalData.minderingItems.length > 1 && goalData.minderingCombinatie === 'of';

        if (traject === 'alcohol') {
            const values = goalData.minderingItems.map(item => {
                const liters = parseFloat(String(item.maat || 0).replace(',', '.'));
                const perc = parseFloat(String(item.percentage || 0).replace(',', '.'));
                const stGl = (liters * (perc / 100)) / 0.01;
                return stGl * (parseFloat(String(item.aantalPerWeek || 0).replace(',', '.')));
            });
            return isOf ? Math.max(...values) : values.reduce((a, b) => a + b, 0);
        } else if (traject === 'cannabis') {
            const targetUnit = getCannabisTargetUnit(goalData);
            const values = goalData.minderingItems.map(item => convertCannabisAmount(item.aantalPerWeek, item.verpakking, targetUnit));
            return isOf ? Math.max(...values) : values.reduce((a, b) => a + b, 0);
        } else {
            const values = goalData.minderingItems.map(i => parseFloat(String(i.aantalPerWeek || 0).replace(',', '.')));
            return isOf ? Math.max(...values) : values.reduce((a, b) => a + b, 0);
        }
    }
    return Infinity;
}

export function renderPersoonlijkModule() {
    window.scrollTo(0, 0);
    loadPersoonlijkCSS();

    const registratiesData = JSON.parse(localStorage.getItem('registratiesData') || '[]');
    const mijnTrajecten = JSON.parse(localStorage.getItem('mijnTrajecten') || '[]');
    const opgeslagenMotto = localStorage.getItem('persoonlijkMotto');
    const huidigMotto = opgeslagenMotto || mottos[0];
    const opgeslagenProfielfoto = localStorage.getItem('persoonlijkProfielfoto');

    function berekenSuccesRatio(regs, middel, goalData) {
        const trajectRegs = regs.filter(r => isRegRelevantForTraject(r, middel));
        if (!trajectRegs || trajectRegs.length === 0) return { ratio: 0, totaal: 0, gehoudenAanDoel: 0 };

        const maxAllowed = getMaxAllowedPerDag(goalData, middel);
        const toDateKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const groupedByDate = {};
        let minTs = Infinity;

        trajectRegs.forEach(reg => {
            const dateObj = new Date(reg.tijdstip);
            dateObj.setHours(0, 0, 0, 0);
            const ts = dateObj.getTime();
            if (ts < minTs) minTs = ts;

            const key = toDateKey(dateObj);
            if (!groupedByDate[key]) groupedByDate[key] = 0;
            groupedByDate[key] += getRegAmount(reg, middel, goalData);
        });

        const curr = new Date();
        curr.setHours(0, 0, 0, 0);
        let dagenOpRij = 0;

        while (curr.getTime() >= minTs) {
            const dailyAmount = groupedByDate[toDateKey(curr)] || 0;
            if (dailyAmount <= maxAllowed + 0.01) {
                dagenOpRij++;
            } else {
                break; // Stop bij de laatste overschrijding
            }
            curr.setDate(curr.getDate() - 1);
        }

        return { ratio: 100, totaal: dagenOpRij, gehoudenAanDoel: dagenOpRij };
    }

    let trajectenHTML = '';

    if (mijnTrajecten.length === 0) {
        trajectenHTML = `
            <div style="text-align: center; padding: 30px 16px; background: #ffffff; border-radius: 20px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05); color: #64748b; width: 100%; max-width: 100%;">
                <div style="font-size: 40px; margin-bottom: 12px;">🧭</div>
                <h3 style="margin: 0 0 6px 0; color: #1e293b; font-size: 16px;">Nog geen trajecten actief</h3>
                <p style="margin: 0; font-size: 14px;">Kies een traject via het menu rechtsboven om hier je doelen en voortgang te zien.</p>
            </div>
        `;
    } else {
        mijnTrajecten.forEach(traject => {
            const config = trajectConfig[traject] || { naam: traject, icon: '📌' };
            
            const savedGoalStr = localStorage.getItem(`arminius_user_goal_${traject}`);
            let doelTekst = "<em>Nog geen doel geformuleerd.</em>";
            let parsedGoalData = null;

            if (savedGoalStr) {
                try {
                    parsedGoalData = JSON.parse(savedGoalStr);
                    if (parsedGoalData.type === 'stoppen') {
                        doelTekst = `Volledig stoppen met ${config.naam.toLowerCase()}`;
                    } else if (parsedGoalData.type === 'minderen') {
    const items = parsedGoalData.minderingItems || [];
    const combinatie = parsedGoalData.minderingCombinatie === 'en' ? 'EN' : 'OF';

    const itemsHTML = items.map((item, idx) => {
        const name = item.drank ? item.drank.charAt(0).toUpperCase() + item.drank.slice(1) : 'Middel';
        const maxDag = item.aantalPerDag || '?';
        const maxWeek = item.aantalPerWeek || '?';

        let dagSub = '';
        let weekSub = '';

        if (traject === 'alcohol') {
            const liters = parseFloat(String(item.maat || 0).replace(',', '.'));
            const perc = parseFloat(String(item.percentage || 0).replace(',', '.'));
            const stGlPerItem = (liters * (perc / 100)) / 0.01;
            const stGlDag = (stGlPerItem * parseFloat(String(maxDag).replace(',', '.'))).toFixed(1).replace('.0', '');
            const stGlWeek = (stGlPerItem * parseFloat(String(maxWeek).replace(',', '.'))).toFixed(1).replace('.0', '');

            dagSub = `<span style="display: block; font-size: 12px; color: #64748b; font-weight: 500;">ca. ${stGlDag} standaardglazen</span>`;
            weekSub = `<span style="display: block; font-size: 12px; color: #64748b; font-weight: 500;">ca. ${stGlWeek} standaardglazen</span>`;
        }

        const divider = idx > 0
            ? `<div style="display: flex; align-items: center; gap: 8px; margin: 8px 0;">
                    <div style="flex: 1; height: 1px; background: #bfdbfe;"></div>
                    <span style="font-size: 11px; font-weight: 800; color: #1d4ed8; background: #dbeafe; padding: 2px 10px; border-radius: 999px; letter-spacing: 0.5px;">${combinatie}</span>
                    <div style="flex: 1; height: 1px; background: #bfdbfe;"></div>
               </div>`
            : '';

        return `
            ${divider}
            <div style="background: #ffffff; border: 1px solid #dbeafe; border-radius: 10px; padding: 10px 12px;">
                <div style="font-size: 15px; font-weight: 700; color: #1e293b; margin-bottom: 6px;">${name}</div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                    <div style="background: #f8fafc; border-radius: 8px; padding: 8px 10px;">
                        <span style="display: block; font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase;">Per dag</span>
                        <span style="display: block; font-size: 14px; font-weight: 700; color: #0f172a;">Maximaal ${maxDag}</span>
                        ${dagSub}
                    </div>
                    <div style="background: #f8fafc; border-radius: 8px; padding: 8px 10px;">
                        <span style="display: block; font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase;">Per week</span>
                        <span style="display: block; font-size: 14px; font-weight: 700; color: #0f172a;">Maximaal ${maxWeek}</span>
                        ${weekSub}
                    </div>
                </div>
            </div>
        `;
    }).join('');

    doelTekst = `
        <strong style="display: block; margin-bottom: 8px;">Minderen met ${config.naam.toLowerCase()}</strong>
        <div style="display: flex; flex-direction: column;">${itemsHTML}</div>
    `;
}
                } catch (e) {
                    doelTekst = savedGoalStr.replace(/"/g, '');
                }
            }

            const succesData = berekenSuccesRatio(registratiesData, traject, parsedGoalData);

            const savedRedenenStr = localStorage.getItem(`arminius_module_redenen_data_${traject}`);
            let top3HTML = '';
            if (savedRedenenStr) {
                try {
                    const savedRedenen = JSON.parse(savedRedenenStr);
                    if (savedRedenen.top3 && savedRedenen.top3.length > 0) {
                        top3HTML = `
                            <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 10px;">
                                ${savedRedenen.top3.map((item, index) => {
                                    const isNadeel = item.type === 'Nadeel';
                                    const bgColor = isNadeel ? '#fef2f2' : '#f0fdf4';
                                    const borderColor = isNadeel ? '#ef4444' : '#10b981';
                                    
                                    return `
                                        <li style="display: flex; align-items: center; gap: 14px; background: ${bgColor}; padding: 14px; border-radius: 12px; border-left: 4px solid ${borderColor}; box-sizing: border-box; max-width: 100%;">
                                            <div style="background: ${borderColor}; color: white; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 15px; flex-shrink: 0; text-align: center; line-height: 1;">
                                                ${index + 1}
                                            </div>
                                            <div style="font-size: 14px; color: #1e293b; line-height: 1.4; word-break: break-word;">
                                                <strong>${isNadeel ? '⚠️' : '✨'} ${item.type}:</strong> ${item.text}
                                            </div>
                                        </li>
                                    `;
                                }).join('')}
                            </ul>
                        `;
                    }
                } catch (e) {}
            }
            if (!top3HTML) {
                top3HTML = `<div style="text-align: center; padding: 16px; background: #f8fafc; border-radius: 12px; border: 1px dashed #cbd5e1; color: #64748b; font-size: 15px;">Nog geen Top 3 ingesteld.</div>`;
            }

            const maxWeekAllowed = getMaxAllowedPerWeek(parsedGoalData, traject);
            let weekTotal = 0;
            let weekBarHTML = '';

            if (maxWeekAllowed > 0 && maxWeekAllowed !== Infinity) {
                const now = new Date();
                const currentDay = now.getDay(); 
                const diffToMonday = currentDay === 0 ? -6 : 1 - currentDay;
                const startOfWeek = new Date(now);
                startOfWeek.setDate(now.getDate() + diffToMonday);
                startOfWeek.setHours(0,0,0,0);

                const trajectRegs = registratiesData.filter(r => isRegRelevantForTraject(r, traject));
                trajectRegs.forEach(reg => {
                    const regDate = new Date(reg.tijdstip);
                    if (regDate >= startOfWeek) {
                        weekTotal += getRegAmount(reg, traject, parsedGoalData);
                    }
                });

                const percentage = Math.min((weekTotal / maxWeekAllowed) * 100, 100);
                let barColor = '#10b981'; 
                if (weekTotal > maxWeekAllowed) barColor = '#ef4444'; 
                else if (percentage >= 80) barColor = '#f59e0b'; 

                const eenheidLabel = getTrajectUnitLabel(traject, parsedGoalData);

                weekBarHTML = `
                    <div style="margin-top: 16px; padding-top: 16px; border-top: 1px dashed #cbd5e1; box-sizing: border-box; max-width: 100%;">
                        <div style="display: flex; justify-content: space-between; font-size: 14px; font-weight: 700; color: #475569; margin-bottom: 8px;">
                            <span>Weekvoortgang (ma-zo)</span>
                            <span>${weekTotal.toFixed(1).replace('.0', '')} / ${maxWeekAllowed.toFixed(1).replace('.0', '')} ${eenheidLabel}</span>
                        </div>
                        <div style="height: 8px; background: #e2e8f0; border-radius: 4px; overflow: hidden; position: relative;">
                            <div style="height: 100%; width: ${percentage}%; background: ${barColor}; border-radius: 4px; transition: width 0.5s ease-out;"></div>
                        </div>
                    </div>
                `;
            }

            trajectenHTML += `
                <div class="responsive-card stagger-2" style="background: #ffffff; border-radius: 20px; padding: 16px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05); margin-bottom: 24px; border-top: 5px solid #2563eb; box-sizing: border-box; width: 100%; max-width: 100%; overflow: hidden;">
                    
                    <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px; width: 100%; max-width: 100%;">
                        <span style="font-size: 28px;">${config.icon}</span>
                        <h3 style="margin: 0; font-size: 20px; font-weight: 800; color: #1e293b;">Mijn traject: ${config.naam}</h3>
                    </div>

                    <div style="display: flex; gap: 20px; flex-wrap: wrap; box-sizing: border-box; width: 100%; max-width: 100%;">
                        
                        <div style="flex: 1 1 280px; min-width: 0; max-width: 100%; display: flex; flex-direction: column; gap: 16px; box-sizing: border-box;">
                            <div style="max-width: 100%;">
                                <h4 style="margin: 0 0 8px 0; font-size: 15px; font-weight: 700; color: #1e293b;">Mijn Doel & Redenen</h4>
                                <div style="background: #eff6ff; border-left: 4px solid #3b82f6; padding: 14px; border-radius: 0 10px 10px 0; box-sizing: border-box; word-break: break-word; max-width: 100%;">
                                    <strong style="color: #1e40af; display: block; margin-bottom: 4px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px;">Mijn doel is:</strong>
                                    <span style="font-size: 15px; color: #1e293b; font-weight: 600; line-height: 1.5;">${doelTekst}</span>
                                </div>
                            </div>
                            <div style="max-width: 100%;">
                                ${top3HTML}
                            </div>
                        </div>

                        <div style="flex: 1 1 280px; min-width: 0; max-width: 100%; display: flex; flex-direction: column; gap: 16px; box-sizing: border-box;">
                            <div style="background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%); border-radius: 14px; padding: 16px; display: flex; align-items: center; justify-content: space-between; gap: 12px; box-sizing: border-box; width: 100%; max-width: 100%;">
                                <div style="min-width: 0; flex: 1;">
                                    <h4 style="margin: 0 0 4px 0; color: #1e40af; font-size: 15px; font-weight: 700;">Succesvolle dagen</h4>
                                    <p style="margin: 0; color: #3b82f6; font-size: 15px; line-height: 1.4; word-break: break-word;">Dagen zonder gebruik of binnen jouw gestelde dagdoel.</p>
                                </div>
                                <div style="background: #ffffff; padding: 8px 16px; border-radius: 10px; box-shadow: 0 2px 4px rgb(0 0 0 / 0.05); text-align: center; flex-shrink: 0; min-width: 72px;">
                                    <span style="display: block; font-size: 24px; font-weight: 800; line-height: 1.1; color: ${succesData.gehoudenAanDoel > 0 ? '#10b981' : '#64748b'};">${succesData.gehoudenAanDoel}</span>
                                    <span style="display: block; font-size: 12px; font-weight: 700; color: #64748b;">${succesData.gehoudenAanDoel === 1 ? 'dag' : 'dagen'}</span>
                                </div>
                            </div>

                            <div style="box-sizing: border-box; width: 100%; min-width: 0; max-width: 100%;">
                                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; gap: 8px;">
                                    <h4 style="margin: 0; font-size: 15px; font-weight: 700; color: #1e293b;">Voortgang Registraties</h4>
                                    <div style="display: flex; align-items: center; gap: 6px; background: #f1f5f9; padding: 3px 6px; border-radius: 10px;">
                                        <button type="button" id="btn-week-prev-${traject}" title="Vorige week" style="background: #ffffff; border: 1px solid #cbd5e1; color: #1e293b; width: 28px; height: 28px; border-radius: 8px; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; padding: 0;">&larr;</button>
                                        <span id="week-label-${traject}" style="font-size: 12px; font-weight: 700; color: #334155; min-width: 96px; text-align: center;">Deze week</span>
                                        <button type="button" id="btn-week-next-${traject}" title="Volgende week" style="background: #ffffff; border: 1px solid #cbd5e1; color: #1e293b; width: 28px; height: 28px; border-radius: 8px; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; padding: 0;">&rarr;</button>
                                    </div>
                                </div>
                                <div style="position: relative; width: 100%; max-width: 100%; background: #f8fafc; border-radius: 12px; padding: 8px; box-sizing: border-box;">
                                    <div id="grafiek-wrapper-${traject}" style="width: 100%; height: 190px;">
                                        <canvas id="grafiek-${traject}"></canvas>
                                    </div>
                                </div>
                                ${weekBarHTML}
                            </div>
                        </div>

                    </div>

                </div>
            `;
        });
    }

    const htmlContent = `
        <div id="persoonlijk-module-root" class="module-container" style="font-family: 'Nunito', sans-serif; color: #1e293b; width: 100%; max-width: 100%; margin: 0; padding: 8px; box-sizing: border-box; padding-bottom: 100px; overflow-x: hidden;">
            
            <div class="stagger-1" style="position: relative; z-index: 50; background: #ffffff; border-radius: 20px; padding: 28px 20px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05); display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 16px; margin-bottom: 24px; box-sizing: border-box; width: 100%; max-width: 100%;">
                
                <div id="profielfoto-container" style="position: relative; width: 120px; height: 120px; border-radius: 50%; background: #f1f5f9; border: 2px ${opgeslagenProfielfoto ? 'solid' : 'dashed'} #cbd5e1; display: flex; align-items: center; justify-content: center; cursor: pointer; overflow: hidden; flex-shrink: 0; margin: 0 auto;" title="Klik om profielfoto toe te voegen">
                    <span id="profielfoto-preview" style="width: 100%; height: 100%; font-size: 56px; line-height: 1; display: flex; align-items: center; justify-content: center;">
                        ${opgeslagenProfielfoto ? `<img src="${opgeslagenProfielfoto}" alt="Profielfoto" style="width: 100%; height: 100%; object-fit: cover;">` : '👤'}
                    </span>
                    <input type="file" id="profielfoto-input" style="position: absolute; inset: 0; opacity: 0; cursor: pointer;" accept="image/*">
                </div>
                
                <div style="width: 100%; max-width: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center;">
                    <div style="position: relative; display: flex; align-items: center; justify-content: center; gap: 6px; margin-bottom: 6px; width: 100%;" id="motto-wrapper">
                        <span style="font-size: 11px; font-weight: 700; color: #2563eb; text-transform: uppercase; letter-spacing: 0.5px;">Jouw Persoonlijke Kompas</span>
                        
                        <div style="display: inline-block;">
                            <button type="button" id="btn-toggle-motto" style="background: none; border: none; font-size: 15px; cursor: pointer; color: #64748b; padding: 2px 4px; border-radius: 4px; transition: background 0.2s;" title="Verander motto">✏️</button>
                            
                            <div id="motto-dropdown" class="hidden" style="position: absolute; left: 50%; transform: translateX(-50%); top: 100%; background: white; border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.15); padding: 8px; width: 260px; max-width: 100%; box-sizing: border-box; z-index: 100; max-height: 350px; overflow-y: auto; border: 1px solid #e2e8f0; margin-top: 4px; text-align: left;">
                                
                                <div style="font-size: 10px; font-weight: 800; color: #94a3b8; text-transform: uppercase; padding: 4px 8px; margin-bottom: 4px;">Eigen motto invullen</div>
                                <div style="padding: 0 8px 12px 8px; border-bottom: 1px solid #e2e8f0; margin-bottom: 8px;">
                                    <input type="text" id="custom-motto-input" placeholder="Typ je eigen motto..." style="width: 100%; padding: 8px 10px; border-radius: 6px; border: 1px solid #cbd5e1; font-size: 15px; box-sizing: border-box; outline: none;">
                                    <button type="button" id="btn-save-custom-motto" style="margin-top: 6px; width: 100%; background: #2563eb; color: white; border: none; padding: 8px; border-radius: 6px; font-weight: 600; font-size: 14px; cursor: pointer;">Motto opslaan</button>
                                </div>

                                <div style="font-size: 10px; font-weight: 800; color: #94a3b8; text-transform: uppercase; padding: 4px 8px; margin-bottom: 4px;">Of kies een voorbeeld</div>
                                ${mottos.map((m) => `
                                    <div class="motto-option" data-motto="${m}" style="padding: 8px 10px; font-size: 15px; color: #1e293b; border-radius: 8px; cursor: pointer; transition: background 0.2s; ${m === huidigMotto ? 'background: #eff6ff; font-weight: 600; color: #2563eb;' : ''}">
                                        "${m}"
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                    
                    <blockquote id="motto-display" style="margin: 0; font-family: 'Playfair Display', Georgia, serif; font-style: italic; font-size: 20px; color: #0f172a; line-height: 1.3; max-width: 100%; text-align: center; word-break: break-word;">
                        "${huidigMotto}"
                    </blockquote>
                </div>

            </div>

            ${trajectenHTML}

            <div class="stagger-3" style="background: #ffffff; border-radius: 20px; padding: 20px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05); box-sizing: border-box; width: 100%; max-width: 100%;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
                    <h3 style="margin: 0; font-size: 18px; font-weight: 700; color: #1e293b;">Inspiratie & Motivatie</h3>
                    <button type="button" id="btn-add-foto" style="background: #2563eb; color: #ffffff; border: none; border-radius: 20px; padding: 6px 14px; font-weight: 700; font-size: 14px; cursor: pointer; font-family: inherit;">+ Foto toevoegen</button>
                    <input type="file" id="inspiratie-foto-input" accept="image/*" style="display: none;">
                </div>
                <p style="margin: 0 0 16px 0; font-size: 15px; color: #64748b; line-height: 1.4;">Beelden die je kracht geven en herinneren aan je doelen.</p>
                
                <div id="fotoalbum-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 12px;">
                    <div style="aspect-ratio: 1; border-radius: 14px; background: #f8fafc; border: 2px dashed #e2e8f0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; color: #94a3b8; font-size: 15px; font-weight: 600; text-align: center;">
                        <span style="font-size: 36px; line-height: 1;">🌄</span>
                        <span>Natuur / Rust</span>
                    </div>
                    <div style="aspect-ratio: 1; border-radius: 14px; background: #f8fafc; border: 2px dashed #e2e8f0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; color: #94a3b8; font-size: 15px; font-weight: 600; text-align: center;">
                        <span style="font-size: 36px; line-height: 1;">🎯</span>
                        <span>Doelgericht</span>
                    </div>
                </div>
            </div>

        </div>
        <style>
            .motto-option:hover { background: #f1f5f9 !important; }
            #btn-toggle-motto:hover { background: #f1f5f9 !important; }
            .hidden { display: none !important; }
        </style>
    `;

    setTimeout(() => {
        initPersoonlijkListeners();
        
        loadChartJS(() => {
            mijnTrajecten.forEach(traject => {
                const trajectRegs = registratiesData.filter(r => isRegRelevantForTraject(r, traject));
                
                const savedGoalStr = localStorage.getItem(`arminius_user_goal_${traject}`);
                let parsedGoalData = null;
                if (savedGoalStr) {
                    try { parsedGoalData = JSON.parse(savedGoalStr); } catch(e) {}
                }

                let weekOffset = 0;
                const prevBtn = document.getElementById(`btn-week-prev-${traject}`);
                const nextBtn = document.getElementById(`btn-week-next-${traject}`);

                const renderWeek = () => {
                    tekenGrafiek(trajectRegs, `grafiek-${traject}`, parsedGoalData, traject, weekOffset);
                    if (nextBtn) {
                        nextBtn.disabled = weekOffset >= 0;
                        nextBtn.style.opacity = weekOffset >= 0 ? '0.35' : '1';
                        nextBtn.style.cursor = weekOffset >= 0 ? 'default' : 'pointer';
                    }
                };

                if (prevBtn) {
                    prevBtn.addEventListener('click', () => {
                        weekOffset--;
                        renderWeek();
                    });
                }
                if (nextBtn) {
                    nextBtn.addEventListener('click', () => {
                        if (weekOffset < 0) {
                            weekOffset++;
                            renderWeek();
                        }
                    });
                }

                renderWeek();
            });
        });
    }, 50);

    return htmlContent;
}

const activeChartInstances = {};

function tekenGrafiek(registraties, canvasId, goalData, traject, weekOffset = 0) {
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    // Vorige grafiek op dit canvas netjes opruimen bij wisselen van week
    if (activeChartInstances[canvasId]) {
        activeChartInstances[canvasId].destroy();
        delete activeChartInstances[canvasId];
    }

    // Bereken maandag t/m zondag van de gekozen week
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const currentDay = now.getDay();
    const diffToMonday = currentDay === 0 ? -6 : 1 - currentDay;

    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMonday + (weekOffset * 7));
    monday.setHours(0, 0, 0, 0);

    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    // Weeklabel bijwerken (bijv. "23 nov – 29 nov")
    const weekLabelEl = document.getElementById(`week-label-${traject}`);
    if (weekLabelEl) {
        const startStr = monday.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' });
        const endStr = sunday.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' });
        weekLabelEl.textContent = `${startStr} – ${endStr}`;
    }

    if (registraties.length === 0) {
        ctx.parentElement.innerHTML = `<div style="height: 100%; display:flex; align-items:center; justify-content:center; color:#94a3b8; font-size:13px; font-style:italic; text-align:center; padding: 10px;">Nog geen registraties voor dit traject.</div>`;
        return;
    }

    const maxAllowedPerDag = getMaxAllowedPerDag(goalData, traject);
    const firstRegTs = Math.min(...registraties.map(r => new Date(r.tijdstip).setHours(0, 0, 0, 0)));

    const groupedByDate = {};
    registraties.forEach(reg => {
        const dateObj = new Date(reg.tijdstip);
        dateObj.setHours(0, 0, 0, 0);
        const ts = dateObj.getTime();
        if (!groupedByDate[ts]) groupedByDate[ts] = 0;
        groupedByDate[ts] += getRegAmount(reg, traject, goalData);
    });

    const dagNamen = ['Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za', 'Zo'];
    const labels = [];
    const dayTimestamps = [];
    const dataBehaald = [];
    const dataNietBehaald = [];

    for (let i = 0; i < 7; i++) {
        const d = new Date(monday);
        d.setDate(monday.getDate() + i);
        const ts = d.getTime();
        const amount = groupedByDate[ts] || 0;

        labels.push(`${dagNamen[i]} ${d.getDate()}`);
        dayTimestamps.push(ts);

        if (amount <= maxAllowedPerDag + 0.01) {
            dataBehaald.push(amount);
            dataNietBehaald.push(0);
        } else {
            dataBehaald.push(0);
            dataNietBehaald.push(amount);
        }
    }

    const weekMax = Math.max(...dataBehaald, ...dataNietBehaald);
    const suggestedMax = weekMax > 0 ? undefined : (maxAllowedPerDag !== Infinity && maxAllowedPerDag > 0 ? maxAllowedPerDag : 5);

    const checkmarkPlugin = {
        id: 'checkmarkPlugin',
        afterDatasetsDraw(chart) {
            const { ctx, scales: { x, y } } = chart;
            const behaaldData = chart.data.datasets[0].data;
            const nietBehaaldData = chart.data.datasets[1].data;
            
            for (let i = 0; i < behaaldData.length; i++) {
                const ts = dayTimestamps[i];
                // Alleen vinkje tonen op dagen vanaf je eerste registratie t/m vandaag
                if (behaaldData[i] === 0 && nietBehaaldData[i] === 0 && ts >= firstRegTs && ts <= todayStart) {
                    const xPos = x.getPixelForValue(i);
                    const yPos = y.getPixelForValue(0) - 14; 
                    ctx.save();
                    ctx.font = '16px Arial';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText('✅', xPos, yPos);
                    ctx.restore();
                }
            }
        }
    };

    activeChartInstances[canvasId] = new Chart(ctx, {
        type: 'bar',
        plugins: [checkmarkPlugin],
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Doel behaald',
                    data: dataBehaald,
                    backgroundColor: '#10b981',
                    borderRadius: 4
                },
                {
                    label: 'Doel niet behaald',
                    data: dataNietBehaald,
                    backgroundColor: '#ef4444',
                    borderRadius: 4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: { stacked: true, grid: { display: false }, ticks: { font: { size: 10 } } },
                y: { 
                    stacked: true, 
                    beginAtZero: true,
                    suggestedMax: suggestedMax,
                    ticks: { font: { size: 10 } },
                    title: { display: true, text: traject === 'alcohol' ? 'Aantal standaardglazen' : (traject === 'cannabis' ? `Aantal (${getTrajectUnitLabel(traject, goalData)})` : (traject === 'cocaine' ? 'Hoeveelheid (gram)' : (traject === 'gokken' ? 'Inzet (€)' : 'Hoeveelheid'))), font: { size: 11, weight: 'bold' } }
                }
            },
            plugins: {
                legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 6, font: { size: 11 } } },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            if(context.parsed.y === 0) return null;
                            let unit = traject === 'alcohol' ? ' standaardglazen' : ' ' + getTrajectUnitLabel(traject, goalData);
                            return context.dataset.label + ': ' + context.parsed.y + unit;
                        }
                    }
                }
            }
        }
    });
}

function comprimeerAfbeelding(file, maxFormaat = 600, kwaliteit = 0.75) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                let width = img.width;
                let height = img.height;

                if (width > height) {
                    if (width > maxFormaat) {
                        height = Math.round((height * maxFormaat) / width);
                        width = maxFormaat;
                    }
                } else {
                    if (height > maxFormaat) {
                        width = Math.round((width * maxFormaat) / height);
                        height = maxFormaat;
                    }
                }

                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', kwaliteit));
            };
            img.onerror = reject;
            img.src = event.target.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

function initPersoonlijkListeners() {
    // 1. Profielfoto verwerken & opslaan
    const profielInput = document.getElementById('profielfoto-input');
    const profielPreview = document.getElementById('profielfoto-preview');
    const profielContainer = document.getElementById('profielfoto-container');

    if (profielInput) {
        profielInput.addEventListener('change', async function(e) {
            const file = e.target.files[0];
            if (!file) return;

            try {
                const compressedDataUrl = await comprimeerAfbeelding(file, 300, 0.8);
                localStorage.setItem('persoonlijkProfielfoto', compressedDataUrl);
                if (profielPreview) {
                    profielPreview.innerHTML = `<img src="${compressedDataUrl}" alt="Profielfoto" style="width: 100%; height: 100%; object-fit: cover;">`;
                }
                if (profielContainer) {
                    profielContainer.style.border = '2px solid #cbd5e1';
                }
            } catch (err) {
                alert('De profielfoto kon niet worden opgeslagen. Probeer eventueel een andere foto.');
                console.error('Fout bij opslaan profielfoto:', err);
            }
            e.target.value = '';
        });
    }

    // 2. Inspiratie & Motivatie fotoalbum
    const btnAddFoto = document.getElementById('btn-add-foto');
    const inspiratieInput = document.getElementById('inspiratie-foto-input');
    const fotoalbumGrid = document.getElementById('fotoalbum-grid');

    function laadInspiratieFotos() {
        try {
            return JSON.parse(localStorage.getItem('persoonlijkInspiratieFotos') || '[]');
        } catch (e) {
            return [];
        }
    }

    function renderFotoalbumGrid() {
        if (!fotoalbumGrid) return;
        const fotos = laadInspiratieFotos();

        if (fotos.length === 0) {
            fotoalbumGrid.innerHTML = `
                <div style="aspect-ratio: 1; border-radius: 14px; background: #f8fafc; border: 2px dashed #e2e8f0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; color: #94a3b8; font-size: 15px; font-weight: 600; text-align: center;">
                    <span style="font-size: 36px; line-height: 1;">🌄</span>
                    <span>Natuur / Rust</span>
                </div>
                <div style="aspect-ratio: 1; border-radius: 14px; background: #f8fafc; border: 2px dashed #e2e8f0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; color: #94a3b8; font-size: 15px; font-weight: 600; text-align: center;">
                    <span style="font-size: 36px; line-height: 1;">🎯</span>
                    <span>Doelgericht</span>
                </div>
            `;
            return;
        }

        fotoalbumGrid.innerHTML = fotos.map((src, index) => `
            <div style="position: relative; aspect-ratio: 1; border-radius: 14px; overflow: hidden; background: #f1f5f9; box-shadow: 0 2px 4px rgba(0,0,0,0.08);">
                <img src="${src}" alt="Inspiratiefoto ${index + 1}" style="width: 100%; height: 100%; object-fit: cover; display: block;">
                <button type="button" class="btn-verwijder-inspiratie" data-index="${index}" title="Foto verwijderen" style="position: absolute; top: 6px; right: 6px; width: 26px; height: 26px; border-radius: 50%; border: none; background: rgba(15, 23, 42, 0.7); color: #ffffff; font-size: 16px; font-weight: 700; line-height: 1; cursor: pointer; display: flex; align-items: center; justify-content: center;">&times;</button>
            </div>
        `).join('');

        fotoalbumGrid.querySelectorAll('.btn-verwijder-inspiratie').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const idx = parseInt(btn.getAttribute('data-index'), 10);
                const huidigeFotos = laadInspiratieFotos();
                huidigeFotos.splice(idx, 1);
                localStorage.setItem('persoonlijkInspiratieFotos', JSON.stringify(huidigeFotos));
                renderFotoalbumGrid();
            });
        });
    }

    renderFotoalbumGrid();

    if (btnAddFoto && inspiratieInput) {
        btnAddFoto.addEventListener('click', () => {
            inspiratieInput.click();
        });

        inspiratieInput.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            try {
                const compressedDataUrl = await comprimeerAfbeelding(file, 600, 0.75);
                const fotos = laadInspiratieFotos();
                fotos.push(compressedDataUrl);
                localStorage.setItem('persoonlijkInspiratieFotos', JSON.stringify(fotos));
                renderFotoalbumGrid();
            } catch (err) {
                alert('De opslagruimte van de browser is bijna vol, waardoor deze foto niet kon worden opgeslagen. Verwijder eerst een oudere foto.');
                console.error('Fout bij opslaan inspiratiefoto:', err);
            }
            e.target.value = '';
        });
    }

    // 3. Motto-menu
    const btnToggle = document.getElementById('btn-toggle-motto');
    const dropdown = document.getElementById('motto-dropdown');
    const mottoDisplay = document.getElementById('motto-display');
    const customInput = document.getElementById('custom-motto-input');
    const btnSaveCustom = document.getElementById('btn-save-custom-motto');

    if (btnToggle && dropdown) {
        dropdown.classList.add('hidden');

        btnToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdown.classList.toggle('hidden');
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('#motto-wrapper')) {
                dropdown.classList.add('hidden');
            }
        });

        dropdown.querySelectorAll('.motto-option').forEach(option => {
            option.addEventListener('click', (e) => {
                e.stopPropagation();
                const newMotto = e.currentTarget.getAttribute('data-motto');
                
                if (mottoDisplay) {
                    mottoDisplay.textContent = `"${newMotto}"`;
                }
                
                localStorage.setItem('persoonlijkMotto', newMotto);
                dropdown.classList.add('hidden');
                
                dropdown.querySelectorAll('.motto-option').forEach(opt => {
                    opt.style.background = 'transparent';
                    opt.style.fontWeight = 'normal';
                    opt.style.color = '#1e293b';
                });
                e.currentTarget.style.background = '#eff6ff';
                e.currentTarget.style.fontWeight = '600';
                e.currentTarget.style.color = '#2563eb';
                
                if (customInput) customInput.value = '';
            });
        });

        if (btnSaveCustom && customInput) {
            customInput.addEventListener('click', (e) => e.stopPropagation()); 
            
            customInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    btnSaveCustom.click();
                }
            });

            btnSaveCustom.addEventListener('click', (e) => {
                e.stopPropagation();
                const newMotto = customInput.value.trim();
                
                if (newMotto) {
                    if (mottoDisplay) mottoDisplay.textContent = `"${newMotto}"`;
                    localStorage.setItem('persoonlijkMotto', newMotto);
                    dropdown.classList.add('hidden');
                    
                    dropdown.querySelectorAll('.motto-option').forEach(opt => {
                        opt.style.background = 'transparent';
                        opt.style.fontWeight = 'normal';
                        opt.style.color = '#1e293b';
                    });
                }
            });
        }
    }
}