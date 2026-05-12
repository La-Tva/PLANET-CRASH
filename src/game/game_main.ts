import { Vector3, PhysicsMotionType } from "@babylonjs/core";
import { scene } from "./init";
import { player, playerAgg, updatePlayer } from "./player";
import { holes, shipCore } from "./world";
import { parts } from "./parts";
import { updateTimer } from "./ui";
import { gameState } from "./state";
import { updateAnimations, createFireEffect, createWeldEffect } from "./animations";

let oxygen = 100;
const totalOxygenTime = 180;
let fixedCount = 0;
const inputMap: any = {};

// GESTION DU CLAVIER
window.addEventListener("keydown", (e) => inputMap[e.key.toLowerCase()] = true);
window.addEventListener("keyup", (e) => inputMap[e.key.toLowerCase()] = false);

const guideLine = (import("./world").then(() => {
    // Initialisé plus bas pour éviter circularité si besoin, 
    // mais ici on peut le faire car game_main est le point d'entrée.
}));

// DÉPLACEMENT DE LA LOGIQUE DE DUST DANS LE RENDER LOOP DIRECTEMENT
import { ParticleSystem, Texture, Color4, MeshBuilder, StandardMaterial, Color3 } from "@babylonjs/core";
const guide = MeshBuilder.CreateCylinder("guideLine", { height: 1, diameter: 0.1 }, scene);
const guideMat = new StandardMaterial("guideMat", scene);
guideMat.emissiveColor = new Color3(1, 0.5, 0); guideMat.alpha = 0.5;
guide.material = guideMat; guide.isVisible = false; guide.isPickable = false;

let dust: ParticleSystem;
scene.onBeforeRenderObservable.addOnce(() => {
    dust = new ParticleSystem("dust", 100, scene);
    dust.particleTexture = new Texture("https://www.babylonjs-playground.com/textures/flare.png", scene);
    dust.emitter = player; dust.minSize = 0.1; dust.maxSize = 0.3;
    dust.emitRate = 0; dust.start();
});

scene.onBeforeRenderObservable.add(() => {
    if (dust) {
        const velocity = playerAgg.body.getLinearVelocity();
        dust.emitRate = velocity.length() > 0.5 ? 30 : 0;
    }
    updateTimer();
    updateAnimations();
    
    if (gameState.gameStarted && !gameState.crashing && !gameState.takingOff && !gameState.isGameFinished) {
        updatePlayer(inputMap);
        
        // SURVIE OXYGÈNE
        const deltaTime = scene.getEngine().getDeltaTime() / 1000;
        oxygen -= (100 / totalOxygenTime) * deltaTime;
        import("./ui").then(m => m.updateOxygen(oxygen));

        if (oxygen <= 0) {
            oxygen = 0; gameState.isGameFinished = true;
            import("./ui").then(m => m.showDeathOverlay());
        }
    }

    if (gameState.waitingForBoarding && !gameState.takingOff) {
        if (Vector3.Distance(player.position, shipCore.position) < 4) {
            gameState.waitingForBoarding = false;
            player.isVisible = false; player.setEnabled(false);
            gameState.takingOff = true;
            createFireEffect();
        }
    }

    // INTERACTION AVEC LES PIÈCES ET SLOTS
    if (gameState.gameStarted && !gameState.isGameFinished) {
        // Affichage des slots si nécessaire
        holes.forEach(h => {
            const m = scene.getMeshByName(h.name);
            if (m) {
                m.isVisible = true;
                const arrow = scene.getMeshByName(h.name + "Arrow");
                if (arrow) arrow.isVisible = true;
            }
        });

        // Ligne de guidage
        let activePart = parts.find(p => p.picked && !p.fixed);
        if (activePart) {
            const hole = holes.find(h => h.type === activePart.type && scene.getMeshByName(h.name));
            const targetMesh = hole ? scene.getMeshByName(hole.name) : null;
            if (targetMesh) {
                const start = player.position.add(new Vector3(0, 1, 0));
                const end = targetMesh.getAbsolutePosition();
                guide.isVisible = true;
                guide.scaling.y = Vector3.Distance(start, end);
                guide.position = Vector3.Center(start, end);
                guide.lookAt(end); guide.rotate(Vector3.Right(), Math.PI / 2);
            } else guide.isVisible = false;
        } else guide.isVisible = false;

        // Ramassage et Fixation
        parts.forEach(part => {
            if (part.fixed) return;
            if (Vector3.Distance(part.mesh.getAbsolutePosition(), player.position) < 2 && !part.picked) {
                part.picked = true; part.mesh.setParent(player);
                part.mesh.position = new Vector3(0, 2.5, 0);
                part.agg.body.setMotionType(PhysicsMotionType.STATIC);
            }
            if (part.picked) {
                holes.forEach(hole => {
                    const holeMesh = scene.getMeshByName(hole.name);
                    if (holeMesh && hole.type === part.type && Vector3.Distance(player.position, holeMesh.getAbsolutePosition()) < 4) {
                        part.picked = false; part.fixed = true;
                        part.mesh.setParent(shipCore); part.mesh.position = holeMesh.position.clone();
                        
                        if (part.type === "Wing") part.mesh.rotation = Vector3.Zero();
                        else if (part.type === "Engine") part.mesh.rotation = new Vector3(Math.PI / 2, 0, 0);
                        else if (part.type === "FuelTank") part.mesh.rotation = Vector3.Zero();

                        holeMesh.dispose();
                        const arrow = scene.getMeshByName(hole.name + "Arrow");
                        if (arrow) arrow.dispose();
                        createWeldEffect(part.mesh.getAbsolutePosition());
                        
                        import("./ui").then(m => m.markItemDone(hole.name.replace("Slot", "")));
                        fixedCount++;
                        if (fixedCount === 4) {
                            gameState.waitingForBoarding = true;
                            const push = player.position.subtract(shipCore.position).normalize();
                            playerAgg.body.setLinearVelocity(new Vector3(push.x * 12, 6, push.z * 12));
                            import("./ui").then(m => m.showBoardingMessage());
                        }
                    }
                });
            }
        });
    }
});

export { startCrashIntro } from "./animations";
