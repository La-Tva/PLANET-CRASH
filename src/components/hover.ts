import { ActionManager, ExecuteCodeAction, Color3, StandardMaterial } from "@babylonjs/core";
import { scene } from "./init";
import { meshes } from "./meshes";

meshes.forEach(mesh => {
    mesh.actionManager = new ActionManager(scene);

    const mat = mesh.material as StandardMaterial;
    const originalColor = mat.diffuseColor.clone();

    // Hover (Noir comme demandé en dernier)
    mesh.actionManager.registerAction(
        new ExecuteCodeAction(ActionManager.OnPointerOverTrigger, () => {
            mat.diffuseColor = Color3.Black();
        })
    );

    // Out
    mesh.actionManager.registerAction(
        new ExecuteCodeAction(ActionManager.OnPointerOutTrigger, () => {
            mat.diffuseColor = originalColor;
        })
    );
});
