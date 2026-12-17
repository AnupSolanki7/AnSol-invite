import * as THREE from "three";

// The two paintings share one mesh. Switch the texture only while the
// embroidered canopy is fully covering the vehicle.
export async function setup(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 1, 10000);
  const loader = new THREE.TextureLoader();
  const textures = await Promise.all(
    ["/front.webp", "/above.webp"].map((path) => loader.loadAsync(path)),
  );
  for (const texture of textures) {
    texture.colorSpace = THREE.SRGBColorSpace;
    renderer.initTexture(texture);
  }
  const material = new THREE.MeshBasicMaterial({
    map: textures[0],
    transparent: true,
  });
  const car = new THREE.Mesh(new THREE.PlaneGeometry(), material);
  scene.add(car);
  let lastW, lastH;
  return ({ w, h, x, y, width, topView, tilt }) => {
    if (lastW !== w || lastH !== h) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      lastW = w;
      lastH = h;
    }
    const texture = textures[Number(topView)];
    material.map = texture;
    const distance =
      h / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    const depth = distance * (topView ? 1.45 : 1);
    camera.position.set(0, 0, depth);
    camera.setViewOffset(w, h, w / 2 - x, h / 2 - y, w, h);
    const size = (width * depth) / distance;
    car.scale.set(size, (size * texture.image.height) / texture.image.width, 1);
    car.rotation.x = tilt;
    renderer.render(scene, camera);
  };
}
