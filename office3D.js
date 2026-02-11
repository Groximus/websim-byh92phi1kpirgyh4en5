import * as THREE from 'https://esm.sh/three@0.170.0';
import { officeLayer, doorImages } from './constants.js';
import { ballastHum, blipSfx, noseHonk, doorSfx } from './audioManager.js';

let scene, camera, renderer, officeMesh;
let mouseXRatio = 0;
const mouse = new THREE.Vector2();
const raycaster = new THREE.Raycaster();
const interactiveObjects = [];

export function initOffice3D() {
    if (renderer) return;

    const width = window.innerWidth;
    const height = window.innerHeight;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 1000);
    camera.position.set(0, 0, 0);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    officeLayer.appendChild(renderer.domElement);

    const radius = 100;
    const arc = THREE.MathUtils.degToRad(95); 
    const cylinderHeight = 85; 

    const geometry = new THREE.CylinderGeometry(radius, radius, cylinderHeight, 64, 1, true, Math.PI - arc/2, arc);
    geometry.scale(-1, 1, 1);

    const loader = new THREE.TextureLoader();

    const doorTextures = doorImages.map(path => {
        const t = loader.load(path);
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
    });

    const textures = {
        office: {
            normal: loader.load('/NormalOFfice.png'),
            left: loader.load('/officelightleft.png'),
            right: loader.load('/officelightright.png')
        },
        left: {
            off: loader.load('/Buttonleft.png'),
            door: loader.load('/button (12).png'),
            light: loader.load('/button (11).png'),
            both: loader.load('/button (10).png')
        },
        right: {
            off: loader.load('/ButtonRight.png'),
            door: loader.load('/button (9).png'),
            light: loader.load('/button (8).png'),
            both: loader.load('/button (13).png')
        }
    };
    
    // Set color spaces
    Object.values(textures).forEach(group => {
        Object.values(group).forEach(t => { 
            if (t) t.colorSpace = THREE.SRGBColorSpace; 
        });
    });

    const material = new THREE.MeshBasicMaterial({ map: textures.office.normal });
    officeMesh = new THREE.Mesh(geometry, material);
    scene.add(officeMesh);

    const btnRadius = 99.4; // Closer to camera (further from wall) than door
    const btnHeight = 20;
    const btnWidth = 8;
    const btnThetaLength = btnWidth / btnRadius;
    const btnThetaOffset = 0.77;

    // Left Panel
    const btnLeftMaterial = new THREE.MeshBasicMaterial({ map: textures.left.off });
    const btnLeftThetaStart = Math.PI - btnThetaOffset - (btnThetaLength / 2);
    const btnLeftGeometry = new THREE.CylinderGeometry(btnRadius, btnRadius, btnHeight, 16, 1, true, btnLeftThetaStart, btnThetaLength);
    btnLeftGeometry.scale(-1, 1, 1);
    const btnLeftMesh = new THREE.Mesh(btnLeftGeometry, btnLeftMaterial);
    btnLeftMesh.position.y = -5;
    officeMesh.add(btnLeftMesh);

    // Right Panel
    const btnRightMaterial = new THREE.MeshBasicMaterial({ map: textures.right.off });
    const btnRightThetaStart = Math.PI + btnThetaOffset - (btnThetaLength / 2);
    const btnRightGeometry = new THREE.CylinderGeometry(btnRadius, btnRadius, btnHeight, 16, 1, true, btnRightThetaStart, btnThetaLength);
    btnRightGeometry.scale(-1, 1, 1);
    const btnRightMesh = new THREE.Mesh(btnRightGeometry, btnRightMaterial);
    btnRightMesh.position.y = -5;
    officeMesh.add(btnRightMesh);

    // Door Constants
    const doorWidth = 26;
    const leftDoorWidth = 34; // Increased width for the left door
    const doorRadius = 99.8; // Behind the buttons
    const doorHeight = 110;
    const doorThetaLength = doorWidth / doorRadius;
    const leftDoorThetaLength = leftDoorWidth / doorRadius;
    const doorY = -10;

    // Left Door
    const leftDoorThetaStart = Math.PI - 0.6 - (leftDoorThetaLength / 2);
    const leftDoorGeo = new THREE.CylinderGeometry(doorRadius, doorRadius, doorHeight, 16, 1, true, leftDoorThetaStart, leftDoorThetaLength);
    leftDoorGeo.scale(-1, 1, 1);

    // Flip UVs for left door to mirror texture horizontally
    const leftUvAttribute = leftDoorGeo.attributes.uv;
    for (let i = 0; i < leftUvAttribute.count; i++) {
        leftUvAttribute.setX(i, 1 - leftUvAttribute.getX(i));
    }

    const leftDoorMaterial = new THREE.MeshBasicMaterial({ map: doorTextures[0], transparent: true, opacity: 0 });
    const leftDoorMesh = new THREE.Mesh(leftDoorGeo, leftDoorMaterial);
    leftDoorMesh.position.y = doorY;
    officeMesh.add(leftDoorMesh);

    // Right Door
    const rightDoorThetaStart = Math.PI + 0.6 - (doorThetaLength / 2);
    const rightDoorGeo = new THREE.CylinderGeometry(doorRadius, doorRadius, doorHeight, 16, 1, true, rightDoorThetaStart, doorThetaLength);
    rightDoorGeo.scale(-1, 1, 1);
    const rightDoorMaterial = new THREE.MeshBasicMaterial({ map: doorTextures[0], transparent: true, opacity: 0 });
    const rightDoorMesh = new THREE.Mesh(rightDoorGeo, rightDoorMaterial);
    rightDoorMesh.position.y = doorY;
    officeMesh.add(rightDoorMesh);

    const buttonStates = { left: { door: false, light: false }, right: { door: false, light: false } };
    let leftDoorFrame = -1;
    let rightDoorFrame = -1;
    let lastLeftUpdate = 0;
    let lastRightUpdate = 0;

    const updateUI = () => {
        if (buttonStates.left.light) officeMesh.material.map = textures.office.left;
        else if (buttonStates.right.light) officeMesh.material.map = textures.office.right;
        else officeMesh.material.map = textures.office.normal;

        btnLeftMaterial.map = buttonStates.left.door && buttonStates.left.light ? textures.left.both : buttonStates.left.door ? textures.left.door : buttonStates.left.light ? textures.left.light : textures.left.off;
        btnRightMaterial.map = buttonStates.right.door && buttonStates.right.light ? textures.right.both : buttonStates.right.door ? textures.right.door : buttonStates.right.light ? textures.right.light : textures.right.off;

        if (buttonStates.left.light || buttonStates.right.light) {
            if (ballastHum.paused) ballastHum.play().catch(() => {});
        } else ballastHum.pause();
    };

    const createHitbox = (parent, uMin, uMax, vMin, vMax, name, side = null, type = null) => {
        const params = parent.geometry.parameters;
        const subHeight = params.height * (vMax - vMin);
        const subY = params.height * ((vMin + vMax) / 2 - 0.5);
        const subThetaLength = params.thetaLength * (uMax - uMin);
        const subThetaStart = params.thetaStart + (params.thetaLength * uMin);
        const geo = new THREE.CylinderGeometry(params.radiusTop + 0.5, params.radiusTop + 0.5, subHeight, 8, 1, true, subThetaStart, subThetaLength);
        geo.scale(-1, 1, 1);
        // colorWrite: false ensures no pixels are actually drawn, preventing the "purple" lines or artifacts
        const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, opacity: 0, side: THREE.DoubleSide }));
        mesh.position.y = subY;
        mesh.userData = { name, side, type };
        parent.add(mesh);
        interactiveObjects.push(mesh);
    };

    createHitbox(officeMesh, 0.39, 0.44, 0.63, 0.69, 'nose');
    createHitbox(btnLeftMesh, -0.1, 1.1, 0.50, 1.0, 'btn', 'left', 'door');
    createHitbox(btnLeftMesh, -0.1, 1.1, 0.0, 0.50, 'btn', 'left', 'light');
    createHitbox(btnRightMesh, -0.1, 1.1, 0.50, 1.0, 'btn', 'right', 'door');
    createHitbox(btnRightMesh, -0.1, 1.1, 0.0, 0.50, 'btn', 'right', 'light');

    const handleDown = (e) => {
        if (e.cancelable) e.preventDefault();
        const clientX = e.clientX || (e.touches && e.touches[0].clientX);
        const clientY = e.clientY || (e.touches && e.touches[0].clientY);
        mouse.x = (clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(clientY / window.innerHeight) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(interactiveObjects);
        if (intersects.length > 0) {
            const data = intersects[0].object.userData;
            if (data.name === 'nose') { noseHonk.currentTime = 0; noseHonk.play().catch(() => {}); }
            else if (data.name === 'btn') {
                if (data.type === 'light') {
                    buttonStates[data.side].light = true;
                } else {
                    buttonStates[data.side][data.type] = !buttonStates[data.side][data.type];
                    doorSfx.currentTime = 0;
                    doorSfx.play().catch(() => {});
                }
                updateUI();
                blipSfx.currentTime = 0; blipSfx.volume = 0.5; blipSfx.play().catch(() => {});
            }
        }
    };
    const handleUp = () => { if (buttonStates.left.light || buttonStates.right.light) { buttonStates.left.light = buttonStates.right.light = false; updateUI(); } };

    renderer.domElement.addEventListener('mousedown', handleDown);
    renderer.domElement.addEventListener('touchstart', handleDown, { passive: false });
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('touchend', handleUp);
    document.addEventListener('mousemove', (e) => { mouseXRatio = (e.clientX / window.innerWidth) * 2 - 1; });

    let maxRotation = 0;
    const updateMax = () => {
        const vFOV = THREE.MathUtils.degToRad(42);
        const hFOV = 2 * Math.atan(Math.tan(vFOV / 2) * (window.innerWidth / window.innerHeight));
        maxRotation = Math.max(0, (arc / 2) - (hFOV / 2) - 0.02);
    };
    window.addEventListener('resize', () => { renderer.setSize(window.innerWidth, window.innerHeight); camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); updateMax(); });
    updateMax();

    const animate = (now) => {
        requestAnimationFrame(animate);

        // Frame-based Left Door Animation Logic
        if (buttonStates.left.door) {
            if (leftDoorFrame < doorTextures.length - 1) {
                if (now - lastLeftUpdate > 25) {
                    leftDoorFrame++;
                    lastLeftUpdate = now;
                }
            }
        } else {
            if (leftDoorFrame >= 0) {
                if (now - lastLeftUpdate > 25) {
                    leftDoorFrame--;
                    lastLeftUpdate = now;
                }
            }
        }

        // Frame-based Right Door Animation Logic
        if (buttonStates.right.door) {
            if (rightDoorFrame < doorTextures.length - 1) {
                if (now - lastRightUpdate > 25) {
                    rightDoorFrame++;
                    lastRightUpdate = now;
                }
            }
        } else {
            if (rightDoorFrame >= 0) {
                if (now - lastRightUpdate > 25) {
                    rightDoorFrame--;
                    lastRightUpdate = now;
                }
            }
        }

        // Apply Left Door State
        if (leftDoorFrame >= 0) {
            leftDoorMaterial.opacity = 1;
            leftDoorMaterial.map = doorTextures[leftDoorFrame];
        } else {
            leftDoorMaterial.opacity = 0;
        }

        // Apply Right Door State
        if (rightDoorFrame >= 0) {
            rightDoorMaterial.opacity = 1;
            rightDoorMaterial.map = doorTextures[rightDoorFrame];
        } else {
            rightDoorMaterial.opacity = 0;
        }

        const deadZone = 0.35, panSpeed = 0.004;
        if (Math.abs(mouseXRatio) > deadZone) officeMesh.rotation.y += panSpeed * Math.sign(mouseXRatio) * ((Math.abs(mouseXRatio) - deadZone) / (1 - deadZone));
        officeMesh.rotation.y = THREE.MathUtils.clamp(officeMesh.rotation.y, -maxRotation, maxRotation);
        renderer.render(scene, camera);
    };
    animate();
}

