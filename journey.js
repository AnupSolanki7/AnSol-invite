import * as THREE from "three";
export async function setup(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(),
    camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10000);
  const car = new THREE.Group();
  scene.add(car);
  const loader = new THREE.TextureLoader();
  const [front, above] = await Promise.all(
    ["/front.webp", "/above.webp"].map((path) => loader.loadAsync(path)),
  );
  // A miniature pop-up diorama. The grille and passengers are set at different
  // depths so the camera can see down into the cabin as it rises.
  function panel(texture, width, height) {
    texture.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        depthWrite: false,
        alphaTest: 0.015,
      }),
    );
    car.add(mesh);
    return mesh;
  }
  const deck = panel(above, 1, 1184 / 472);
  deck.rotation.x = -Math.PI / 2;
  deck.rotation.z = Math.PI;
  const grille = panel(front, 1, 774 / 980);
  const cabin = panel(front.clone(), 1, 774 / 980);
  // Crop UVs without changing the alignment of the two slices.
  const seam = 305 / 774;
  grille.material.map.repeat.y = 1 - seam;
  grille.scale.y = 1 - seam;
  grille.position.set(0, -305 / 1960, 1.17);
  cabin.material.map.repeat.y = seam;
  cabin.material.map.offset.y = 1 - seam;
  cabin.scale.y = seam;
  cabin.position.set(0, 469 / 1960, 0.24);
  deck.position.y = 0.084;
  deck.renderOrder = 0;
  grille.renderOrder = 1;
  cabin.renderOrder = 2;
  let lastW, lastH;
  return ({ w, h, width, lift, x, y, p }) => {
    if (lastW !== w || lastH !== h) {
      renderer.setSize(w, h, false);
      lastW = w;
      lastH = h;
    }
    const angle = (lift * Math.PI) / 2;
    camera.position.set(0, 3000 * Math.sin(angle), 3000 * Math.cos(angle));
    camera.rotation.x = -angle;
    Object.assign(camera, { left: -x, right: w - x, top: y, bottom: y - h });
    camera.updateProjectionMatrix();
    car.scale.setScalar(width);
    car.rotation.y =
      Math.PI * THREE.MathUtils.smoothstep(lift, 0.69, 1) +
      Math.sin(p * Math.PI) * 0.035 * lift;
    deck.material.opacity = THREE.MathUtils.smoothstep(lift, 0, 0.14);
    grille.material.opacity = cabin.material.opacity =
      1 - THREE.MathUtils.smoothstep(lift, 0.43, 0.7);
    renderer.render(scene, camera);
  };
}
