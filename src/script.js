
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
function resizeModel(model, hauteurVoulue) {

    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());

    model.scale.setScalar(hauteurVoulue / size.y);

    box.setFromObject(model);

    const center = box.getCenter(new THREE.Vector3());

    model.position.sub(center);
}


const TYPES = {
    duck: {
        path: '/models/ducky.glb',
        points: 10,
        count: 5,
        speed: 1,
        zigzag: false,
        hauteur: 0.7
    },

    batman: {
        path: '/models/ducky.glb',
        points: 50,
        count: 2,
        speed: 1.5,
        zigzag: false,
        hauteur: 0.8
    },

    unicorn: {
        path: '/models/ducky.glb',
        points: 100,
        count: 1,
        speed: 2.5,
        zigzag: true,
        hauteur: 0.8
    }
};

const loader = new GLTFLoader();

const templates = {};

async function loadTemplates() {

    const entries = Object.entries(TYPES);

    const results = await Promise.all(
        entries.map(async ([type, data]) => {

            const gltf = await loader.loadAsync(data.path);

            const model = gltf.scene;

            resizeModel(model, data.hauteur);

            return [type, model];
        })
    );

    results.forEach(([type, model]) => {
        templates[type] = model;
    });

}

// Load models

function loadModel(path, position, hauteur) {

    loader.load(path, (gltf) => {

        const model = gltf.scene;

        resizeModel(model, hauteur);

        model.position.set(
            position.x,
            position.y,
            position.z
        );

        scene.add(model);

    },
        undefined,
        (error) => {
            console.error('Erreur de chargement :', path, error);
        });

}

function createTarget(type) {

    const group = new THREE.Group();

    const model = templates[type].clone();

    // Orientation du modèle
    // À ajuster selon le sens dans lequel regarde ton canard
    // model.rotation.y = Math.PI;

    group.add(model);

    group.userData = {
        ...TYPES[type]
    };

    return group;
}


async function startGame() {

    await loadTemplates();

    console.log('Modèles chargés :', templates);

    const duck = createTarget('duck');
    duck.position.set(-1, 0, 0);
    scene.add(duck);

    const batman = createTarget('batman');
    batman.position.set(0, 0, 0);
    scene.add(batman);

    const unicorn = createTarget('unicorn');
    unicorn.position.set(1, 0, 0);
    scene.add(unicorn);

    const animation = (delta) => {

    };

    run(animation);
}

startGame().catch(console.error);

/* Animation
const animation = (delta) => {

};

 run(animation);*/