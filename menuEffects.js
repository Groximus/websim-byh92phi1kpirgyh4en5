import { gameContainer, backgrounds, blipImages, glitchOverlay } from './constants.js';

let effectsActive = true;
let gameActive = true;

export function setEffectsActive(val) { effectsActive = val; }
export function setGameActive(val) { gameActive = val; }
export function getGameActive() { return gameActive; }

export function twitchBackground() {
    if (!gameActive) return;
    if (Math.random() > 0.95) {
        const randomBg = backgrounds[Math.floor(Math.random() * backgrounds.length)];
        gameContainer.style.backgroundImage = `url('${randomBg}')`;
        
        setTimeout(() => {
            if (!gameActive) return;
            gameContainer.style.backgroundImage = `url('/NormalFreddy.png')`;
        }, 50 + Math.random() * 150);
    }
}

export function createGlitchBar() {
    if (!effectsActive) return;
    if (Math.random() > 0.8) {
        const bar = document.createElement('div');
        bar.className = 'glitch-bar';
        bar.style.top = Math.random() * 100 + '%';
        bar.style.height = Math.random() * 5 + 'px';
        bar.style.opacity = Math.random();
        glitchOverlay.appendChild(bar);
        
        setTimeout(() => bar.remove(), 50);
    }

    if (Math.random() > 0.7) {
        const blip = document.createElement('div');
        blip.className = 'blip-overlay';
        const randomBlip = blipImages[Math.floor(Math.random() * blipImages.length)];
        blip.style.backgroundImage = `url('${randomBlip}')`;
        if (Math.random() > 0.5) blip.style.transform = 'scaleY(-1)';
        glitchOverlay.appendChild(blip);
        setTimeout(() => blip.remove(), 100);
    }
}

