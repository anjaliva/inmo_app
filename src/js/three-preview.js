const THREE = require('three');

let scene, camera, renderer, model;

function initThreePreview(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Clear existing content
    container.innerHTML = '';

    scene = new THREE.Scene();
    scene.background = null; // Transparent background

    camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.z = 5;

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const light = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(light);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);

    // Placeholder: Simple Humanoid Mesh using primitives
    const group = new THREE.Group();

    // Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(1, 1.5, 0.5), new THREE.MeshStandardMaterial({ color: 0xFE6FC1 }));
    group.add(torso);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.4, 32, 32), new THREE.MeshStandardMaterial({ color: 0xFE6FC1 }));
    head.position.y = 1.2;
    group.add(head);

    // Legs
    const legG = new THREE.CylinderGeometry(0.2, 0.2, 1.5);
    const legM = new THREE.MeshStandardMaterial({ color: 0xFE6FC1 });
    const LLeg = new THREE.Mesh(legG, legM);
    LLeg.position.set(-0.35, -1.5, 0);
    group.add(LLeg);

    const RLeg = new THREE.Mesh(legG, legM);
    RLeg.position.set(0.35, -1.5, 0);
    group.add(RLeg);

    model = group;
    scene.add(model);

    function animate() {
        requestAnimationFrame(animate);
        if (model) {
            model.rotation.y += 0.01;
        }
        renderer.render(scene, camera);
    }

    animate();

    window.addEventListener('resize', () => {
        if (container && renderer && camera) {
            camera.aspect = container.clientWidth / container.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(container.clientWidth, container.clientHeight);
        }
    });
}

function stopThreePreview() {
    if (renderer) {
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
        renderer = null;
    }
}

module.exports = { initThreePreview, stopThreePreview };
