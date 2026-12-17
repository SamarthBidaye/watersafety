function getColor(tds, ph, answers){
    const safeAnswer = answers || {};
    const reasons = [];
    let level = 0;
    // tds mark level based on physical value ( TDS Meter )
    if ( tds > 1000){
        level = 2;
        reasons.push("TDS is above 1000 ppm");
    }else if (tds > 500){
        if (level < 1){
            level = 1
        }
        reasons.push("TDS is above 500 ppm")
    }

    // Ph Based test

    if (ph < 6.5 || ph > 8.5){
        if (level < 1){
            level = 1;
        }
        reasons.push("pH is outside 6.5 to 8.5");
    }

    let yesCount = 0;
    if (safeAnswer.toilet){
        yesCount = yesCount + 1;
        reasons.push("Toilet or septic tank within 15 m");
    }
    if (safeAnswer.cracked){
        yesCount = yesCount+1;
        reasons.push("Cracked or dirty platform");
    }
    if (safeAnswer.cloudy){
        yesCount = yesCount + 1;
        reasons.push("Cloudy or smelly water");
    }
    if (safeAnswer.stagnant){
        yesCount = yesCount +1;
        reasons.push("Stagnant water open drain nearby");
    }
    if(safeAnswer.illness){
        yesCount = yesCount +1;
        reasons.push("Illness")
    }
    if(yesCount >=3){
        level = 2
    } else if (yesCount >= 1){
        if (level < 1){
            level = 1
        }
    }

    let color = "green"
    if (level === 2){
        color = "red";
    }else if (level === 1){
        color = "yellow";
    }

    return { color : color, reasons: reasons };
}

module.exports = { getColor };