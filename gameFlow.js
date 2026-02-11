import * as THREE from 'https://esm.sh/three@0.170.0';
import { uiLayer, staticOverlay, glitchOverlay, vhsLine, newspaperLayer, gameContainer, nightScreen, loadingLayer, officeLayer, transitionBlips, computerFrames } from './constants.js';
import { fadeOutMenuTheme, blipSfx, ambienceHum, ambienceFan, circusSfx, phoneGuy } from './audioManager.js';
import { setGameActive, setEffectsActive } from './menuEffects.js';
import { initOffice3D } from './office3D.js';

let cctvRenderer, cctvScene, cctvCamera, cctvMesh;
let cctvActive = false;

function initCCTV3D() {
    const container = document.getElementById('camera-layer');
    if (!container || cctvRenderer) return;

    cctvScene = new THREE.Scene();
    cctvCamera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    cctvCamera.position.z = 0;

    cctvRenderer = new THREE.WebGLRenderer({ antialias: true });
    cctvRenderer.setSize(window.innerWidth, window.innerHeight);
    cctvRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(cctvRenderer.domElement);

    const radius = 100;
    const arc = THREE.MathUtils.degToRad(120);
    const height = 120;
    const geometry = new THREE.CylinderGeometry(radius, radius, height, 64, 1, true, Math.PI - arc / 2, arc);
    geometry.scale(-1, 1, 1);

    const loader = new THREE.TextureLoader();
    const texture = loader.load('/Scene.png');
    texture.colorSpace = THREE.SRGBColorSpace;

    const material = new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide });
    cctvMesh = new THREE.Mesh(geometry, material);
    cctvScene.add(cctvMesh);

    window.addEventListener('resize', () => {
        cctvRenderer.setSize(window.innerWidth, window.innerHeight);
        cctvCamera.aspect = window.innerWidth / window.innerHeight;
        cctvCamera.updateProjectionMatrix();
    });

    const animateCCTV = (time) => {
        requestAnimationFrame(animateCCTV);
        if (cctvActive && cctvMesh) {
            // Slow oscillation for camera sliding effect
            cctvMesh.rotation.y = Math.sin(time * 0.0003) * 0.25;
        }
        cctvRenderer.render(cctvScene, cctvCamera);
    };
    animateCCTV(0);
}

export function startTransition() {
    setGameActive(false);
    gameContainer.style.backgroundImage = `url('/NormalFreddy.png')`;
    [uiLayer, staticOverlay, glitchOverlay, vhsLine].forEach(el => el.classList.add('fade-out'));
    fadeOutMenuTheme();

    setTimeout(() => {
        newspaperLayer.style.opacity = '1';
        setTimeout(() => {
            newspaperLayer.style.opacity = '0';
            gameContainer.style.backgroundImage = 'none';
            gameContainer.style.backgroundColor = '#000';
            setTimeout(triggerFinalBlips, 2500);
        }, 5000);
    }, 100);
}

function triggerFinalBlips(callback, customCount = 4) {
    setEffectsActive(false);
    glitchOverlay.classList.remove('hidden', 'fade-out');
    glitchOverlay.style.cssText = 'transition:none; display:block; opacity:1; z-index:9999;';
    glitchOverlay.innerHTML = '';
    blipSfx.currentTime = 0; blipSfx.play();

    let count = 0;
    const interval = setInterval(() => {
        if (count >= customCount) {
            clearInterval(interval);
            glitchOverlay.style.cssText = '';
            glitchOverlay.classList.add('hidden');
            if (callback) callback();
            else startNightSequence();
        } else {
            glitchOverlay.innerHTML = '';
            const blip = document.createElement('div');
            blip.className = 'blip-overlay intense';
            blip.style.backgroundImage = `url('${transitionBlips[Math.floor(Math.random() * transitionBlips.length)]}')`;
            glitchOverlay.appendChild(blip);
            count++;
        }
    }, 50);
}

function startNightSequence() {
    nightScreen.classList.remove('hidden');
    setTimeout(() => {
        nightScreen.classList.add('fade-out');
        setTimeout(() => {
            loadingLayer?.classList.remove('hidden');
            initOffice3D();
            // Faster start to gameplay for better responsiveness
            setTimeout(startGameplay, 3500); 
        }, 1500);
    }, 2000);
}

function startGameplay() {
    loadingLayer?.classList.add('hidden');
    nightScreen.classList.add('hidden');
    officeLayer.classList.remove('hidden');
    
    const monitorToggle = document.getElementById('monitor-toggle');
    monitorToggle?.classList.remove('hidden');

    ambienceHum.play();
    ambienceFan.play();

    // Setup Monitor Animation
    const monitorOverlay = document.getElementById('monitor-animation-overlay');
    const cameraLayer = document.getElementById('camera-layer');
    const staticOverlayEl = document.getElementById('static-overlay');
    let cameraOpen = false;

    if (monitorToggle && monitorOverlay) {
        initCCTV3D();
        const animImg = document.createElement('img');
        animImg.style.cssText = 'width:100%; height:100%; object-fit:fill; image-rendering:pixelated; display:block;';
        monitorOverlay.appendChild(animImg);

        const handleMonitorClick = (e) => {
            if (e) {
                e.preventDefault();
                e.stopPropagation();
            }
            
            if (monitorOverlay.dataset.animating === 'true') return;
            monitorOverlay.dataset.animating = 'true';

            // Hide toggle immediately when clicked
            monitorToggle.classList.add('hidden');
            monitorOverlay.classList.remove('hidden');

            blipSfx.currentTime = 0;
            blipSfx.volume = 1.0;
            blipSfx.play().catch(() => {});

            // EXIT logic: Hide CCTV instantly if it was open
            if (cameraOpen) {
                cameraLayer.classList.add('hidden');
                staticOverlayEl.classList.add('hidden');
                cctvActive = false;
                // Note: cameraOpen state is set at the end of the reverse animation
            }

            const frames = cameraOpen ? [...computerFrames].reverse() : computerFrames;
            let currentFrame = 0;

            const playFrames = () => {
                if (currentFrame < frames.length) {
                    animImg.src = frames[currentFrame];
                    currentFrame++;
                    setTimeout(playFrames, 25);
                } else {
                    monitorOverlay.classList.add('hidden');
                    monitorOverlay.dataset.animating = 'false';
                    monitorToggle.classList.remove('hidden');

                    if (!cameraOpen) {
                        // ENTER logic: Show panorama instantly after animation
                        cameraLayer.classList.remove('hidden');
                        staticOverlayEl.classList.remove('hidden', 'fade-out');
                        staticOverlayEl.style.display = 'block';
                        staticOverlayEl.style.opacity = '0.45';
                        cameraOpen = true;
                        cctvActive = true;

                        // Play blips right when it opens
                        triggerFinalBlips(() => {
                            // Already visible
                        }, 2);
                    } else {
                        // Finished closing animation
                        cameraOpen = false;
                    }
                }
            };

            playFrames();
        };

        monitorToggle.addEventListener('mousedown', handleMonitorClick);
        monitorToggle.addEventListener('touchstart', handleMonitorClick, { passive: false });
    }
    
    // Play Phone Guy at the start
    phoneGuy.play().catch(e => console.error("Phone guy failed:", e));

    // Random chance to play circus music box
    setInterval(() => {
        // Higher chance (15%), quieter volume (0.15) as requested
        if (Math.random() < 0.15) {
            if (circusSfx.paused) {
                circusSfx.volume = 0.15;
                circusSfx.play().catch(() => {});
            }
        }
    }, 15000);
}

