import { Color4 } from "@babylonjs/core";
import { meshes } from "./meshes";

// On attend un tout petit peu (100ms) pour laisser à physic.ts le temps de créer les corps physiques
setTimeout(() => {
    console.log(`Collision.ts : Surveillance de ${meshes.length} meshes.`);

    meshes.forEach(mesh => {
        const body = mesh.physicsBody;
        if (!body) {
            console.warn(`Pas de corps physique sur ${mesh.name}`);
            return;
        }

        body.setCollisionCallbackEnabled(true);
        
        body.getCollisionObservable().add(event => {
            const b = event.collidedAgainst.transformNode;
            
            // On ne réagit que si c'est le sol
            if (b.name === "ground") {
                console.log(`BOOM ! ${mesh.name} a touché le sol.`);
                mesh.enableEdgesRendering();
                mesh.edgesColor = new Color4(1, 1, 0, 1);
                mesh.edgesWidth = 4.0;
            }
        });
    });
}, 500); // 500ms pour être vraiment sûr
