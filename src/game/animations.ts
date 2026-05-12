import { Vector3, ParticleSystem, Texture, Color4, PhysicsMotionType } from "@babylonjs/core";
import { scene } from "./init";
import { shipCore } from "./world";
import { player, playerAgg } from "./player";
import { gameState } from "./state";

export const createFireEffect = () => {
    const ps = new ParticleSystem("fire", 1000, scene);
    ps.particleTexture = new Texture("https://www.babylonjs-playground.com/textures/flare.png", scene);
    ps.emitter = shipCore;
    ps.minEmitBox = new Vector3(-1, -3, -1);
    ps.maxEmitBox = new Vector3(1, -3, 1);
    ps.color1 = new Color4(1, 0.5, 0, 1);
    ps.color2 = new Color4(1, 0.2, 0, 1);
    ps.direction1 = new Vector3(0, -1, 0);
    ps.minSize = 0.5; ps.maxSize = 2.0;
    ps.emitRate = 500;
    ps.start();
    return ps;
};

export const createWeldEffect = (pos: Vector3) => {
    const ps = new ParticleSystem("weld", 100, scene);
    ps.particleTexture = new Texture("https://www.babylonjs-playground.com/textures/flare.png", scene);
    ps.emitter = pos;
    ps.color1 = new Color4(1, 0.9, 0.2, 1);
    ps.color2 = new Color4(1, 0.4, 0, 1);
    ps.minSize = 0.1; ps.maxSize = 0.4;
    ps.targetStopDuration = 0.4;
    ps.start();
};

export const startCrashIntro = (callback: () => void) => {
    gameState.crashing = true;
    gameState.onImpactCallback = callback;
    playerAgg.body.setMotionType(PhysicsMotionType.ANIMATED); 
    player.isVisible = false;
    shipCore.position = new Vector3(0, 60, 0); 
    shipCore.rotation = new Vector3(Math.random(), Math.random(), Math.random());
    const trail = createFireEffect();
    trail.emitter = shipCore;
    trail.targetStopDuration = 3;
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
            createWeldEffect(shipCore.getAbsolutePosition()); 
            const impactPS = new ParticleSystem("impact", 1000, scene);
            impactPS.particleTexture = new Texture("https://www.babylonjs-playground.com/textures/flare.png", scene);
            impactPS.emitter = shipCore.position.clone();
            impactPS.minEmitBox = new Vector3(-10, 0, -10);
            impactPS.maxEmitBox = new Vector3(10, 2, 10);
            impactPS.color1 = new Color4(0.4, 0.3, 0.2, 1);
            impactPS.targetStopDuration = 1.0;
            impactPS.start();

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

    if (gameState.takingOff) {
        shipCore.position.y += 0.2;
        import("./init").then(m => {
            m.camera.lockedTarget = shipCore;
            m.camera.radius = 20;
        });
        if (shipCore.position.y > 60) {
            gameState.takingOff = false;
            import("./ui").then(m => m.showVictory());
        }
    }
};
