import { Vector3, PhysicsMotionType } from "@babylonjs/core";
import { scene } from "./init";
import { player, playerAgg, updatePlayer } from "./player";
import { holes, shipCore } from "./world";
import { parts } from "./parts";
import { updateTimer } from "./ui";
import { gameState } from "./state";
import { updateAnimations } from "./animations";


let fixedCount = 0;
const inputMap: any = {};

// GESTION DU CLAVIER
window.addEventListener("keydown", (e) => inputMap[e.key.toLowerCase()] = true);
window.addEventListener("keyup", (e) => inputMap[e.key.toLowerCase()] = false);



scene.onBeforeRenderObservable.add(() => {
    updateTimer();
    updateAnimations();
    
    if (gameState.gameStarted && !gameState.crashing && !gameState.takingOff && !gameState.isGameFinished) {
        updatePlayer(inputMap);
        

    }

    // PHASE D'EMBARQUEMENT : Déclenchement du décollage
    // Après les 4 réparations, gameState.waitingForBoarding passe à true.
    // On attend que le joueur retourne près du vaisseau (distance < 4m)
    // pour lancer automatiquement la séquence de décollage.
    if (gameState.waitingForBoarding && !gameState.takingOff) {
        if (Vector3.Distance(player.position, shipCore.position) < 4) {
            gameState.waitingForBoarding = false;
            player.isVisible = false; player.setEnabled(false); // On cache le joueur : il est à bord !
            gameState.takingOff = true; // On active la séquence de décollage dans updateAnimations()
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


        // RAMASSAGE ET FIXATION (Mécanique principale expliquée pour la soutenance)
        parts.forEach(part => {
            if (part.fixed) return; // Si la pièce est déjà réparée, on passe à la suivante

            // 1. LE RAMASSAGE (Automatique par proximité)
            // On calcule la distance absolue entre le joueur et la pièce. S'il est à moins de 2 mètres :
            if (Vector3.Distance(part.mesh.getAbsolutePosition(), player.position) < 2 && !part.picked) {
                part.picked = true; 
                part.mesh.setParent(player); // On "colle" la pièce au joueur pour qu'elle le suive
                part.mesh.position = new Vector3(0, 2.5, 0); // On la soulève virtuellement sur son dos
                part.agg.body.setMotionType(PhysicsMotionType.STATIC); // On désactive sa gravité pour qu'elle ne tombe plus
            }

            // 2. LA RÉPARATION SUR LE VAISSEAU
            if (part.picked) {
                holes.forEach(hole => { // On boucle sur les emplacements vides du vaisseau
                    const holeMesh = scene.getMeshByName(hole.name);
                    
                    // Si le trou existe, que c'est le bon type de pièce, et que le joueur est assez proche (4m) :
                    if (holeMesh && hole.type === part.type && Vector3.Distance(player.position, holeMesh.getAbsolutePosition()) < 4) {
                        
                        part.picked = false; 
                        part.fixed = true; // Mise à jour de l'état logique
                        
                        // On détache la pièce du joueur et on la clipse au vaisseau exactement au niveau du trou
                        part.mesh.setParent(shipCore); 
                        part.mesh.position = holeMesh.position.clone(); 
                        
                        // Application de la bonne rotation selon le type de la pièce
                        if (part.type === "Wing") part.mesh.rotation = Vector3.Zero();
                        else if (part.type === "Engine") part.mesh.rotation = new Vector3(Math.PI / 2, 0, 0);
                        else if (part.type === "FuelTank") part.mesh.rotation = Vector3.Zero();

                        // On détruit l'emplacement transparent et sa flèche car ils ne servent plus
                        holeMesh.dispose();
                        const arrow = scene.getMeshByName(hole.name + "Arrow");
                        if (arrow) arrow.dispose();
                        

                        // Mise à jour de la to-do list dans l'interface (HTML/DOM)
                        import("./ui").then(m => m.markItemDone(hole.name.replace("Slot", "")));
                        
                        // 3. VÉRIFICATION DE FIN DE MISSION
                        fixedCount++;
                        if (fixedCount === 4) { // Si les 4 pièces sont réparées
                            gameState.waitingForBoarding = true;
                            // On pousse le joueur en arrière pour faire un petit effet "cinématique"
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

