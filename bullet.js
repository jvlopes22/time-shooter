import * as THREE from 'three';

export class Bullet {
  constructor({ origin, dir, scene, player }) {
    this.origin = origin.clone();
    this.dir = dir.clone().normalize();
    this.speed = 30;
    this.travel = 0;
    this.maxDist = 60;
    this.scene = scene;
    this.done = false;
    this.player = player;

    // representación visual pequena (opcional)
    const geom = new THREE.SphereGeometry(0.03, 6, 6);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffff00 });
    this.mesh = new THREE.Mesh(geom, mat);
    this.mesh.position.copy(origin);
  }

  update(dt) {
    if (this.done) return;
    const move = this.dir.clone().multiplyScalar(this.speed * dt);
    this.mesh.position.add(move);
    this.travel += move.length();

    // checa colisão com inimigos via bounding distance (substitua por raycast se preferir)
    for (let obj of this.scene.children) {
      if (!obj.userData?.enemyRef) continue;
      const dist = obj.position.distanceTo(this.mesh.position);
      if (dist < 0.6) {
        obj.userData.enemyRef.takeDamage(10);
        this.dispose();
        break;
      }
    }

    if (this.travel > this.maxDist) this.dispose();
  }

  dispose() {
    this.done = true;
    if (this.mesh.parent) this.mesh.parent.remove(this.mesh);
  }
}
