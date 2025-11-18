import * as THREE from 'three';
import { Bullet } from './bullet.js';

export class Weapon {
  constructor({ player, scene, loader, listener }) {
    this.player = player;
    this.scene = scene;
    this.loader = loader;
    this.listener = listener;
    this.fireCooldown = 0.15;
    this.cooldown = 0;
    this.bullets = [];
  }

  async init() {
    // carrega modelo da arma para primeira pessoa (opcional)
    try {
      const gltf = await this.loader.loadGLTF('./models/weapons/pistol.glb');
      this.fpModel = gltf.scene;
      this.fpModel.scale.setScalar(0.6);
      this.fpModel.position.set(0.3, -0.45, -0.8);
      this.player.camera.add(this.fpModel);
    } catch (e) {
      console.warn('Arma não carregada: ', e);
    }
  }

  async fire() {
    if (this.cooldown > 0) return;
    this.cooldown = this.fireCooldown;
    // som por loader se desejar
    // cria bullet instantâneo com raycast e animação
    const origin = new THREE.Vector3().copy(this.player.camera.position);
    const dir = new THREE.Vector3(0,0,-1).applyQuaternion(this.player.camera.quaternion);
    const b = new Bullet({ origin, dir, scene: this.scene, player: this.player });
    this.bullets.push(b);
    this.scene.add(b.mesh);
  }

  update(dt) {
    if (this.cooldown > 0) this.cooldown -= dt;
    for (let b of this.bullets) b.update(dt);
    this.bullets = this.bullets.filter(b => !b.done);
  }
}
