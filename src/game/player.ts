import { MeshBuilder, Vector3, StandardMaterial, Color3, PhysicsAggregate, PhysicsShapeType, Quaternion } from "@babylonjs/core";
import { scene, shadowGenerator } from "./init";
import { gameState } from "./state";

// ==========================================
// 👨‍🚀 PLAYER.TS : GESTION DU JOUEUR
// Gère la création du modèle 3D du joueur, sa physique
// et ses contrôles de déplacement (ZQSD + Saut).
// ==========================================

// MATÉRIAUX AUTHENTIQUES
const suitMat = new StandardMaterial("suitMat", scene);
suitMat.diffuseColor = new Color3(1, 1, 1); // Blanc pur
const visorMat = new StandardMaterial("visorMat", scene);
visorMat.emissiveColor = new Color3(1, 0.7, 0); // DORÉ INTENSE
visorMat.specularPower = 128;
const techMat = new StandardMaterial("techMat", scene);
techMat.diffuseColor = new Color3(0.2, 0.2, 0.2);
const tubeMat = new StandardMaterial("tubeMat", scene);
tubeMat.diffuseColor = new Color3(0.8, 0.8, 0.8);

export const setPlayerColor = (colorHex: string) => {
    suitMat.diffuseColor = Color3.FromHexString(colorHex);
};

// 1. DÉFINITION DE LA GÉOMÉTRIE (Capsule simple)
export const player = MeshBuilder.CreateCapsule("player", { height: 2, radius: 0.6 }, scene);
player.position = new Vector3(5, 5, 5);
player.material = suitMat;
shadowGenerator.addShadowCaster(player); // Le joueur projette une ombre

// Visière simple pour indiquer l'avant
const visor = MeshBuilder.CreateBox("visor", { width: 0.8, height: 0.4, depth: 0.3 }, scene);
visor.parent = player; 
visor.position = new Vector3(0, 0.4, 0.5); 
visor.material = visorMat;

// 2. PHYSIQUE DU JOUEUR
// On utilise une capsule physique pour qu'il puisse glisser contre les murs et le sol.
// restitution: 0 pour éviter qu'il ne rebondisse comme une balle.
export const playerAgg = new PhysicsAggregate(player, PhysicsShapeType.CAPSULE, { mass: 1, friction: 0.5, restitution: 0 }, scene);
// On verrouille la rotation physique pour qu'il ne tombe pas en avant/arrière comme un culbuto
playerAgg.body.setMassProperties({ inertia: new Vector3(0, 0, 0) });

// 3. CONTRÔLEUR DE DÉPLACEMENT
// Appelée à chaque frame pour gérer ZQSD et appliquer les forces physiques
export const updatePlayer = (inputMap: any) => {
    if (gameState.isGameFinished) return;
    const move = new Vector3(0, 0, 0);
    const speed = 20;
    if (inputMap["z"] || inputMap["w"]) move.z = 1;
    if (inputMap["s"]) move.z = -1;
    if (inputMap["q"] || inputMap["a"]) move.x = -1;
    if (inputMap["d"]) move.x = 1;
    const camDir = scene.activeCamera!.getForwardRay().direction;
    const rightDir = Vector3.Cross(Vector3.Up(), camDir).normalize();
    const forwardDir = Vector3.Cross(rightDir, Vector3.Up()).normalize();
    const finalMove = forwardDir.scale(move.z).add(rightDir.scale(move.x)).normalize().scale(speed);
    playerAgg.body.setLinearVelocity(new Vector3(finalMove.x, playerAgg.body.getLinearVelocity().y, finalMove.z));
    if (finalMove.length() > 0.1) {
        const targetRotation = Math.atan2(finalMove.x, finalMove.z);
        player.rotationQuaternion = Quaternion.RotationYawPitchRoll(targetRotation, 0, 0);
    }
};
