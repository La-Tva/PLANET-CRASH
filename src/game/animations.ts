import { Vector3, PhysicsMotionType } from "@babylonjs/core";
import { shipCore } from "./world";
import { player, playerAgg } from "./player";
import { gameState } from "./state";


export const startCrashIntro = (callback: () => void) => {
    gameState.crashing = true;
    gameState.onImpactCallback = callback;
    playerAgg.body.setMotionType(PhysicsMotionType.ANIMATED); 
    player.isVisible = false;
    shipCore.position = new Vector3(0, 60, 0); 
    shipCore.rotation = new Vector3(Math.random(), Math.random(), Math.random());
    import("./init").then(m => {
        m.camera.lockedTarget = shipCore;
    });
};

export const updateAnimations = () => {
    if (gameState.crashing) {
        shipCore.position.y -= 0.4; 
        shipCore.rotation.x += 0.04;
        shipCore.rotation.z += 0.02;
        player.position.copyFrom(shipCore.position);
        player.position.y += 0.5;

        if (shipCore.position.y <= 3.2) {
            shipCore.position.y = 3.2;
            shipCore.rotation = new Vector3(0, 0, 0.4); 
            gameState.crashing = false;

            import("./init").then(m => {
                const cam = m.camera;
                let shakeCount = 0;
                const interval = setInterval(() => {
                    cam.position.x += (Math.random() - 0.5) * 1.5;
                    cam.position.y += (Math.random() - 0.5) * 1.5;
                    shakeCount++;
                    
                    if (shakeCount === 2) {
                        player.isVisible = true;
                        playerAgg.body.setMotionType(PhysicsMotionType.DYNAMIC);
                        const pushDir = new Vector3(Math.random() - 0.5, 0.4, Math.random() - 0.5).normalize();
                        playerAgg.body.setLinearVelocity(new Vector3(pushDir.x * 25, 12, pushDir.z * 25));
                        cam.lockedTarget = player;
                    }

                    if (shakeCount > 15) {
                        clearInterval(interval);
                        if (gameState.onImpactCallback) gameState.onImpactCallback();
                    }
                }, 50);
            });
        }
    }

    // SÉQUENCE DE DÉCOLLAGE
    // Cette partie est exécutée à chaque frame tant que gameState.takingOff est true.
    // On monte le vaisseau de 0.2 unité par frame (environ 12m/s)
    // et on fait suivre la caméra automatiquement.
    if (gameState.takingOff) {
        shipCore.position.y += 0.2; // Le vaisseau monte progressivement
        
        import("./init").then(m => {
            m.camera.lockedTarget = shipCore; // La caméra suit le vaisseau qui s'envole
            m.camera.radius = 20; // On éloigne la caméra pour un effet cinématique
        });
        
        // Quand le vaisseau atteint la hauteur 60 (hors de vue), la mission est validée
        if (shipCore.position.y > 60) {
            gameState.takingOff = false; // On arrête la séquence
            import("./ui").then(m => m.showVictory()); // On affiche l'écran de victoire
        }
    }
};
