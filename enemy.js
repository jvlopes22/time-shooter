import * as THREE from 'three';
import { Raycaster } from 'three';

export class Enemy {
  constructor(gltf, spawnPos, player) {
    this.mesh = gltf.scene.clone();
    this.mesh.position.copy(spawnPos);
    this.player = player;
    this.alive = true;
    this.speed = 1.2;
    this.hp = 20;
  }

  update(dt) {
    if (!this.alive) return;
    // IA simples: aproximar do jogador
    const dir = new THREE.Vector3().subVectors(this.player.position, this.mesh.position);
    const distance = dir.length();
    if (distance > 0.6) {
      dir.normalize();
      this.mesh.position.addScaledVector(dir, this.speed * dt);
    } else {
      // dá dano no jogador ao colidir — mantém mecânica
      this.player.takeDamage(10 * dt);
    }
    // rotação para facear
    this.mesh.lookAt(this.player.position);
  }

  takeDamage(amount) {
    this.hp -= amount;
    if (this.hp <= 0) {
      this.die();
    }
  }

  die() {
    this.alive = false;
    // animação simples: sumir
    this.mesh.visible = false;
  }
}

export class EnemyManager {
  constructor({ scene, loader, player }) {
    this.scene = scene;
    this.loader = loader;
    this.player = player;
    this.pool = [];
    this.active = [];
    this.enemyGltf = null;
  }

  async init() {
    // carregue um modelo base (low-poly) que será instanciado para cada inimigo
    // PONHA SEUS MODELOS NOVOS EM models/enemies/
    this.enemyGltf = (await this.loader.loadGLTF('./models/enemies/grunt.glb')).scene;
    // opcional: boss
    this.bossGltf = (await this.loader.loadGLTF('./models/enemies/boss.glb')).scene;

    // spawn inicial
    this.spawnAt(new THREE.Vector3(4,0, -3));
    this.spawnAt(new THREE.Vector3(-4,0, -6));
  }

  spawnAt(pos, type = 'grunt') {
    const gltf = type === 'boss' ? { scene: this.bossGltf } : { scene: this.enemyGltf };
    const enemy = new Enemy(gltf, pos.clone(), this.player);
    this.active.push(enemy);
    this.scene.add(enemy.mesh);
  }

  update(dt) {
    for (let e of this.active) e.update(dt);
    // limpeza
    this.active = this.active.filter(e => e.alive);
  }
}
