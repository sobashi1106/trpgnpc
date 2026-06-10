const npcContainer =
    document.getElementById("npcContainer");

const npcTemplate =
    document.getElementById("npcTemplate");

const skillTemplate =
    document.getElementById("skillTemplate");

const addNpcBtn =
    document.getElementById("addNpcBtn");

const battleBtn =
    document.getElementById("battleBtn");

const evadeBtn =
    document.getElementById("evadeBtn");


// --------------------
// ダイス
// --------------------

function rollDice(sides){
    return Math.floor(Math.random() * sides) + 1;
}


// --------------------
// ダメージ式
// 例:
// 1D6
// 2D8+3
// 3D4-1
// --------------------

function rollDamage(formula){

    const match =
        formula.match(
            /^(\d+)D(\d+)([+-]\d+)?$/i
        );

    if(!match){
        return null;
    }

    const count =
        Number(match[1]);

    const sides =
        Number(match[2]);

    const bonus =
        Number(match[3] || 0);

    let total = bonus;

    const rolls = [];

    for(let i=0;i<count;i++){

        const roll =
            rollDice(sides);

        rolls.push(roll);

        total += roll;
    }

    return {
        rolls,
        bonus,
        total
    };
}


// --------------------
// 技追加
// --------------------

function addSkill(skillContainer){

    const skill =
        skillTemplate.content
        .cloneNode(true);

    skill
        .querySelector(".delete-skill-btn")
        .addEventListener(
            "click",
            function(){

                this
                    .closest(".skill-row")
                    .remove();
            }
        );

    skillContainer.appendChild(skill);
}


// --------------------
// NPC追加
// --------------------

function createNpc(){

    const npc =
        npcTemplate.content
        .cloneNode(true);

    const npcCard =
        npc.querySelector(".npc-card");

    const skillContainer =
        npc.querySelector(".skill-container");

    npc
        .querySelector(".delete-npc-btn")
        .addEventListener(
            "click",
            function(){

                npcCard.remove();
            }
        );

    npc
        .querySelector(".add-skill-btn")
        .addEventListener(
            "click",
            function(){

                addSkill(skillContainer);
            }
        );

    npcContainer.appendChild(npc);

    addSkill(
        npcContainer
        .lastElementChild
        .querySelector(".skill-container")
    );
}

addNpcBtn.addEventListener(
    "click",
    createNpc
);


// 初期NPC
createNpc();


// --------------------
// NPCデータ取得
// --------------------

function getNpcData(){

    const cards =
        document.querySelectorAll(
            ".npc-card"
        );

    const npcs = [];

    cards.forEach(card => {

        const skills = [];

        card
        .querySelectorAll(".skill-row")
        .forEach(skill => {

            skills.push({

                name:
                    skill
                    .querySelector(".skill-name")
                    .value,

                rate:
                    Number(
                        skill
                        .querySelector(".skill-rate")
                        .value
                    ),

                damage:
                    skill
                    .querySelector(".skill-damage")
                    .value
            });

        });

        npcs.push({

            name:
                card
                .querySelector(".npc-name")
                .value,

            hp:
                Number(
                    card
                    .querySelector(".npc-hp")
                    .value
                ),

            evade:
                Number(
                    card
                    .querySelector(".npc-evade")
                    .value
                ),

            agi:
                Number(
                    card
                    .querySelector(".npc-agi")
                    .value
                ),

            skills
        });

    });

    return npcs;
}


// --------------------
// 戦闘
// --------------------

battleBtn.addEventListener(
    "click",
    function(){

        const npcs =
            getNpcData();

        if(npcs.length === 0){

            alert(
                "NPCがいません"
            );

            return;
        }

        const order = [];

        npcs.forEach(npc => {

            if(npc.hp <= 0){
                return;
            }

            const initiative =
                rollDice(100)
                + npc.agi;

            order.push({

                npc,
                initiative
            });

        });

        order.sort(
            (a,b) =>
            b.initiative
            - a.initiative
        );

        let html = "";

        order.forEach(
            (entry,index) => {

            const npc =
                entry.npc;

            html += `
<div class="turn-block">

<b>${index+1}位</b>

${npc.name}

<br>

行動値:
${entry.initiative}

<br><br>
`;

            if(
                npc.skills.length === 0
            ){

                html += `
技なし

</div>
`;

                return;
            }

            const skill =
                npc.skills[
                    Math.floor(
                        Math.random()
                        *
                        npc.skills.length
                    )
                ];

            const roll =
                rollDice(100);

            let result =
                "";

            let cssClass =
                "";

            if(roll <= 5){

                result =
                    "クリティカル";

                cssClass =
                    "critical";
            }
            else if(
                roll <= skill.rate
            ){

                result =
                    "成功";

                cssClass =
                    "success";
            }
            else if(
                roll >= 96
                &&
                skill.rate < 100
            ){

                result =
                    "ファンブル";

                cssClass =
                    "fumble";
            }
            else{

                result =
                    "失敗";

                cssClass =
                    "failure";
            }

            html += `
使用技:
${skill.name}

<br>

成功率:
${skill.rate}%

<br>

判定:
${roll}

<br>

<span class="${cssClass}">
${result}
</span>
`;

            if(
                result === "成功"
                ||
                result ===
                "クリティカル"
            ){

                const damage =
                    rollDamage(
                        skill.damage
                    );

                if(damage){

                    html += `
<br><br>

ダメージ式:
${skill.damage}

<br>

出目:
${damage.rolls.join(
" + "
)}

${damage.bonus !== 0
? (
damage.bonus > 0
? " + "
+ damage.bonus
: " - "
+ Math.abs(
damage.bonus
)
)
: ""
}

<br>

<b>
合計:
${damage.total}
</b>
`;
                }
            }

            html += `
</div>
`;
        });

        document
        .getElementById(
            "battleResult"
        )
        .innerHTML = html;

    }
);


// --------------------
// 回避判定
// --------------------

evadeBtn.addEventListener(
    "click",
    function(){

        const name =
            document
            .getElementById(
                "evadeName"
            )
            .value;

        const rate =
            Number(
                document
                .getElementById(
                    "evadeRate"
                )
                .value
            );

        const roll =
            rollDice(100);

        let result;
        let cssClass;

        if(roll <= 5){

            result =
                "クリティカル回避";

            cssClass =
                "critical";
        }
        else if(
            roll <= rate
        ){

            result =
                "回避成功";

            cssClass =
                "success";
        }
        else if(
            roll >= 96
            &&
            rate < 100
        ){

            result =
                "ファンブル";

            cssClass =
                "fumble";
        }
        else{

            result =
                "回避失敗";

            cssClass =
                "failure";
        }

        document
        .getElementById(
            "evadeResult"
        )
        .innerHTML = `
<b>${name}</b>

<br><br>

回避率:
${rate}%

<br>

出目:
${roll}

<br><br>

<span class="${cssClass}">
${result}
</span>
`;
    }
);