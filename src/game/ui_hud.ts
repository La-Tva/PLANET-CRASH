import { gameState } from "./state";

let startTime = 0;

export const startTimer = () => {
    if (!gameState.timerStarted) {
        gameState.timerStarted = true;
        startTime = Date.now();
    }
};

export const updateOxygen = (percent: number) => {
    const bar = document.getElementById("oxy-bar");
    const text = document.getElementById("oxy-percent");
    if (bar && text) {
        bar.style.height = `${percent}%`;
        text.innerText = `${Math.ceil(percent)}%`;
        if (percent < 25) {
            bar.style.background = "#ff3333";
            text.style.color = "#ff3333";
        } else if (percent < 50) {
            bar.style.background = "#f1c40f";
            text.style.color = "#f1c40f";
        } else {
            bar.style.background = "#00ff88";
            text.style.color = "#00ff88";
        }
    }
};

export const markItemDone = (id: string) => {
    const item = document.getElementById(`todo-${id}`);
    if (item) item.classList.add("done");
};

export const showBoardingMessage = () => {
    const alert = document.getElementById("boarding-alert");
    if (alert) {
        alert.style.display = "block";
        setTimeout(() => { alert.style.display = "none"; }, 5000);
    }
};

export const updateTimer = () => {
    if (gameState.isGameFinished || !gameState.timerStarted) return;
    
    const timerDisplay = document.getElementById("timer-display");
    if (!timerDisplay) return;

    // Update Boost Bar (Dynamic Import for player to avoid cycle)
    import("./player").then(p => {
        const bar = document.getElementById("boost-bar");
        if (bar) bar.style.width = `${p.boostFuel}%`;
    });

    const diff = Date.now() - startTime;
    const ms = Math.floor((diff % 1000) / 10);
    const s = Math.floor((diff / 1000) % 60);
    const m = Math.floor((diff / 60000) % 60);
    timerDisplay.textContent = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}:${ms.toString().padStart(2, '0')}`;
};
