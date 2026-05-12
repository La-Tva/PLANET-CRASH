export const injectStyles = () => {
    const style = document.createElement("style");
    style.innerHTML = `
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700&display=swap');
        body { margin: 0; overflow: hidden; background: #000; font-family: 'Orbitron', sans-serif; }
        #renderCanvas { width: 100%; height: 100%; touch-action: none; outline: none; }
        
        #timer-display { position: absolute; top: 20px; right: 20px; color: #00d4ff; font-size: 24px; text-shadow: 0 0 10px rgba(0,212,255,0.5); z-index: 100; }
        #countdown-display { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); color: #fff; font-size: 120px; font-weight: bold; text-shadow: 0 0 30px #00d4ff; display: none; z-index: 1000; pointer-events: none; }
        
        .glass-panel { background: rgba(0, 10, 20, 0.7); backdrop-filter: blur(15px); border: 1px solid rgba(0, 212, 255, 0.2); border-radius: 20px; padding: 40px; text-align: center; color: white; box-shadow: 0 0 50px rgba(0,0,0,0.5); }
        .title-glow { font-size: 48px; margin-bottom: 10px; background: linear-gradient(180deg, #fff 0%, #00d4ff 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; filter: drop-shadow(0 0 15px rgba(0,212,255,0.8)); letter-spacing: 4px; }
        
        .btn-game { background: linear-gradient(135deg, #00d4ff 0%, #0055ff 100%); border: none; padding: 15px 40px; color: white; font-family: 'Orbitron', sans-serif; font-weight: bold; border-radius: 30px; cursor: pointer; transition: all 0.3s; text-transform: uppercase; letter-spacing: 2px; margin-top: 20px; box-shadow: 0 5px 15px rgba(0,85,255,0.4); }
        .btn-game:hover { transform: translateY(-3px) scale(1.05); box-shadow: 0 8px 25px rgba(0,212,255,0.6); filter: brightness(1.2); }
        
        #start-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; display: flex; justify-content: center; align-items: center; z-index: 1000; background: #000; transition: opacity 0.5s; }
        #bg-image { position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: url('https://images.unsplash.com/photo-1614728263952-84ea256f9679?auto=format&fit=crop&q=80&w=2000') center/cover; opacity: 0.4; filter: blur(2px); transition: transform 0.1s ease-out; }
        #scanlines { position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06)); z-index: 2; background-size: 100% 4px, 3px 100%; pointer-events: none; }
        #vignette { position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: radial-gradient(circle, transparent 20%, rgba(0,0,0,0.8) 100%); pointer-events: none; }
        
        .lore { font-style: italic; color: rgba(255,255,255,0.7); margin-bottom: 25px; font-size: 15px; line-height: 1.6; }
        .controls { text-align: left; background: rgba(0,0,0,0.3); padding: 20px; border-radius: 10px; font-size: 13px; border: 1px solid rgba(255,255,255,0.1); color: #00d4ff; }
        
        #boost-container { position: absolute; bottom: 30px; left: 50%; transform: translateX(-50%); width: 300px; height: 10px; background: rgba(0,0,0,0.5); border: 1px solid #00d4ff; border-radius: 5px; overflow: hidden; }
        #boost-bar { width: 100%; height: 100%; background: linear-gradient(90deg, #00d4ff, #0055ff); transition: width 0.1s; }
        
        #oxygen-container { 
            position: absolute; bottom: 50px; left: 30px; 
            width: 40px; height: 250px; 
            display: none; z-index: 100; 
            font-family: 'Orbitron', sans-serif; 
            display: flex;
            flex-direction: column; 
            align-items: center;
            justify-content: flex-end;
        }
        #oxy-bg { 
            width: 12px; height: 100%; 
            background: rgba(0,0,0,0.5); 
            border-radius: 6px; overflow: hidden; 
            border: 1px solid rgba(255,255,255,0.1); 
            position: relative;
        }
        #oxy-bar { 
            width: 100%; height: 100%; 
            background: #00ff88; 
            transition: height 1s linear; 
            position: absolute; bottom: 0;
        }
        #oxy-label { color: #00d4ff; font-size: 10px; margin-bottom: 5px; }
        #oxy-percent { color: #00ff88; font-size: 12px; margin-top: 8px; text-shadow: 0 0 10px rgba(0,255,136,0.5); }
        
        #boarding-alert { 
            position: absolute; top: 30%; left: 50%; transform: translate(-50%, -50%); 
            color: #ff9d00; font-family: 'Orbitron', sans-serif; font-size: 32px; 
            text-align: center; text-shadow: 0 0 20px rgba(255, 157, 0, 0.8); 
            background: rgba(0, 0, 0, 0.6); padding: 20px 40px; border-radius: 10px;
            border: 2px solid #ff9d00; display: none; z-index: 500;
            animation: pulseAlert 1s infinite alternate;
        }
        @keyframes pulseAlert { from { opacity: 0.7; } to { opacity: 1; transform: translate(-50%, -50%) scale(1.05); } }
        
        #todo-list { 
            position: absolute; top: 100px; right: 20px; 
            background: rgba(0, 5, 15, 0.6); backdrop-filter: blur(5px);
            padding: 15px; border-radius: 8px; border: 1px solid rgba(0, 212, 255, 0.3);
            color: #fff; font-size: 14px; text-align: left;
            display: none;
        }
        .todo-item { margin: 5px 0; color: #888; transition: all 0.3s; }
        .todo-item.done { color: #00ff88; text-shadow: 0 0 10px #00ff88; text-decoration: line-through; }

        .color-opt { width: 30px; height: 30px; border-radius: 50%; border: 2px solid rgba(255,255,255,0.3); cursor: pointer; transition: 0.2s; }
        .color-opt:hover { transform: scale(1.2); border-color: #fff; }
        .color-opt.active { border-color: #00d4ff; transform: scale(1.1); box-shadow: 0 0 15px #00d4ff; }
        
        #end-overlay { 
            position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
            background: rgba(0,0,0,0.8); backdrop-filter: blur(10px);
            display: none; justify-content: center; align-items: center; z-index: 2000;
        }
        #high-scores { 
            margin-top: 25px; text-align: left; background: rgba(255,255,255,0.05); 
            padding: 15px; border-radius: 10px; width: 100%; box-sizing: border-box;
            max-height: 200px; overflow-y: auto;
        }
        #high-scores::-webkit-scrollbar { width: 6px; }
        #high-scores::-webkit-scrollbar-track { background: rgba(0,0,0,0.2); }
        #high-scores::-webkit-scrollbar-thumb { background: #00d4ff; border-radius: 3px; }
        
        .score-row { display: flex; justify-content: space-between; margin: 8px 0; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 5px; font-size: 14px; }
        .score-name { color: #fff; font-weight: bold; }
        .score-time { color: #f1c40f; }
        
        #final-time { font-size: 32px; font-weight: bold; color: #f1c40f; text-shadow: 0 0 15px rgba(241, 196, 15, 0.5); }
        
        #name-input { 
            background: rgba(0,212,255,0.1); border: 1px solid #00d4ff; 
            color: #fff; padding: 10px; border-radius: 5px; 
            font-family: 'Orbitron'; width: 200px; margin-right: 10px;
            outline: none; text-transform: uppercase;
        }
    `;
    document.head.appendChild(style);
};