import * as T from 'three';

// Longitude wraps through both edges. Red stores cloud coverage, green the lit crown
// and blue the stars. Only the night sky samples the fixed star positions.
function paintPanorama() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const g = canvas.getContext('2d')!;
  g.fillStyle = 'black';
  g.fillRect(0, 0, canvas.width, canvas.height);

  // Groups of small cumulus and long broken banks, with open sky between them.
  const banks = [
    [12, 159, 47, 12], [75, 140, 22, 6], [166, 183, 67, 11],
    [203, 131, 33, 13], [306, 165, 48, 19], [389, 189, 28, 6],
    [462, 150, 66, 18], [535, 172, 21, 6], [627, 183, 64, 9],
    [684, 153, 29, 12], [775, 134, 50, 17], [848, 169, 25, 6],
    [923, 178, 42, 14],
    [273, 205, 41, 4], [530, 211, 28, 3], [735, 210, 36, 4], [987, 201, 23, 5],
  ];
  for (const [index, [x, y, w, h]] of banks.entries()) {
    for (const offset of [-1024, 0, 1024]) {
      g.save();
      g.translate(x + offset, y);
      g.scale(index % 3 === 0 ? -w : w, h);
      // A scalloped upper edge and long, nearly flat base read as layers of cut paper.
      g.beginPath();
      g.moveTo(-1, 0);
      if (h < 8) {
        g.quadraticCurveTo(-.74, -.11, -.52, -.38);
        g.bezierCurveTo(-.20, -.86, .07, -.80, .29, -.55);
        g.bezierCurveTo(.46, -.41, .76, -.37, 1, -.06);
      } else if (index % 3 === 1) {
        g.bezierCurveTo(-.86, -.06, -.78, -.42, -.58, -.38);
        g.bezierCurveTo(-.51, -.71, -.25, -.63, -.18, -.51);
        g.bezierCurveTo(.01, -1.34, .26, -1.10, .34, -.74);
        g.bezierCurveTo(.60, -.87, .65, -.38, .78, -.29);
        g.quadraticCurveTo(.94, -.28, 1, -.06);
      } else {
        g.bezierCurveTo(-.91, -.23, -.78, -.12, -.69, -.31);
        g.bezierCurveTo(-.63, -.56, -.49, -.53, -.42, -.42);
        g.bezierCurveTo(-.28, -1.07, -.05, -1.16, .11, -.68);
        g.bezierCurveTo(.21, -.83, .38, -.70, .44, -.43);
        g.bezierCurveTo(.67, -.51, .66, -.22, .79, -.2);
        g.quadraticCurveTo(.96, -.18, 1, -.06);
      }
      g.bezierCurveTo(.51, .03, .18, .10, -.22, .08);
      g.closePath();
      const tint = g.createLinearGradient(0, -.94, 0, .04);
      tint.addColorStop(0, '#ffff00');
      tint.addColorStop(.65, '#ffdb00');
      tint.addColorStop(1, '#ff5600');
      g.fillStyle = tint;
      g.fill();
      g.restore();
    }
  }
  // Stable stars, drawn at different sizes without a flashing noise function.
  g.globalCompositeOperation = 'lighter';
  for (let i = 1; i <= 82; i++) {
    const x = (i * 211 + i * i * 47) % 1024;
    const y = (i * 137 + i * i * 7) % 165 + 9;
    g.fillStyle = i % 5 === 0 ? '#0000df' : '#00008a';
    g.beginPath();
    g.arc(x, y, i % 5 === 0 ? 1.1 : .65, 0, 2 * Math.PI);
    g.fill();
  }
  const mask = new T.CanvasTexture(canvas);
  mask.wrapS = T.RepeatWrapping;
  return mask;
}

export function paperSky(horizon: T.Color) {
  const mask = paintPanorama();
  const material = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false,
    uniforms: {
      horizonColor: {value: horizon}, panorama: {value: mask}, night: {value: 0},
      drift: {value: 0}, sunDirection: {value: new T.Vector3()},
    },
    vertexShader: `
      varying vec3 direction;
      void main() {
        direction = position;
        vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        gl_Position = clip.xyww;
      }`,
    fragmentShader: `
      varying vec3 direction;
      uniform vec3 horizonColor, sunDirection;
      uniform float night, drift;
      uniform sampler2D panorama;
      void main() {
        vec3 ray = normalize(direction);
        float altitude = ray.y;
        float h = smoothstep(-.015, .53, altitude);
        vec3 zenith = mix(vec3(.24, .51, .78), vec3(.014, .034, .090), night);
        vec3 col = mix(horizonColor, zenith, h);
        float longitude = atan(ray.z, ray.x) / 6.2831853;
        float height = (altitude + .048) / .82;
        vec2 cloud = texture2D(panorama, vec2(longitude + drift, height)).rg;
        float openSky = smoothstep(.025, .12, altitude);
        float solar = max(0., dot(ray, sunDirection));
        col += vec3(.14, .12, .08) * pow(solar, 28.) * (1.-night) * openSky;
        float disc = smoothstep(.99966, .99988, solar);
        col = mix(col, vec3(1., .98, .91), disc * (1.-night) * openSky);
        vec3 moonDirection = normalize(vec3(-.54, .30, -.79));
        float lunar = max(0., dot(ray, moonDirection));
        col += night * vec3(.15,.17,.21) * pow(lunar, 110.);
        col = mix(col, vec3(.79,.86,.94), night * smoothstep(.99966,.99987,lunar));
        if (night > 0.) {
          float stars = texture2D(panorama, vec2(longitude, height)).b;
          col += vec3(.53,.62,.73) * stars * night * openSky;
        }
        vec3 daylightCloud = mix(vec3(.70,.78,.82), vec3(.98,.985,1.), cloud.g);
        vec3 nightCloud = mix(vec3(.11,.16,.25), vec3(.23,.30,.41), cloud.g);
        col = mix(col, mix(daylightCloud, nightCloud, night), cloud.r * openSky * .86);
        gl_FragColor = vec4(col, 1.);
        #include <colorspace_fragment>
      }`,
  });
  const dome = new T.Mesh(new T.SphereGeometry(1, 32, 16), material);
  dome.frustumCulled = false;
  // Opaque roofs fill the depth buffer before the sky shades the uncovered pixels.
  dome.renderOrder = 2;
  dome.visible = false;
  return {dome, material, mask};
}
