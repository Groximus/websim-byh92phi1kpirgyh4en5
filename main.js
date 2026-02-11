import { blipImages, menuItems } from './constants.js';
import { menuTheme } from './audioManager.js';
import { twitchBackground, createGlitchBar, getGameActive } from './menuEffects.js';
import { startTransition } from './gameFlow.js';

/**
 * FNAF 1 Main Menu Logic
 * Refactored for Modularity. Entry Point: main.js
 */

// preloading logic kept in main.js
import { transitionBlips, computerFrames, doorImages } from './constants.js';

const allAssetsToPreload = [
    ...blipImages,
    ...transitionBlips,
    ...computerFrames,
    ...doorImages,
    '/Scene.png',
    '/ezgif.com-animated-gif-maker.gif',
    '/CCCV.png'
];

allAssetsToPreload.forEach(src => { 
    const img = new Image(); 
    img.src = src; 
});

const preloadContainer = document.createElement('div');
preloadContainer.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden;z-index:-1;pointer-events:none;';
document.body.appendChild(preloadContainer);
allAssetsToPreload.forEach(src => { 
    const img = document.createElement('img'); 
    img.src = src; 
    preloadContainer.appendChild(img); 
});

// tombstones for refactored code
// removed twitchBackground() {} -> moved to menuEffects.js
// removed createGlitchBar() {} -> moved to menuEffects.js
// removed startTransition() {} -> moved to gameFlow.js
// removed triggerFinalBlips() {} -> moved to gameFlow.js
// removed startNightSequence() {} -> moved to gameFlow.js
// removed startGameplay() {} -> moved to gameFlow.js
// removed initOffice3D() {} -> moved to office3D.js

menuItems.forEach(item => {
    const setActive = () => {
        if (!getGameActive()) return;
        menuItems.forEach(i => i.classList.remove('active'));
        item.classList.add('active');
    };
    item.addEventListener('mouseenter', setActive);
    item.addEventListener('touchstart', setActive);
    item.addEventListener('click', () => {
        if (getGameActive() && item.getAttribute('data-text') === 'New Game') startTransition();
    });
});

const initAudio = () => menuTheme.play().catch(() => {});
window.addEventListener('mousedown', initAudio, { once: true });
window.addEventListener('touchstart', initAudio, { once: true });

setInterval(createGlitchBar, 70);
setInterval(twitchBackground, 200);

