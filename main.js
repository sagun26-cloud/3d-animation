// ==========================================
// 1. SCENE & RENDERER SETUP
// ==========================================
const canvas = document.querySelector('canvas.webgl');
const scene = new THREE.Scene();

// Cinematic Fog (Dhund) jo door ki cheezon ko chupaye
scene.fog = new THREE.FogExp2('#0a0a12', 0.05);

const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
};

const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true // Edges ko smooth karne ke liye
});
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// ==========================================
// 2. CAMERA & CONTROLS
// ==========================================
const camera = new THREE.PerspectiveCamera(60, sizes.width / sizes.height, 0.1, 100);
camera.position.set(0, 4, 8);
scene.add(camera);

// OrbitControls bina 'THREE.' ke kyunki humne ise direct script se lagaya hai
const controls = new THREE.OrbitControls(camera, canvas);
controls.enableDamping = true; // Camera movement ko smooth (inertia) dene ke liye
controls.dampingFactor = 0.05;
controls.maxPolarAngle = Math.PI / 2 - 0.05; // Camera ko zameen ke andar jaane se rokne ke liye

// ==========================================
// 3. LIGHTING
// ==========================================
// Cold ambient background light
const ambientLight = new THREE.AmbientLight('#1a1a2e', 0.5);
scene.add(ambientLight);

// The Core "Life" Light (Bioluminescent Pulse)
const bloomLight = new THREE.PointLight('#ff3366', 3, 15);
bloomLight.position.set(0, 2, 0);
bloomLight.castShadow = true;
bloomLight.shadow.mapSize.width = 1024;
bloomLight.shadow.mapSize.height = 1024;
scene.add(bloomLight);

// ==========================================
// 4. ENVIRONMENT & OBJECTS
// ==========================================
// Industrial Metallic Floor
const floorGeo = new THREE.PlaneGeometry(20, 20);
const floorMat = new THREE.MeshStandardMaterial({
    color: '#111116',
    roughness: 0.4,
    metalness: 0.8
});
const floor = new THREE.Mesh(floorGeo, floorMat);
floor.rotation.x = -Math.PI * 0.5;
floor.receiveShadow = true;
scene.add(floor);

// The Bloom Core (Bioluminescent Plant central object)
const coreGeo = new THREE.IcosahedronGeometry(0.6, 2);
const coreMat = new THREE.MeshStandardMaterial({
    color: '#ff3366',
    emissive: '#ff3366',
    emissiveIntensity: 1.5,
    wireframe: true // Isse futuristic mesh look aayega
});
const bloomCore = new THREE.Mesh(coreGeo, coreMat);
bloomCore.position.y = 2;
bloomCore.castShadow = true;
scene.add(bloomCore);

// ==========================================
// 5. FLOATING PARTICLES (Pollen Effect)
// ==========================================
const particleCount = 200;
const particleGeo = new THREE.BufferGeometry();
const positions = new Float32Array(particleCount * 3);

for(let i = 0; i < particleCount * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 10;       // X
    positions[i+1] = Math.random() * 5;              // Y (Zameen se upar)
    positions[i+2] = (Math.random() - 0.5) * 10;     // Z
}

particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

const particleMat = new THREE.PointsMaterial({
    size: 0.05,
    color: '#00ffcc',
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending // Glow effect ke liye
});

const pollenParticles = new THREE.Points(particleGeo, particleMat);
scene.add(pollenParticles);

// ==========================================
// 6. ANIMATION LOOP (The Heartbeat & Movement)
// ==========================================
const clock = new THREE.Clock();

const tick = () => {
    const elapsedTime = clock.getElapsedTime();

    // 1. Breathe Light & Scale (Heartbeat effect)
    const pulse = Math.sin(elapsedTime * 2);
    bloomLight.intensity = 2 + pulse * 1.5;
    bloomCore.scale.setScalar(1 + pulse * 0.05);

    // 2. Slow Core Rotation
    bloomCore.rotation.y = elapsedTime * 0.2;
    bloomCore.rotation.x = elapsedTime * 0.1;

    // 3. Move particles upward organically
    const positionsArray = pollenParticles.geometry.attributes.position.array;
    for(let i = 1; i < positionsArray.length; i += 3) {
        positionsArray[i] += 0.005; // Y axis par upar badhana
        if(positionsArray[i] > 5) {
            positionsArray[i] = 0; // Agar zyada upar chala jaye toh wapas floor par layein
        }
    }
    pollenParticles.geometry.attributes.position.needsUpdate = true;

    // 4. Cinematic Auto-Camera Pan (Agar user control nahi kar raha)
    if (!controls.state === -1 || true) { 
        // controls.update() ke sath smooth chalne ke liye handle kiya hai
        camera.position.x = Math.sin(elapsedTime * 0.15) * 8;
        camera.position.z = Math.cos(elapsedTime * 0.15) * 8;
    }

    // Update Controls
    controls.update();

    // Render Scene
    renderer.render(scene, camera);

    // Agli frame call karein
    window.requestAnimationFrame(tick);
};

// Window Resize Handle karne ke liye
window.addEventListener('resize', () => {
    sizes.width = window.innerWidth;
    sizes.height = window.innerHeight;

    camera.aspect = sizes.width / sizes.height;
    camera.updateProjectionMatrix();

    renderer.setSize(sizes.width, sizes.height);
});

// Animation shuru karein
tick();