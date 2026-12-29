// A finish on Walk's existing trees. Do not move the surveyed crowns or the
// matching shadow, collision and picking geometry. Walk advances this clock
// only on moving street views and holds it still for reduced motion.

export const summerTime = { value: 0 };

// The ordinary distance bands use ground range. Share one complementary
// screen-door mask high above the city so that the area directly underneath
// a 400 ft drone also uses aerial crowns. Absolute survey heights keep the
// threshold identical for every branch, including the moving river mirror.
export const aerialCoverage = "smoothstep(240.,370.,abs(cameraPosition.y))";

// The height signal comes from the same MapSynth plates as the bark colour.
// Convert its derivatives to a slope along the actual limb, then suppress
// subpixel detail as the low-poly distant trunks take over.
function relief(shader) {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <normal_fragment_maps>", `
    #include <normal_fragment_maps>
    vec3 barkX = dFdx(-vViewPosition), barkY = dFdy(-vViewPosition);
    vec3 alongX = cross(barkY,normal), alongY = cross(normal,barkX);
    float areaBark = dot(alongX,barkX);
    float relief = dot(sampledDiffuseColor.rgb,vec3(.24,.64,.12));
    vec3 gradientBark = dFdx(relief)*alongX + dFdy(relief)*alongY;
    float nearbyBark = 1.-smoothstep(18.,98.,length(vViewPosition));
    normal = normalize(normal - nearbyBark*.031*sign(areaBark)*gradientBark/max(.000001,abs(areaBark)));
    diffuseColor.rgb *= 1. + nearbyBark*(smoothstep(.03,.30,relief)-.56)*.32;
    `,
  );
}

// Evaluate sun flecks at spray corners rather than sampling a new texture on
// every overdrawn leaf fragment. Vertices along shared twigs see the same
// patches of moving light across block boundaries and level transitions.
function canopy(shader, park) {
  shader.uniforms.summerTime = summerTime;
  shader.vertexShader = "uniform float summerTime; varying vec2 vSummer;\n" + shader.vertexShader.replace(
    "#include <project_vertex>", `
    #include <project_vertex>
    vec3 branch = ${park ? "(instanceMatrix * vec4(transformed,1.)).xyz" : "transformed"};
    float patchA = dot(branch,vec3(.63,-.71,.35));
    float patchB = dot(branch,vec3(-.43,.29,.72));
    float depthLeaf = 1.-smoothstep(42.,200.,-mvPosition.z);
    float breeze = depthLeaf * sin(patchA*.34 + summerTime*1.26);
    float fleck = sin(patchA+.45*breeze) * sin(patchB-.26*breeze);
    float sunPatch = smoothstep(-.53,.65,fleck);
    vSummer = vec2(sunPatch, depthLeaf);`,
  );
  // Prefer a cool undertone in shade. Backlit leaves transmit yellow-green
  // sunlight through the lamina. Match the existing twig tint and leave
  // amber foliage alone when the visitor selects the autumn light preset.
  shader.fragmentShader = "varying vec2 vSummer;\n" + shader.fragmentShader.replace(
    "#include <opaque_fragment>", `
    if (!autumn) {
      float sunFleck = vSummer.x;
      float woodMask = smoothstep(.003,.075,diffuseColor.g-diffuseColor.r*.68);
      vec3 speciesTint = mix(vec3(.68,.96,.81), vec3(.88,1.10,.95), season);
      vec3 pigment = mix(vec3(1.),speciesTint,woodMask);
      float canopySun = ${park ? "smoothstep(.02,.40,reflectedLight.directDiffuse.g)" : "visibility"};
      vec3 hue = mix(vec3(.71,.89,1.03),vec3(1.06,1.11,.88),canopySun);
      float dapple = (.76 + .48*sunFleck);
      vec3 summer = outgoingLight * hue * pigment * dapple;
      #if NUM_DIR_LIGHTS > 0
        vec3 back = -normalize(vViewPosition);
        float throughLeaf = pow(max(0.,dot(back,directionalLights[0].direction)),5.);
        float edgeLight = .13 + .87*sunFleck;
        float glint = smoothstep(.15,.51,diffuseColor.g)*vSummer.y*canopySun;
        vec3 wax = vec3(.026,.033,.022)*glint;
        vec3 thin = diffuseColor.g*vec3(.35,.43,.062)*throughLeaf*(.34+.66*canopySun);
        summer += directionalLights[0].color * edgeLight * woodMask * (wax + thin);
      #endif
      outgoingLight = summer;
    }
    #include <opaque_fragment>`,
  );
}

function finish(material, kind) {
  const compile = material.onBeforeCompile;
  const key = material.customProgramCacheKey() + "-summer-" + kind;
  material.customProgramCacheKey = () => key;
  material.onBeforeCompile = (shader, renderer) => {
    compile.call(material, shader, renderer);
    if (kind === "bark") relief(shader);
    else canopy(shader, kind === "park");
  };
}

// Call immediately after canopyLight and before Walk attaches its fade hooks.
export function summerCanopy(group) {
  for (const tree of group.children)
    finish(tree.material, tree.material.userData.crownSun ? "leaf" : "bark");
}

// Park instances use their own shared plant materials. Apply before
// parkFade clones the far copies. Bark here already uses geometric relief.
export function summerPark(park) {
  const painted = new Set();
  for (const cell of park.children) if (cell.isLOD) {
    for (const mesh of cell.levels[0].object.children) {
      const m = mesh.material;
      if (m.isMeshLambertMaterial && m.alphaTest > 0 && !painted.has(m)) {
        finish(m, "park");
        painted.add(m);
      }
    }
  }
}
