export const glitchOverlay = document.getElementById('glitch-overlay');
export const gameContainer = document.getElementById('game-container');
export const menuItems = document.querySelectorAll('.menu-item');
export const staticOverlay = document.getElementById('static-overlay');
export const vhsLine = document.getElementById('vhs-line');
export const uiLayer = document.getElementById('ui-layer');
export const newspaperLayer = document.getElementById('newspaper-layer');
export const nightScreen = document.getElementById('night-screen');
export const loadingLayer = document.getElementById('loading-layer');
export const officeLayer = document.getElementById('office-layer');

export const backgrounds = [
    '/NormalFreddy.png',
    '/FreddyPose1.png',
    '/FreddyPose2.png',
    '/EndoFreddy.png'
];

export const blipIds = [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15, 16];
export const blipImages = blipIds.map(i => `/blip${i}.png`);
export const transitionBlips = ['/blip2.png', '/blip4.png', '/blip9.png'];
export const doorImages = [
    '/Door1.png', '/Door2.png', '/Door3.png', '/Door4.png', '/Door5.png',
    '/Door6.png', '/Door7.png', '/Door8.png', '/Door9.png', '/Door10.png',
    '/Door11.png', '/Door12.png', '/Door13.png'
];

export const computerFrames = [
    '/Computer.png', '/Computer1.png', '/Computer2.png', '/Computer3.png',
    '/Computer4.png', '/Computer5.png', '/Computer6.png', '/Computer7.png',
    '/Computer8.png', '/Computer9.png', '/Computer10.png'
];

