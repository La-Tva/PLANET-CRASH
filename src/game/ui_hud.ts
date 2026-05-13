import { gameState } from "./state";

let startTime = 0;

export const startTimer = () => {
    if (!gameState.timerStarted) {
        gameState.timerStarted = true;
        startTime = Date.now();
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

    // Jauge de boost supprimée pour simplifier le HUD

    const diff = Date.now() - startTime;
    const ms = Math.floor((diff % 1000) / 10);
    const s = Math.floor((diff / 1000) % 60);
    const m = Math.floor((diff / 60000) % 60);
    timerDisplay.textContent = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}:${ms.toString().padStart(2, '0')}`;
};
