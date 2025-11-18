import * as THREE from 'three';
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

export class Loader {
  constructor() {
    this.manager = new THREE.LoadingManager();
    this.textureLoader = new THREE.TextureLoader(this.manager);
    this.gltfLoader = new GLTFLoader(this.manager);
    // habilita DRACO se seus glb usarem compressão
    const draco = new DRACOLoader();
    draco.setDecoderPath('./threejs/draco/');
    this.gltfLoader.setDRACOLoader(draco);
  }

  loadGLTF(url) {
    return new Promise((res, rej) => {
      this.gltfLoader.load(url, gltf => res(gltf), undefined, err => rej(err));
    });
  }

  loadTexture(url) {
    return new Promise((res, rej) => {
      this.textureLoader.load(url, tex => res(tex), undefined, e => rej(e));
    });
  }

  loadAudio(url, listener) {
    return new Promise((res, rej) => {
      const audioLoader = new THREE.AudioLoader(this.manager);
      audioLoader.load(url, buffer => {
        const sound = new THREE.Audio(listener);
        sound.setBuffer(buffer);
        res(sound);
      }, undefined, err => rej(err));
    });
  }
}
