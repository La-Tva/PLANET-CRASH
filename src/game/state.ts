export const gameState = {
    gameStarted: false,
    isGameFinished: false,
    timerStarted: false,
    crashing: false,
    takingOff: false,
    waitingForBoarding: false,
    onImpactCallback: null as (() => void) | null
};
