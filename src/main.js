import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import './style.css';

// Создание сцены
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x222222);

// Создание камеры
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(5, 5, 5);
camera.lookAt(0, 0, 0);

// Создание рендерера
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('app').appendChild(renderer.domElement);

// OrbitControls для навигации камеры
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;

// Создание текстуры через Canvas
function createTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  
  // Создаем паттерн
  const gradient = ctx.createLinearGradient(0, 0, 512, 512);
  gradient.addColorStop(0, '#ff6b6b');
  gradient.addColorStop(0.5, '#4ecdc4');
  gradient.addColorStop(1, '#45b7d1');
  
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 512);
  
  // Добавляем узор
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 20;
  for (let i = 0; i < 10; i++) {
    ctx.beginPath();
    ctx.arc(256, 256, 50 + i * 30, 0, Math.PI * 2);
    ctx.stroke();
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  return texture;
}

const texture = createTexture();

// Создание объектов

// 1. Плоскость с использованием BufferGeometry
const planeGeometry = new THREE.BufferGeometry();
const planeVertices = new Float32Array([
  -5, 0, -5,  // вершина 0
   5, 0, -5,  // вершина 1
   5, 0,  5,  // вершина 2
  -5, 0,  5   // вершина 3
]);
const planeIndices = new Uint16Array([
  0, 1, 2,  // первый треугольник
  0, 2, 3   // второй треугольник
]);
planeGeometry.setAttribute('position', new THREE.BufferAttribute(planeVertices, 3));
planeGeometry.setIndex(new THREE.BufferAttribute(planeIndices, 1));
planeGeometry.computeVertexNormals();
const planeMaterial = new THREE.MeshStandardMaterial({ 
  color: 0x888888,
  roughness: 0.8,
  metalness: 0.2
});
const plane = new THREE.Mesh(planeGeometry, planeMaterial);
plane.rotation.x = -Math.PI / 2;
plane.position.y = -2;
plane.receiveShadow = true;
scene.add(plane);

// 2. Треугольная пирамида (тетраэдр) с использованием BufferGeometry
const pyramidGeometry = new THREE.BufferGeometry();
const pyramidVertices = new Float32Array([
  // Основание
  0, 0, 0,      // вершина 0
  2, 0, 0,      // вершина 1
  1, 0, 1.732,  // вершина 2
  // Верхняя вершина
  1, 2, 0.577   // вершина 3
]);
const pyramidIndices = new Uint16Array([
  0, 1, 2,  // основание
  0, 1, 3,  // грань 1
  1, 2, 3,  // грань 2
  2, 0, 3   // грань 3
]);
pyramidGeometry.setAttribute('position', new THREE.BufferAttribute(pyramidVertices, 3));
pyramidGeometry.setIndex(new THREE.BufferAttribute(pyramidIndices, 1));
pyramidGeometry.computeVertexNormals();
const pyramidMaterial = new THREE.MeshStandardMaterial({ 
  color: 0x00ff00,
  roughness: 0.7,
  metalness: 0.3
});
const pyramid = new THREE.Mesh(pyramidGeometry, pyramidMaterial);
pyramid.position.set(-3, 0, 0);
pyramid.castShadow = true;
pyramid.receiveShadow = true;
scene.add(pyramid);

// 3. Куб с текстурой
const cubeGeometry = new THREE.BoxGeometry(1.5, 1.5, 1.5);
const cubeMaterial = new THREE.MeshStandardMaterial({ 
  map: texture,
  roughness: 0.6,
  metalness: 0.4
});
const cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
cube.position.set(3, 0, 0);
cube.castShadow = true;
cube.receiveShadow = true;
scene.add(cube);

// 4. Сфера
const sphereGeometry = new THREE.SphereGeometry(1, 32, 32);
const sphereMaterial = new THREE.MeshStandardMaterial({ 
  color: 0xff6b6b,
  roughness: 0.5,
  metalness: 0.5
});
const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
sphere.position.set(0, 1, 3);
sphere.castShadow = true;
sphere.receiveShadow = true;
scene.add(sphere);

// Создание источников света

// 1. DirectionalLight (направленный свет)
const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(5, 10, 5);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.width = 2048;
directionalLight.shadow.mapSize.height = 2048;
directionalLight.shadow.camera.near = 0.5;
directionalLight.shadow.camera.far = 50;
directionalLight.shadow.camera.left = -10;
directionalLight.shadow.camera.right = 10;
directionalLight.shadow.camera.top = 10;
directionalLight.shadow.camera.bottom = -10;
scene.add(directionalLight);

// 2. PointLight (точечный свет)
const pointLight = new THREE.PointLight(0xffaa00, 0.8, 100);
pointLight.position.set(-5, 3, -5);
pointLight.castShadow = true;
pointLight.shadow.mapSize.width = 1024;
pointLight.shadow.mapSize.height = 1024;
scene.add(pointLight);

// 3. SpotLight (прожектор)
const spotLight = new THREE.SpotLight(0x00aaff, 0.6, 20, Math.PI / 6, 0.5, 2);
spotLight.position.set(0, 8, -5);
spotLight.target.position.set(0, 0, 0);
spotLight.castShadow = true;
spotLight.shadow.mapSize.width = 1024;
spotLight.shadow.mapSize.height = 1024;
scene.add(spotLight);
scene.add(spotLight.target);

// Визуализация позиций источников света (опционально)
const lightHelper1 = new THREE.DirectionalLightHelper(directionalLight, 1);
scene.add(lightHelper1);
const lightHelper2 = new THREE.PointLightHelper(pointLight, 0.5);
scene.add(lightHelper2);
const lightHelper3 = new THREE.SpotLightHelper(spotLight);
scene.add(lightHelper3);

// Управление через HTML элементы

// Интенсивность освещения
const lightIntensitySlider = document.getElementById('lightIntensity');
const lightIntensityValue = document.getElementById('lightIntensityValue');
lightIntensitySlider.addEventListener('input', (e) => {
  const value = parseFloat(e.target.value);
  lightIntensityValue.textContent = value.toFixed(1);
  directionalLight.intensity = value;
  pointLight.intensity = value * 0.8;
  spotLight.intensity = value * 0.6;
});

// Цвет света
const lightColorPicker = document.getElementById('lightColor');
lightColorPicker.addEventListener('input', (e) => {
  const color = new THREE.Color(e.target.value);
  directionalLight.color = color;
  pointLight.color = color;
  spotLight.color = color;
});

// Цвет объекта (применяется к пирамиде)
const objectColorPicker = document.getElementById('objectColor');
objectColorPicker.addEventListener('input', (e) => {
  const color = new THREE.Color(e.target.value);
  pyramidMaterial.color = color;
});

// Обработка изменения размера окна
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Анимация
function animate() {
  requestAnimationFrame(animate);
  
  // Вращение объектов
  cube.rotation.x += 0.01;
  cube.rotation.y += 0.01;
  sphere.rotation.x += 0.005;
  sphere.rotation.y += 0.01;
  
  controls.update();
  renderer.render(scene, camera);
}

animate();
