console.clear();

/* SETUP */
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  5000
);
camera.position.z = 500;

const renderer = new THREE.WebGLRenderer();
renderer.setPixelRatio(window.devicePixelRatio > 1 ? 2 : 1);
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

/* CONTROLS */
const controlsWebGL = new THREE.OrbitControls(camera, renderer.domElement);

/* CREATE MASTER TIMELINE FOR SYNCHRONIZED ANIMATIONS */
const masterTl = gsap.timeline({
  repeat: -1,
  yoyo: true
});

const heartPath = document.querySelector("#heart");
const heartLength = heartPath.getTotalLength();
const heartVertices = [];

for (let i = 0; i < heartLength; i += 0.1) {
  const point = heartPath.getPointAtLength(i);
  const vector = new THREE.Vector3(point.x, -point.y, 0);
  vector.x += (Math.random() - 0.5) * 30;
  vector.y += (Math.random() - 0.5) * 30;
  vector.z += (Math.random() - 0.5) * 70;
  heartVertices.push(vector);
  
  masterTl.from(vector, {
      x: 600 / 2,
      y: -552 / 2,
      z: 0,
      ease: "power2.inOut",
      duration: "random(2, 5)"
    },
    i * 0.002
  );
}

const heartGeometry = new THREE.BufferGeometry().setFromPoints(heartVertices);
const heartMaterial = new THREE.PointsMaterial({ color: 0xee5282, blending: THREE.AdditiveBlending, size: 3 });
const heartParticles = new THREE.Points(heartGeometry, heartMaterial);
heartParticles.position.x -= 600 / 2;
heartParticles.position.y += 552 / 2;
scene.add(heartParticles);

/* PARTICLES FOR TEXT */
const textVertices = [];

// Create canvas to extract text bitmap
const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d');
canvas.width = 800;
canvas.height = 200;

// Draw text on canvas - SAME SIZE but with letter spacing
ctx.fillStyle = '#ff1493';
ctx.font = 'bold 80px Arial';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.letterSpacing = '8px';

// Draw each letter individually with spacing for better separation
const text = 'love you';
let xPos = 200;
for (let i = 0; i < text.length; i++) {
  ctx.fillText(text[i], xPos, 100);
  xPos += 50;
}

// Get image data and extract particles from pixels
const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
const data = imageData.data;

// Sample EVERY pixel for maximum visibility
const sampleRate = 1;
for (let i = 0; i < data.length; i += sampleRate * 4) {
  const alpha = data[i + 3];
  if (alpha > 20) { // Very low threshold to capture all text pixels including edges
    const pixelIndex = i / 4;
    const pixelX = pixelIndex % canvas.width;
    const pixelY = Math.floor(pixelIndex / canvas.width);
    
    const x = pixelX - canvas.width / 2;
    const y = pixelY - canvas.height / 2;
    
    const vector = new THREE.Vector3(x, -y, 0);
    vector.x += (Math.random() - 0.5) * 10;
    vector.y += (Math.random() - 0.5) * 15;
    vector.z += (Math.random() - 0.5) * 70;
    textVertices.push(vector);
    
    masterTl.from(vector, {
      x: 400 - canvas.width / 2,
      y: -(100 - canvas.height / 2),
      z: 0,
      ease: "power2.inOut",
      duration: "random(2, 5)"
    }, (pixelIndex % canvas.width) * 0.00003);
  }
}

// Add more particles with grid fallback for extra visibility
if (textVertices.length < 2000) {
  // Fallback: Create particles in text area as very dense grid points
  for (let x = 150; x < 650; x += 2) {
    for (let y = 30; y < 170; y += 2) {
      const vector = new THREE.Vector3(x - 400, -(y - 100), 0);
      vector.x += (Math.random() - 0.5) * 25;
      vector.y += (Math.random() - 0.5) * 25;
      vector.z += (Math.random() - 0.5) * 100;
      textVertices.push(vector);
      
      masterTl.from(vector, {
        x: -200,
        y: 0,
        z: 0,
        ease: "power2.inOut",
        duration: "random(2, 5)"
      }, Math.random() * 1);
    }
  }
}

const textGeometry = new THREE.BufferGeometry().setFromPoints(textVertices);
const textMaterial = new THREE.PointsMaterial({ color: 0xff1493, blending: THREE.AdditiveBlending, size: 5.5 });
const textParticles = new THREE.Points(textGeometry, textMaterial);
textParticles.position.x += 0;
textParticles.position.y += 0;
scene.add(textParticles);

gsap.fromTo(scene.rotation, {
  y: -0.2
}, {
  y: 0.2,
  repeat: -1,
  yoyo: true,
  ease: 'power2.inOut',
  duration: 3
});

/* RENDERING */
function render() {
  requestAnimationFrame(render);
  heartGeometry.setFromPoints(heartVertices);
  textGeometry.setFromPoints(textVertices);
  renderer.render(scene, camera);
}

/* EVENTS */
function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener("resize", onWindowResize, false);

requestAnimationFrame(render);