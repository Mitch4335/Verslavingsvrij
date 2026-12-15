// src/components/route-progress/route-progress.js

const dagNamen = ['Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za', 'Zo'];

function toDateKey(dateObj) {
    return `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`;
}

function parseStartOfDay(dateInput) {
    if (!dateInput) return null;
    if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.trim())) {
        const [y, m, d] = dateInput.trim().split('-').map(Number);
        return new Date(y, m - 1, d, 0, 0, 0, 0);
    }
    const parsed = new Date(dateInput);
    if (Number.isNaN(parsed.getTime())) return null;
    parsed.setHours(0, 0, 0, 0);
    return parsed;
}

function getCannabisTargetUnit(goalData) {
    if (goalData && goalData.type === 'minderen' && Array.isArray(goalData.minderingItems) && goalData.minderingItems.length > 0) {
        const units = goalData.minderingItems.map(i => String(i.verpakking || '').toLowerCase());
        if (units.every(u => u.includes('gram'))) return 'gram';
    }
    return 'joints';
}

function convertCannabisAmount(amount, fromUnit, toUnit) {
    const val = parseFloat(String(amount || 0).replace(',', '.')) || 0;
    const fromIsGram = String(fromUnit || '').toLowerCase().includes('gram');
    const toIsGram = String(toUnit || '').toLowerCase().includes('gram');
    if (fromIsGram && !toIsGram) return val * 3;
    if (!fromIsGram && toIsGram) return val / 3;
    return val;
}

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

function isRegRelevantForTraject(reg, traject) {
    if (reg.middel === traject) return true;
    if (reg.extraMiddelen && Array.isArray(reg.extraMiddelen)) {
        return reg.extraMiddelen.some(extra => getTrajectFromExtra(extra) === traject);
    }
    return false;
}

function getRegAmount(reg, traject, goalData = null) {
    let total = 0;
    const cannabisTarget = traject === 'cannabis' ? getCannabisTargetUnit(goalData) : 'joints';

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
        } else if (reg.gebruikDetails && reg.gebruikDetails.aantal) {
            total += parseFloat(String(reg.gebruikDetails.aantal).replace(',', '.')) || 0;
        }
    }

    if (reg.extraMiddelen && Array.isArray(reg.extraMiddelen)) {
        reg.extraMiddelen.forEach(extra => {
            if (getTrajectFromExtra(extra) === traject) {
                if (traject === 'alcohol' && extra.berekend) {
                    total += parseFloat(String(extra.berekend).replace(',', '.')) || 0;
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

function getMaxAllowedPerDag(goalData, traject) {
    if (!goalData || !goalData.type) return null;
    if (goalData.type === 'stoppen') return 0;

    if (goalData.type === 'minderen' && Array.isArray(goalData.minderingItems) && goalData.minderingItems.length > 0) {
        const isOf = goalData.minderingItems.length > 1 && goalData.minderingCombinatie === 'of';

        if (traject === 'alcohol') {
            const values = goalData.minderingItems.map(item => {
                const liters = parseFloat(String(item.maat || 0).replace(',', '.'));
                const perc = parseFloat(String(item.percentage || 0).replace(',', '.'));
                const stGl = (liters * (perc / 100)) / 0.01;
                return stGl * (parseFloat(String(item.aantalPerDag || 0).replace(',', '.')));
            });
            return isOf ? Math.max(...values) : values.reduce((a, b) => a + b, 0);
        }

        if (traject === 'cannabis') {
            const targetUnit = getCannabisTargetUnit(goalData);
            const values = goalData.minderingItems.map(item => convertCannabisAmount(item.aantalPerDag, item.verpakking, targetUnit));
            return isOf ? Math.max(...values) : values.reduce((a, b) => a + b, 0);
        }

        const values = goalData.minderingItems.map(i => parseFloat(String(i.aantalPerDag || 0).replace(',', '.')));
        return isOf ? Math.max(...values) : values.reduce((a, b) => a + b, 0);
    }

    return null;
}

function getMedalTier(days) {
    if (!days || days < 1) return null;
    if (days <= 6) {
        return {
            img: 'src/assets/medals/medal-wood.png',
            label: 'Hout',
            textColor: '#451a03',
            shadow: '0 1px 1px rgba(255,255,255,0.45)',
            numberTop: '45%'
        };
    }
    if (days <= 14) {
        return {
            img: 'src/assets/medals/medal-bronze.png',
            label: 'Brons',
            textColor: '#ffffff',
            shadow: '0 1px 3px rgba(0,0,0,0.45)',
            numberTop: '45%'
        };
    }
    if (days <= 31) {
        return {
            img: 'src/assets/medals/medal-silver.png',
            label: 'Zilver',
            textColor: '#0f172a',
            shadow: '0 1px 1px rgba(255,255,255,0.65)',
            numberTop: '45%'
        };
    }
    if (days <= 91) {
        return {
            img: 'src/assets/medals/medal-gold.png',
            label: 'Goud',
            textColor: '#3f1a02',
            shadow: '0 1px 1px rgba(255,255,255,0.5)',
            numberTop: '48%'
        };
    }
    if (days <= 182) {
        return {
            img: 'src/assets/medals/medal-platinum.png',
            label: 'Platinum',
            textColor: '#082f49',
            shadow: '0 1px 1px rgba(255,255,255,0.7)',
            numberTop: '48%'
        };
    }
    return {
        img: 'src/assets/medals/medal-master.png',
        label: 'Meester',
        textColor: '#ffffff',
        shadow: '0 2px 4px rgba(0,0,0,0.65)',
        numberTop: '56%'
    };
}

function renderMedalHTML(days) {
    const tier = getMedalTier(days);
    if (!tier) return '';

    const numText = String(days);
    const fontSize = numText.length >= 3 ? '19px' : numText.length === 2 ? '24px' : '28px';

    return `
        <div style="position: relative; width: 92px; height: 104px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; filter: drop-shadow(0 6px 12px rgba(15, 23, 42, 0.14));">
            <img src="${tier.img}" alt="${tier.label} medaille" style="width: 100%; height: 100%; object-fit: contain;" />
            <div style="position: absolute; top: ${tier.numberTop}; left: 50%; transform: translate(-50%, -50%); display: flex; flex-direction: column; align-items: center; justify-content: center; width: 75%; text-align: center; pointer-events: none; line-height: 1;">
                <span style="font-family: 'Inter', 'Nunito', sans-serif; font-weight: 900; font-size: ${fontSize}; color: ${tier.textColor}; text-shadow: ${tier.shadow}; letter-spacing: -0.5px;">
                    ${numText}
                </span>
                <span style="font-family: 'Inter', 'Nunito', sans-serif; font-weight: 800; font-size: 8px; text-transform: uppercase; letter-spacing: 0.8px; color: ${tier.textColor}; opacity: 0.9; margin-top: 2px; text-shadow: ${tier.shadow};">
                    ${days === 1 ? 'DAG' : 'DAGEN'}
                </span>
            </div>
        </div>
    `;
}

export function getRouteProgressHTML(traject) {
    if (!traject) return '';

    const allRegs = JSON.parse(localStorage.getItem('registratiesData') || '[]');
    const trajectRegs = allRegs.filter(r => isRegRelevantForTraject(r, traject));

    let goalData = null;
    try {
        const rawGoal = localStorage.getItem(`arminius_user_goal_${traject}`);
        if (rawGoal) goalData = JSON.parse(rawGoal);
    } catch (e) {
        goalData = null;
    }

    const maxAllowed = getMaxAllowedPerDag(goalData, traject);
    const hasGoal = maxAllowed !== null && maxAllowed !== undefined;
    const goalStartDate = hasGoal
        ? (parseStartOfDay(goalData.startDate) || parseStartOfDay(goalData.createdAt))
        : null;

    const dailyTotals = {};
    const recordedDays = new Set();

    trajectRegs.forEach(reg => {
        const d = new Date(reg.tijdstip);
        d.setHours(0, 0, 0, 0);
        const key = toDateKey(d);
        recordedDays.add(key);
        dailyTotals[key] = (dailyTotals[key] || 0) + getRegAmount(reg, traject, goalData);
    });

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayTs = today.getTime();
    const todayKey = toDateKey(today);

    const dayOfWeek = today.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(today);
    monday.setDate(today.getDate() + diffToMonday);

    const weekDotsHTML = dagNamen.map((naam, idx) => {
        const dayDate = new Date(monday);
        dayDate.setDate(monday.getDate() + idx);
        const ts = dayDate.getTime();
        const key = toDateKey(dayDate);
        const amount = dailyTotals[key] || 0;
        const isBeforeGoal = hasGoal && goalStartDate && ts < goalStartDate.getTime();
        const exceeded = hasGoal && !isBeforeGoal && amount > maxAllowed + 0.01;
        const isToday = ts === todayTs;
        const isFuture = ts > todayTs;

        let dotStyle = 'background: #e2e8f0; border: 2px solid #cbd5e1; color: #64748b;';

        if (isToday) {
            if (exceeded) {
                dotStyle = 'background: #ef4444; border: 2px solid #dc2626; color: #ffffff;';
            } else {
                dotStyle = 'background: #ffffff; border: 2.5px solid #2563eb; color: #1e293b; box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.15);';
            }
        } else if (!isFuture) {
            if (!hasGoal || isBeforeGoal) {
                dotStyle = 'background: #f1f5f9; border: 2px solid #e2e8f0; color: #94a3b8;';
            } else if (exceeded) {
                dotStyle = 'background: #ef4444; border: 2px solid #dc2626; color: #ffffff;';
            } else {
                dotStyle = 'background: #10b981; border: 2px solid #059669; color: #ffffff;';
            }
        }

        const showCheck = !isFuture && !isToday && hasGoal && !isBeforeGoal && !exceeded;
        const showExcl = !isFuture && exceeded;

        return `
            <div style="display: flex; flex-direction: column; align-items: center; gap: 5px; min-width: 0;">
                <div style="width: 26px; height: 26px; border-radius: 50%; ${dotStyle} display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 800; transition: transform 0.2s;">
                    ${showCheck ? '✓' : (showExcl ? '!' : '')}
                </div>
                <span style="font-size: 11px; font-weight: ${isToday ? '800' : '600'}; color: ${isToday ? '#1e293b' : '#64748b'};">${naam}</span>
            </div>
        `;
    }).join('');

    let streak = 0;
    if (hasGoal && goalStartDate && goalStartDate.getTime() <= todayTs) {
        const startTs = goalStartDate.getTime();
        const todayAmount = dailyTotals[todayKey] || 0;
        const todayExceeded = todayAmount > maxAllowed + 0.01;

        if (!todayExceeded) {
            if (recordedDays.has(todayKey)) {
                streak++;
            }
            const cursor = new Date(today);
            cursor.setDate(cursor.getDate() - 1);

            while (cursor.getTime() >= startTs) {
                const cKey = toDateKey(cursor);
                const cAmount = dailyTotals[cKey] || 0;
                const cExceeded = cAmount > maxAllowed + 0.01;
                if (!cExceeded) {
                    streak++;
                } else {
                    break;
                }
                cursor.setDate(cursor.getDate() - 1);
            }
        }
    }

    const medalHTML = renderMedalHTML(streak);

    return `
        <div id="route-progress-banner" style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 22px; padding: 14px 16px; margin-bottom: 12px; box-shadow: 0 6px 18px rgba(15, 23, 42, 0.04); display: flex; align-items: center; justify-content: space-between; gap: 12px;">
            <div style="flex: 1; min-width: 0;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                    <span style="font-size: 11px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.6px;">Deze week</span>
                    ${!hasGoal ? `<span style="font-size: 11px; color: #94a3b8; font-weight: 600;">Stel een doel in bij Doelen</span>` : ''}
                </div>
                <div style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; align-items: center;">
                    ${weekDotsHTML}
                </div>
            </div>
            ${medalHTML}
        </div>
    `;
}