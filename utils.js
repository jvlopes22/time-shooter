import * as THREE from 'three';

export function rayIntersect(origin, dir, distance = 100) {
  const ray = new THREE.Raycaster(origin, dir.normalize(), 0, distance);
  return ray;
}
