export const ambienceHum = new Audio('/ColdPresc B.wav');
ambienceHum.loop = true;

export const ambienceFan = new Audio('/Buzz_Fan_Florescent2.wav');
ambienceFan.loop = true;

export const ballastHum = new Audio('/BallastHumMedium2.wav');
ballastHum.loop = true;

export const noseHonk = new Audio('/PartyFavorraspyPart_AC01__3.wav');

export const circusSfx = new Audio('/circus.wav');

export const phoneGuy = new Audio('/voiceover1c.wav');

export const menuTheme = new Audio('/FNAF 1_ Main Menu Theme.mp3');
menuTheme.loop = true;

export const blipSfx = new Audio('/blip3.wav');
blipSfx.load();

export const doorSfx = new Audio('/SFXBible_12478.wav');

export function fadeOutMenuTheme() {
    const fadeAudio = setInterval(() => {
        if (menuTheme.volume > 0.05) {
            menuTheme.volume -= 0.05;
        } else {
            menuTheme.pause();
            clearInterval(fadeAudio);
        }
    }, 100);
}

