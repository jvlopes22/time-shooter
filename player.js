import * as THREE from 'three';
import { rayIntersect } from './utils.js';

export class Player {
  constructor({ camera, scene, loader, listener }) {
    this.camera = camera;
    this.scene = scene;
    this.loader = loader;
    this.listener = listener;

    this.position = new THREE.Vector3(0, 1.6, 0);
    this.velocity = new THREE.Vector3();
    this.speed = 3;
    this.hp = 100;
    this.moving = false;
  }

  async init() {
    // opcional: um modelinho para ver a arma em 1ª pessoa (ou deixe vazio)
    // cria um capsule para colisões
    this.collider = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 1.0, 4, 8), new THREE.MeshBasicMaterial({ visible: false }));
    this.collider.position.copy(this.position);
    this.scene.add(this.collider);

    this.bindControls();
  }

  bindControls() {
    this.keys = {};
    window.addEventListener('keydown', e => this.keys[e.key.toLowerCase()] = true);
    window.addEventListener('keyup', e => this.keys[e.key.toLowerCase()] = false);
  }

  isMoving() {
    return this.moving;
  }

  boost() {
    // exemplo simples de boost
    this.velocity.z -= 6;
  }

  takeDamage(amount) {
    this.hp -= amount;
    document.getElementById('hp-val').innerText = Math.max(0, Math.round(this.hp));
    if (this.hp <= 0) {
      document.getElementById('msg').innerText = 'GAME OVER';
      // para a render loop, ou reinicia; deixamos para você integrar
    }
  }

  update(dt) {
    // simples controle W A S D
    const dir = new THREE.Vector3();
    if (this.keys['w']) dir.z -= 1;
    if (this.keys['s']) dir.z += 1;
    if (this.keys['a']) dir.x -= 1;
    if (this.keys['d']) dir.x += 1;

    this.moving = dir.lengthSq() > 0.0001;
    if (this.moving) dir.normalize();

    // move no plano XZ relativamente à camera
    const angle = this.camera.rotation.y;
    const forward = new THREE.Vector3(0,0,-1).applyAxisAngle(new THREE.Vector3(0,1,0), angle);
    const right = new THREE.Vector3(1,0,0).applyAxisAngle(new THREE.Vector3(0,1,0), angle);

    const move = new THREE.Vector3();
    move.addScaledVector(forward, dir.z * this.speed * dt);
    move.addScaledVector(right, dir.x * this.speed * dt);

    this.position.add(move);
    this.collider.position.copy(this.position);
    // sincroniza camera com jogador
    this.camera.position.copy(this.position).add(new THREE.Vector3(0,1.4,3).applyAxisAngle(new THREE.Vector3(0,1,0), 0));
    this.camera.lookAt(this.position.x, this.position.y + 1.4, this.position.z - 3);
  }
}
