import { camera, canvas } from "./init";
import { startCrashIntro } from "./animations";
import { gameState } from "./state";
import { injectStyles } from "./ui_styles";
import { startTimer } from "./ui_hud";

// Injection des styles CSS
injectStyles();

const uiContainer = document.createElement("div");
uiContainer.id = "game-ui";
uiContainer.innerHTML = `
    <div id="timer-display">00:00:00</div>
    <div id="countdown-display">3</div>
    <div id="boarding-alert">VAISSEAU RÉPARÉ !<br>RETOURNEZ AU COCKPIT !</div>
    
    <div id="todo-list">
        <div style="font-weight:bold; color:#00d4ff; margin-bottom:10px;">OBJECTIFS RÉPARATION :</div>
        <div id="todo-Engine" class="todo-item">● Moteur Principal</div>
        <div id="todo-WingL" class="todo-item">● Aile Gauche</div>
        <div id="todo-WingR" class="todo-item">● Aile Droite</div>
        <div id="todo-Fuel" class="todo-item">● Réservoir H-P</div>
    </div>
    
    <div id="boost-container"><div id="boost-bar"></div></div>
    
    <div id="start-overlay">
        <div id="bg-image"></div>
        <div id="scanlines"></div>
        <div id="vignette"></div>
        <div class="glass-panel" style="width: 450px;">
            <h1 class="title-glow" style="font-size: 42px; margin-bottom: 5px;">PLANET CRASH</h1>
            <p class="lore" style="margin-bottom: 10px; font-size: 14px;">"Signal critique sur Xylon-4. Réparez la structure avant épuisement de l'oxygène."</p>
            <div class="controls" style="margin-bottom: 15px; background: rgba(0,212,255,0.05); padding: 10px; border-radius: 5px; font-size: 12px; border: 1px solid rgba(0,212,255,0.2);">
                <p style="margin:0;">🚀 <b>ZQSD</b> : Déplacement | ⏫ <b>ESPACE</b> : Saut</p>
            </div>
            
            <div id="high-scores" style="margin: 0 0 20px 0; max-height: 120px;">
                <h3 style="margin-top: 0; color: #00d4ff; font-size: 12px; border-bottom: 1px solid rgba(0,212,255,0.3); padding-bottom: 5px;">ARCHIVES DES MEILLEURS PILOTES</h3>
                <div id="scores-list-start"></div>
            </div>

            <div id="color-selector" style="margin-bottom: 15px;">
                <div style="display: flex; gap: 8px; justify-content: center;">
                    <div class="color-opt active" data-color="#f2f2ff" style="background: #f2f2ff; width:24px; height:24px;"></div>
                    <div class="color-opt" data-color="#e74c3c" style="background: #e74c3c; width:24px; height:24px;"></div>
                    <div class="color-opt" data-color="#2980b9" style="background: #2980b9; width:24px; height:24px;"></div>
                    <div class="color-opt" data-color="#f1c40f" style="background: #f1c40f; width:24px; height:24px;"></div>
                    <div class="color-opt" data-color="#2ecc71" style="background: #2ecc71; width:24px; height:24px;"></div>
                </div>
            </div>
            <button id="btn-play" class="btn-game" style="width: 100%; margin-top:0;">INITIALISER LA MISSION</button>
        </div>
    </div>

    <div id="oxygen-container">
        <div id="oxy-label">O2</div>
        <div id="oxy-bg"><div id="oxy-bar"></div></div>
        <div id="oxy-percent">100%</div>
    </div>

    <div id="death-overlay" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:radial-gradient(circle, transparent 0%, rgba(0,0,0,0.9) 100%); z-index:2000; backdrop-filter:blur(5px); flex-direction:column; justify-content:center; align-items:center;">
        <h1 style="color:#ff3333; font-size:48px; text-shadow:0 0 20px #ff0000; margin-bottom:10px;">ASPHYXIE</h1>
        <p style="color:#fff; font-size:18px; margin-bottom:30px;">SIGNAL VITAL PERDU... OXYGÈNE ÉPUISÉ.</p>
        <button class="btn-game" onclick="window.location.reload()">RÉESSAYER</button>
    </div>

    <div id="end-overlay">
        <div class="glass-panel">
            <h1 style="color: #f1c40f; margin: 0 0 10px 0;">MISSION RÉUSSIE</h1>
            <p style="font-size: 24px; margin-bottom: 20px;">Temps final : <span id="final-time" style="color: #00d4ff">--</span></p>
            
            <div id="input-container" style="margin-bottom: 25px;">
                <input type="text" id="name-input" placeholder="NOM DU PILOTE" maxlength="15">
                <button id="btn-save" class="btn-game" style="font-size: 14px; padding: 10px 25px; margin-top: 0;">VALIDER</button>
            </div>

            <div id="high-scores">
                <h3 style="margin-top: 0; color: #00d4ff; font-size: 14px; border-bottom: 1px solid rgba(0,212,255,0.3); padding-bottom: 5px;">DERNIÈRE PERFORMANCE</h3>
                <div id="scores-list-end"></div>
            </div>
            <button class="btn-game" onclick="window.location.href='?autoStart=true'">NOUVELLE MISSION</button>
        </div>
    </div>
`;
document.body.appendChild(uiContainer);

// Éléments
const startOverlay = document.getElementById("start-overlay")!;
const endOverlay = document.getElementById("end-overlay")!;
const bgImage = document.getElementById("bg-image")!;
const timerDisplay = document.getElementById("timer-display")!;

// Refactorisation de l'affichage des scores
export const refreshScores = (containerId: string) => {
    const list = document.getElementById(containerId);
    if (!list) return;

    let scores = JSON.parse(localStorage.getItem("planet_crash_scores_v2") || "[]");
    scores.sort((a: any, b: any) => a.time.localeCompare(b.time));
    
    list.innerHTML = scores.map((s: any) => `
        <div class="score-row">
            <span class="score-name">${s.name}</span>
            <span class="score-time">${s.time}</span>
        </div>
    `).join("") || "<p style='color:#666; font-size:12px;'>AUCUNE ARCHIVE</p>";

    if (scores.length > 0) {
        const resetBtn = document.createElement("p");
        resetBtn.innerHTML = "EFFACER TOUT";
        resetBtn.style.cssText = "font-size: 9px; color: #ff3333; cursor: pointer; margin-top: 10px; opacity: 0.5; text-align:center;";
        resetBtn.onclick = () => {
            if (confirm("Effacer les archives ?")) {
                localStorage.removeItem("planet_crash_scores_v2");
                refreshScores("scores-list-start");
                refreshScores("scores-list-end");
            }
        };
        list.appendChild(resetBtn);
    }
};

// Logique de démarrage
const urlParams = new URLSearchParams(window.location.search);
const isAutoStart = urlParams.get("autoStart") === "true";

const handleStart = () => {
    startOverlay.style.display = "none";
    startCrashIntro(() => {
        gameState.gameStarted = true;
        import("./init").then(m => m.camera.attachControl(m.canvas, true));
        startTimer();
        const todo = document.getElementById("todo-list");
        if (todo) todo.style.display = "block";
        const oxy = document.getElementById("oxygen-container");
        if (oxy) oxy.style.display = "flex";
    });
};

document.getElementById("btn-play")?.addEventListener("click", handleStart);
if (isAutoStart) handleStart();

// Initialisation au chargement
refreshScores("scores-list-start");

// Parallaxe et Couleur
document.addEventListener("mousemove", (e) => {
    if (startOverlay.style.display === "none") return;
    const x = (window.innerWidth / 2 - e.pageX) / 50;
    const y = (window.innerHeight / 2 - e.pageY) / 50;
    bgImage.style.transform = `translate(${x}px, ${y}px) scale(1.1)`;
});

document.querySelectorAll(".color-opt").forEach(opt => {
    opt.addEventListener("click", () => {
        document.querySelectorAll(".color-opt").forEach(o => o.classList.remove("active"));
        opt.classList.add("active");
        const color = opt.getAttribute("data-color");
        if (color) import("./player").then(m => m.setPlayerColor(color));
    });
});

export const showDeathOverlay = () => {
    const overlay = document.getElementById("death-overlay");
    if (overlay) overlay.style.display = "flex";
};

export const showVictory = () => {
    gameState.isGameFinished = true;
    const finalTime = timerDisplay.textContent!;
    endOverlay.style.display = "flex";
    document.getElementById("final-time")!.textContent = finalTime;
    
    refreshScores("scores-list-end");

    const saveBtn = document.getElementById("btn-save")!;
    const nameInput = document.getElementById("name-input") as HTMLInputElement;
    const inputContainer = document.getElementById("input-container")!;

    saveBtn.onclick = () => {
        const name = nameInput.value.trim().toUpperCase() || "PILOTE ANONYME";
        let scores = JSON.parse(localStorage.getItem("planet_crash_scores_v2") || "[]");
        scores.push({ name, time: finalTime });
        localStorage.setItem("planet_crash_scores_v2", JSON.stringify(scores));
        inputContainer.style.display = "none";
        refreshScores("scores-list-end");
    };
};

export * from "./ui_hud";
