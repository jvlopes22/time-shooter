import * as THREE from 'three';
import { Loader } from './loader.js';
import { Player } from './player.js';
import { EnemyManager } from './enemy.js';
import { Weapon } from './weapon.js';

export class Game {
  constructor({ canvas, width, height }) {
    this.canvas = canvas;
    this.width = width;
    this.height = height;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(70, width / height, 0.1, 1000);
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
    this.renderer.setSize(width, height);
    this.clock = new THREE.Clock();

    this.loader = new Loader();
    this.listener = new THREE.AudioListener();
    this.camera.add(this.listener);

    // estado de tempo: 0 = parado, 1 = full speed
    this.timeScale = 0;
    this.targetTimeScale = 0;
    this.timeLerpSpeed = 6;

    this.lastUpdate = 0;
  }

  async init() {
    // luz ambiente
    const amb = new THREE.HemisphereLight(0xffffff, 0x666666, 0.8);
    this.scene.add(amb);
    const dir = new THREE.DirectionalLight(0xffffff, 0.6);
    dir.position.set(5, 10, 7);
    this.scene.add(dir);

    // carregar mapa e modelos (troque paths dentro models/)
    const mapGltf = await this.loader.loadGLTF("./models/map/map.gltf");
    this.scene.add(mapGltf.scene);

    this.player = new Player({ camera: this.camera, scene: this.scene, loader: this.loader, listener: this.listener });
    await this.player.init();

    this.weapon = new Weapon({ player: this.player, scene: this.scene, loader: this.loader, listener: this.listener });
    await this.weapon.init();

    this.enemyManager = new EnemyManager({ scene: this.scene, loader: this.loader, player: this.player });
    await this.enemyManager.init();

    this.camera.position.set(0, 2, 6);
    this.camera.lookAt(0, 1.6, 0);

    // input minimal (w,a,s,d + mouse)
    this.bindInputs();
  }

  bindInputs() {
    window.addEventListener('keydown', e => {
      if (['w','a','s','d','W','A','S','D'].includes(e.key)) {
        this.targetTimeScale = 1; // jogador movendo -> tempo anda
      }
      if (e.key === ' ') {
        // exemplo: dash/boost
        this.player.boost();
      }
    });

    window.addEventListener('keyup', e => {
      if (['w','a','s','d','W','A','S','D'].includes(e.key)) {
        this.targetTimeScale = 0; // tranquilo -> tempo reduz
      }
    });

    window.addEventListener('mousedown', async e => {
      // disparo
      this.targetTimeScale = 1; // atirar faz tempo avançar
      await this.weapon.fire();
    });

    window.addEventListener('mouseup', e => {
      this.targetTimeScale = 0;
    });
  }

  start() {
    this.lastUpdate = performance.now();
    this.renderer.setAnimationLoop(() => this.tick());
  }

  setTimeScale(v) {
    this.timeScale = v;
  }

  tick() {
    const now = performance.now();
    const dtMs = now - this.lastUpdate;
    this.lastUpdate = now;

    // suaviza timeScale para evitar cortes
    this.timeScale += (this.targetTimeScale - this.timeScale) * Math.min(1, dtMs/1000 * this.timeLerpSpeed);

    // calcula delta multiplicado pelo timeScale
    const delta = (dtMs / 1000) * (0.1 + 0.9 * this.timeScale); // mantém mínimo pequeno para animações sutis

    // atualizações com delta "jogável"
    this.player.update(delta);
    this.enemyManager.update(delta);
    this.weapon.update(delta);

    // render
    this.renderer.render(this.scene, this.camera);
  }

  onResize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.camera.aspect = this.width/this.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.width, this.height);
  }
}
