import * as THREE from 'three'
import { init, run } from './lib/three-init';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const { scene, camera, renderer } = init();

// Background
const textureLoader = new THREE.TextureLoader();

textureLoader.load('/bg.jpg', (texture) => {

    texture.colorSpace = THREE.SRGBColorSpace;

    scene.background = texture;

});

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 2);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 3);
directionalLight.position.set(5, 10, 5);
scene.add(directionalLight);

// Resize model
function resizeModel(model, hauteurVoulue, rotationY = 0) {

    model.rotation.y = rotationY;

    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());

    model.scale.setScalar(hauteurVoulue / size.y);

    box.setFromObject(model);

    const center = box.getCenter(new THREE.Vector3());

    model.position.sub(center);
}

// Types de canard
const TYPES = {
    duck: {
        path: '/models/ducky.glb',
        points: 10,
        count: 5,
        speed: 1,
        zigzag: false,
        hauteur: 0.7,
        rotationY: Math.PI / 2
    },

    batman: {
        path: '/models/ducky.glb',
        points: 50,
        count: 2,
        speed: 1.5,
        zigzag: false,
        hauteur: 0.8,
        rotationY: Math.PI / 2
    },

    unicorn: {
        path: '/models/ducky.glb',
        points: 100,
        count: 1,
        speed: 2.5,
        zigzag: true,
        hauteur: 0.8,
        rotationY: Math.PI / 2
    }
};

// Cibles présentes dans la scène + temps écoulé (utilisés par la boucle d'animation)
const targets = [];
let elapsedTime = 0;

const loader = new GLTFLoader();

const templates = {};

async function loadTemplates() {

    const entries = Object.entries(TYPES);

    const results = await Promise.all(
        entries.map(async ([type, data]) => {

            const gltf = await loader.loadAsync(data.path);

            const model = gltf.scene;

            resizeModel(model, data.hauteur, data.rotationY);

            return [type, model];
        })
    );

    results.forEach(([type, model]) => {
        templates[type] = model;
    });

}

function createTarget(type) {

    const group = new THREE.Group();

    const model = templates[type].clone();

    group.add(model);

    group.userData = {
        ...TYPES[type]
    };

    return group;
}


async function startGame() {

    await loadTemplates();

    const positions = [-1.5, -0.75, 0, 0.75, 1.5];

    positions.forEach((y) => {

        const duck = createTarget('duck');

        duck.position.set(-4, y, 0);
        duck.userData.initialY = y;

        scene.add(duck);
        targets.push(duck);

    });

    const batmanPositions = [-0.5, 0.8];

    batmanPositions.forEach((y) => {

        const batman = createTarget('batman');

        batman.position.set(-4, y, 0);
        batman.userData.initialY = y;

        scene.add(batman);
        targets.push(batman);

    });

    const unicorn = createTarget('unicorn');

    unicorn.position.set(-4, 0, 0);
    unicorn.userData.initialY = 0;

    scene.add(unicorn);
    targets.push(unicorn);
}

startGame().catch(console.error);

// Animation
const animation = (delta) => {

    elapsedTime += delta;

    targets.forEach((target) => {

        // Déplacement horizontal
        target.position.x += target.userData.speed * delta;

        // Déplacement en zigzag
        if (target.userData.zigzag) {

            target.position.y =
                target.userData.initialY +
                Math.sin(elapsedTime * 1.2) * 1.5;

        }

    });

};

run(animation);