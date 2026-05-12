import { ActionManager, ExecuteCodeAction, Vector3 } from "@babylonjs/core";
import { scene } from "./init";
import { meshes } from "./meshes";

meshes.forEach(mesh => {
    // On réutilise ou on crée l'ActionManager
    mesh.actionManager = mesh.actionManager || new ActionManager(scene);

    mesh.actionManager.registerAction(
        new ExecuteCodeAction(ActionManager.OnPickTrigger, () => {
            const body = mesh.physicsBody;
            if (body) {
                // Applique une impulsion vers le haut (Y=5) au centre de l'objet
                body.applyImpulse(new Vector3(0, 5, 0), mesh.getAbsolutePosition());
                console.log(`Impulsion appliquée sur : ${mesh.name}`);
            }
        })
    );
});
