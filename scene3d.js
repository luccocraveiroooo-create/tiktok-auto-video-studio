/**
 * TikTok Auto-Video Studio — Motor 3D Inteligente de Bonequinhos (Estilo @poderirvem)
 * Renderiza cenários 3D Low-Poly (Cidade Dia/Noite/Terror, Viaduto, Interior de Quarto)
 * e bonequinhos 3D articulados com rostinhos 2D expressivos sincronizados com cada frase do roteiro.
 */
(function () {
  const WIDTH = 1080;
  const HEIGHT = 1920;

  let initialized = false;
  let renderer = null;
  let scene = null;
  let camera = null;
  let sunLight = null;
  let hemiLight = null;
  let redHorrorLight = null;
  let moonMesh = null;

  // Grupos e atores reutilizáveis
  let hero = null;
  let entity = null;
  let interiorHero = null;
  let interiorEntity = null;
  let phoneScreenMat = null;
  let townsfolk = [];
  let cars = [];
  let streetLampLights = [];
  let streetLampBulbs = [];
  let houseWindowMats = [];
  let giantWallGroup = null;

  // Cache de texturas de rosto por (skin + mood)
  const faceTextureCache = new Map();

  function createFaceTexture(mood = 'neutral', skinHex = '#f5c7a3') {
    const key = `${mood}_${skinHex}`;
    if (faceTextureCache.has(key)) return faceTextureCache.get(key);

    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    if (mood === 'horror') {
      // Rosto pálido macabro com órbitas vazias e marcas escuras (estilo terror viral)
      ctx.fillStyle = '#dde1e8';
      ctx.fillRect(0, 0, 256, 256);

      // Sombras sutis nas bordas
      const vg = ctx.createRadialGradient(128, 128, 40, 128, 128, 155);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(15,18,28,0.45)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, 256, 256);

      // Estrias escuras escorrendo dos olhos
      ctx.fillStyle = 'rgba(15, 12, 22, 0.72)';
      ctx.beginPath();
      ctx.ellipse(82, 138, 16, 48, 0.08, 0, Math.PI * 2);
      ctx.ellipse(174, 138, 16, 48, -0.08, 0, Math.PI * 2);
      ctx.fill();

      // Órbitas oculares negras fundas
      ctx.fillStyle = '#050508';
      ctx.beginPath();
      ctx.ellipse(82, 108, 28, 34, -0.08, 0, Math.PI * 2);
      ctx.ellipse(174, 108, 28, 34, 0.08, 0, Math.PI * 2);
      ctx.fill();

      // Pontinhos minúsculos brilhando no escuro dos olhos
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.beginPath();
      ctx.arc(82, 106, 4, 0, Math.PI * 2);
      ctx.arc(174, 106, 4, 0, Math.PI * 2);
      ctx.fill();

      // Sorriso sinistro largo e vazio
      ctx.fillStyle = '#06050a';
      ctx.beginPath();
      ctx.moveTo(64, 174);
      ctx.quadraticCurveTo(128, 222, 192, 174);
      ctx.quadraticCurveTo(128, 192, 64, 174);
      ctx.fill();
    } else {
      // Rosto cartoon 2D limpo estilo @poderirvem
      ctx.fillStyle = skinHex;
      ctx.fillRect(0, 0, 256, 256);

      // Bochechas rosadas ovais
      if (mood === 'happy' || mood === 'neutral') {
        ctx.fillStyle = 'rgba(251, 113, 133, 0.42)';
        ctx.beginPath();
        ctx.ellipse(54, 148, 24, 13, 0, 0, Math.PI * 2);
        ctx.ellipse(202, 148, 24, 13, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = '#18181b';
      ctx.fillStyle = '#18181b';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (mood === 'happy') {
        // Olhos felizes curvados ou pontinhos brilhantes
        ctx.beginPath();
        ctx.arc(84, 112, 13, 0, Math.PI * 2);
        ctx.arc(172, 112, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(88, 107, 4, 0, Math.PI * 2);
        ctx.arc(176, 107, 4, 0, Math.PI * 2);
        ctx.fill();
        // Sorriso aberto
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.arc(128, 150, 32, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      } else if (mood === 'worried') {
        // Sobrancelhas preocupadas
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(62, 86); ctx.lineTo(104, 74);
        ctx.moveTo(194, 86); ctx.lineTo(152, 74);
        ctx.stroke();
        // Olhos
        ctx.beginPath();
        ctx.arc(84, 114, 12, 0, Math.PI * 2);
        ctx.arc(172, 114, 12, 0, Math.PI * 2);
        ctx.fill();
        // Boca trêmula ondulada
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(96, 174);
        ctx.quadraticCurveTo(112, 162, 128, 174);
        ctx.quadraticCurveTo(144, 186, 160, 174);
        ctx.stroke();
      } else if (mood === 'scared' || mood === 'shocked') {
        // Olhos arregalados brancos com pupila minúscula
        ctx.fillStyle = '#ffffff';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(84, 112, 26, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.arc(172, 112, 26, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#111115';
        ctx.beginPath();
        ctx.arc(84, 112, 7, 0, Math.PI * 2);
        ctx.arc(172, 112, 7, 0, Math.PI * 2);
        ctx.fill();

        // Sobrancelhas altas de pânico
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(58, 72); ctx.quadraticCurveTo(84, 56, 108, 74);
        ctx.moveTo(148, 74); ctx.quadraticCurveTo(172, 56, 198, 72);
        ctx.stroke();

        // Gota de suor azul
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(214, 72);
        ctx.quadraticCurveTo(228, 100, 214, 110);
        ctx.quadraticCurveTo(200, 100, 214, 72);
        ctx.fill();

        // Boca aberta de terror
        ctx.fillStyle = '#1f1118';
        ctx.beginPath();
        ctx.ellipse(128, 178, mood === 'shocked' ? 24 : 20, mood === 'shocked' ? 30 : 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        // Neutral
        ctx.beginPath();
        ctx.arc(84, 114, 12, 0, Math.PI * 2);
        ctx.arc(172, 114, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(100, 168);
        ctx.quadraticCurveTo(128, 180, 156, 168);
        ctx.stroke();
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    faceTextureCache.set(key, tex);
    return tex;
  }

  function createSignTexture(text) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 160;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, 492, 140);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 62px Montserrat, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 84);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  /**
   * Cria um bonequinho 3D articulado estilo Roblox / Low-Poly (@poderirvem).
   */
  function createBlockyCharacter({
    shirtColor = 0x2563eb,
    pantsColor = 0x1e293b,
    skinHex = '#f5c7a3',
    hairColor = 0x3b2314,
    hat = false,
    isHorror = false,
    scale = 1.0
  }) {
    const group = new THREE.Group();
    const skinColor = new THREE.Color(skinHex);

    const matShirt = new THREE.MeshLambertMaterial({ color: shirtColor });
    const matPants = new THREE.MeshLambertMaterial({ color: pantsColor });
    const matShoe = new THREE.MeshLambertMaterial({ color: 0x111827 });
    const matSkin = new THREE.MeshLambertMaterial({ color: skinColor });
    const matHair = new THREE.MeshLambertMaterial({ color: hairColor });

    const bodyW = isHorror ? 0.72 : 0.92;
    const bodyH = isHorror ? 1.45 : 1.08;
    const limbW = isHorror ? 0.22 : 0.34;
    const legH = isHorror ? 1.35 : 1.0;

    // Pernas com pivô no quadril
    const makeLeg = (xOff) => {
      const pivot = new THREE.Group();
      pivot.position.set(xOff, legH, 0);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(limbW, legH, limbW), matPants);
      leg.position.y = -legH / 2;
      leg.castShadow = true;
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(limbW * 1.05, 0.2, limbW * 1.25), matShoe);
      shoe.position.set(0, -legH + 0.1, 0.05);
      pivot.add(leg, shoe);
      return pivot;
    };
    const leftLeg = makeLeg(-bodyW * 0.26);
    const rightLeg = makeLeg(bodyW * 0.26);
    group.add(leftLeg, rightLeg);

    // Tronco
    const torso = new THREE.Mesh(new THREE.BoxGeometry(bodyW, bodyH, 0.48), matShirt);
    torso.position.y = legH + bodyH / 2;
    torso.castShadow = true;
    torso.receiveShadow = true;
    group.add(torso);

    // Braços com pivô no ombro
    const armLen = isHorror ? 1.38 : 0.96;
    const makeArm = (xOff) => {
      const pivot = new THREE.Group();
      pivot.position.set(xOff, legH + bodyH - 0.14, 0);
      const sleeve = new THREE.Mesh(new THREE.BoxGeometry(limbW, armLen * 0.72, limbW), matShirt);
      sleeve.position.y = -armLen * 0.36;
      sleeve.castShadow = true;
      const hand = new THREE.Mesh(new THREE.BoxGeometry(limbW * 0.92, armLen * 0.28, limbW * 0.92), matSkin);
      hand.position.y = -armLen * 0.86;
      pivot.add(sleeve, hand);
      return pivot;
    };
    const leftArm = makeArm(-(bodyW / 2 + limbW / 2 + 0.03));
    const rightArm = makeArm(bodyW / 2 + limbW / 2 + 0.03);
    group.add(leftArm, rightArm);

    // Cabeça cúbica com rosto 2D na frente (+Z)
    const headPivot = new THREE.Group();
    const headSize = isHorror ? 0.86 : 0.88;
    headPivot.position.set(0, legH + bodyH + headSize / 2 + 0.04, 0);

    const faceMat = new THREE.MeshLambertMaterial({
      map: createFaceTexture(isHorror ? 'horror' : 'neutral', skinHex)
    });
    const headMats = [matSkin, matSkin, matSkin, matSkin, faceMat, matSkin];
    const headMesh = new THREE.Mesh(new THREE.BoxGeometry(headSize, headSize, headSize), headMats);
    headMesh.castShadow = true;
    headPivot.add(headMesh);

    if (!isHorror) {
      if (hat) {
        const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.09, 14), new THREE.MeshLambertMaterial({ color: 0xfde68a }));
        brim.position.y = headSize * 0.45;
        const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.38, 14), new THREE.MeshLambertMaterial({ color: 0xfef08a }));
        crown.position.y = headSize * 0.65;
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.51, 0.51, 0.1, 14), new THREE.MeshLambertMaterial({ color: 0x15803d }));
        band.position.y = headSize * 0.52;
        headPivot.add(brim, crown, band);
      } else {
        // Cabelo low-poly em blocos
        const hairTop = new THREE.Mesh(new THREE.BoxGeometry(headSize * 1.06, 0.24, headSize * 1.06), matHair);
        hairTop.position.set(0, headSize * 0.46, -0.02);
        const hairBack = new THREE.Mesh(new THREE.BoxGeometry(headSize * 1.06, headSize * 0.85, 0.2), matHair);
        hairBack.position.set(0, 0.06, -headSize * 0.46);
        headPivot.add(hairTop, hairBack);
      }
    }

    group.add(headPivot);
    group.scale.setScalar(scale);

    return {
      group,
      head: headPivot,
      torso,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      setMood(mood) {
        const targetMood = isHorror ? 'horror' : mood;
        faceMat.map = createFaceTexture(targetMood, skinHex);
        faceMat.needsUpdate = true;
      }
    };
  }

  function animateCharacter(char, action, t, phaseOffset = 0) {
    if (!char) return;
    const p = t + phaseOffset;

    // Reset leve
    char.head.rotation.set(0, 0, 0);
    char.torso.rotation.set(0, 0, 0);

    if (action === 'walk') {
      const s = Math.sin(p * 6.5);
      char.leftLeg.rotation.x = s * 0.62;
      char.rightLeg.rotation.x = -s * 0.62;
      char.leftArm.rotation.x = -s * 0.52;
      char.rightArm.rotation.x = s * 0.52;
      char.leftArm.rotation.z = 0.08;
      char.rightArm.rotation.z = -0.08;
      char.head.rotation.y = Math.sin(p * 1.6) * 0.14;
    } else if (action === 'run') {
      const s = Math.sin(p * 12.5);
      char.leftLeg.rotation.x = s * 0.95;
      char.rightLeg.rotation.x = -s * 0.95;
      char.leftArm.rotation.x = -s * 0.85;
      char.rightArm.rotation.x = s * 0.85;
      char.torso.rotation.x = 0.18;
      char.head.rotation.y = Math.sin(p * 4) * 0.2;
    } else if (action === 'wave') {
      char.leftLeg.rotation.x = 0;
      char.rightLeg.rotation.x = 0;
      char.leftArm.rotation.x = 0;
      char.leftArm.rotation.z = 0.1;
      char.rightArm.rotation.x = -2.6;
      char.rightArm.rotation.z = -0.35 + Math.sin(p * 8.5) * 0.35;
      char.head.rotation.z = Math.sin(p * 3) * 0.08;
    } else if (action === 'tremble') {
      char.leftLeg.rotation.x = 0;
      char.rightLeg.rotation.x = 0;
      char.leftArm.rotation.x = -1.2 + Math.sin(p * 26) * 0.07;
      char.rightArm.rotation.x = -1.2 + Math.cos(p * 26) * 0.07;
      char.leftArm.rotation.z = 0.25;
      char.rightArm.rotation.z = -0.25;
      char.head.rotation.y = Math.sin(p * 18) * 0.07;
      char.head.rotation.z = Math.cos(p * 22) * 0.05;
    } else if (action === 'stare') {
      // Imobilidade assustadora com inclinação lenta da cabeça
      char.leftLeg.rotation.x = 0;
      char.rightLeg.rotation.x = 0;
      char.leftArm.rotation.x = 0.05;
      char.rightArm.rotation.x = 0.05;
      char.leftArm.rotation.z = 0.06;
      char.rightArm.rotation.z = -0.06;
      char.head.rotation.z = Math.sin(p * 0.9) * 0.24;
      char.head.rotation.x = -0.08;
    } else {
      // Idle / look-around
      char.leftLeg.rotation.x = 0;
      char.rightLeg.rotation.x = 0;
      char.leftArm.rotation.x = Math.sin(p * 2) * 0.08;
      char.rightArm.rotation.x = -Math.sin(p * 2) * 0.08;
      char.leftArm.rotation.z = 0.08;
      char.rightArm.rotation.z = -0.08;
      char.head.rotation.y = Math.sin(p * 1.9) * 0.42;
    }
  }

  function createHouse(x, z, rotY, wallColor) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 3.8, 4.6),
      new THREE.MeshLambertMaterial({ color: wallColor })
    );
    body.position.y = 1.9;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(4.2, 2.2, 4),
      new THREE.MeshLambertMaterial({ color: 0x7c2d12 })
    );
    roof.position.y = 4.9;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    g.add(roof);

    const door = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 2.1, 0.16),
      new THREE.MeshLambertMaterial({ color: 0x451a03 })
    );
    door.position.set(0, 1.05, 2.32);
    g.add(door);

    const winMat = new THREE.MeshStandardMaterial({
      color: 0xbfe7ff,
      emissive: 0xfde047,
      emissiveIntensity: 0.0
    });
    houseWindowMats.push(winMat);

    [-1.55, 1.55].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 0.16), winMat);
      win.position.set(wx, 2.3, 2.32);
      g.add(win);
    });

    return g;
  }

  function createTree(x, z, scale = 1.0) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.34, 1.8, 7),
      new THREE.MeshLambertMaterial({ color: 0x5c3a21 })
    );
    trunk.position.y = 0.9;
    trunk.castShadow = true;
    const leaves1 = new THREE.Mesh(
      new THREE.ConeGeometry(1.5, 2.6, 8),
      new THREE.MeshLambertMaterial({ color: 0x15803d })
    );
    leaves1.position.y = 2.7;
    leaves1.castShadow = true;
    const leaves2 = new THREE.Mesh(
      new THREE.ConeGeometry(1.15, 2.1, 8),
      new THREE.MeshLambertMaterial({ color: 0x16a34a })
    );
    leaves2.position.y = 4.1;
    leaves2.castShadow = true;
    g.add(trunk, leaves1, leaves2);
    g.scale.setScalar(scale);
    return g;
  }

  function createCar(color, laneX, startZ, dir) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.72, 4.3),
      new THREE.MeshLambertMaterial({ color })
    );
    body.position.y = 0.65;
    body.castShadow = true;
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.82, 0.65, 2.2),
      new THREE.MeshLambertMaterial({ color: 0x1e293b })
    );
    cabin.position.set(0, 1.3, -0.2);
    cabin.castShadow = true;

    const wheelMat = new THREE.MeshLambertMaterial({ color: 0x09090b });
    [[-1.02, 0.36, 1.25], [1.02, 0.36, 1.25], [-1.02, 0.36, -1.25], [1.02, 0.36, -1.25]].forEach(([wx, wy, wz]) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.25, 10), wheelMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(wx, wy, wz);
      g.add(w);
    });

    const headMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    [-0.65, 0.65].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.1), headMat);
      hl.position.set(hx, 0.7, 2.16);
      g.add(hl);
    });

    g.add(body, cabin);
    g.position.set(laneX, 0, startZ);
    if (dir < 0) g.rotation.y = Math.PI;
    return { group: g, laneX, dir, startZ };
  }

  function createStreetLamp(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.15, 6.2, 8),
      new THREE.MeshLambertMaterial({ color: 0x334155 })
    );
    pole.position.y = 3.1;
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.14, 0.14),
      new THREE.MeshLambertMaterial({ color: 0x334155 })
    );
    arm.position.set(x > 0 ? -0.65 : 0.65, 6.1, 0);
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), bulbMat);
    bulb.position.set(x > 0 ? -1.25 : 1.25, 5.9, 0);
    streetLampBulbs.push(bulbMat);

    const light = new THREE.PointLight(0xfde68a, 0, 20, 1.5);
    light.position.set(x > 0 ? -1.25 : 1.25, 5.5, 0);
    streetLampLights.push(light);

    g.add(pole, arm, bulb, light);
    return g;
  }

  function buildInteriorSet() {
    const room = new THREE.Group();
    room.position.set(108, 0, 0);

    // Chão de madeira
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(11, 0.2, 11),
      new THREE.MeshLambertMaterial({ color: 0x452815 })
    );
    floor.position.y = -0.1;
    floor.receiveShadow = true;
    room.add(floor);

    const wallMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    // Parede direita e esquerda
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.5, 11), wallMat);
    leftWall.position.set(-5.5, 3.25, 0);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.5, 11), wallMat);
    rightWall.position.set(5.5, 3.25, 0);
    room.add(leftWall, rightWall);

    // Parede do fundo com janela aberta no centro (para ver a entidade macabra lá fora!)
    const backLeft = new THREE.Mesh(new THREE.BoxGeometry(3.5, 6.5, 0.35), wallMat);
    backLeft.position.set(-3.75, 3.25, -5.2);
    const backRight = new THREE.Mesh(new THREE.BoxGeometry(3.5, 6.5, 0.35), wallMat);
    backRight.position.set(3.75, 3.25, -5.2);
    const backBottom = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.8, 0.35), wallMat);
    backBottom.position.set(0, 0.9, -5.2);
    const backTop = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.8, 0.35), wallMat);
    backTop.position.set(0, 5.6, -5.2);

    // Moldura da janela
    const frameMat = new THREE.MeshLambertMaterial({ color: 0x78350f });
    const fBarV = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.1, 0.42), frameMat);
    fBarV.position.set(0, 3.25, -5.2);
    const fBarH = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.14, 0.42), frameMat);
    fBarH.position.set(0, 3.25, -5.2);
    room.add(backLeft, backRight, backBottom, backTop, fBarV, fBarH);

    // Cama + criado-mudo + celular brilhando
    const bedBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.75, 4.4), new THREE.MeshLambertMaterial({ color: 0x334155 }));
    bedBase.position.set(-2.9, 0.38, -1.8);
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.25, 3.1), new THREE.MeshLambertMaterial({ color: 0x1d4ed8 }));
    blanket.position.set(-2.9, 0.85, -1.2);
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.32, 0.9), new THREE.MeshLambertMaterial({ color: 0xf1f5f9 }));
    pillow.position.set(-2.9, 0.92, -3.4);

    const stand = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 1.1), new THREE.MeshLambertMaterial({ color: 0x5c3a21 }));
    stand.position.set(-0.5, 0.5, -3.5);
    phoneScreenMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const phone = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.58), phoneScreenMat);
    phone.position.set(-0.5, 1.05, -3.5);
    room.add(bedBase, blanket, pillow, stand, phone);

    // Luz interna fria / noturna + luz vermelha sinistra lá fora atrás da janela
    const roomLight = new THREE.PointLight(0x93c5fd, 1.1, 16);
    roomLight.position.set(0, 4.8, 0.5);
    const outsideGlow = new THREE.PointLight(0xef4444, 2.2, 16);
    outsideGlow.position.set(0, 3.8, -7.2);
    room.add(roomLight, outsideGlow);

    // Protagonista dentro do quarto olhando para a janela
    interiorHero = createBlockyCharacter({
      shirtColor: 0x2563eb,
      pantsColor: 0x1e293b,
      skinHex: '#f5c7a3',
      hairColor: 0x2a1a10,
      scale: 1.0
    });
    interiorHero.group.position.set(0.3, 0, -0.8);
    interiorHero.group.rotation.y = Math.PI; // Olhando para a janela (-Z)
    room.add(interiorHero.group);

    // Entidade macabra parada do lado de fora da janela olhando pra dentro!
    interiorEntity = createBlockyCharacter({
      shirtColor: 0x09090d,
      pantsColor: 0x050508,
      skinHex: '#dde1e8',
      isHorror: true,
      scale: 1.28
    });
    interiorEntity.group.position.set(0.15, 0.5, -6.9);
    interiorEntity.group.rotation.y = 0; // Olhando pra dentro (+Z)
    room.add(interiorEntity.group);

    scene.add(room);
  }

  function ensureInitialized() {
    if (initialized) return true;
    if (typeof window.THREE === 'undefined') return false;

    const canvas = document.createElement('canvas');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;

    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      preserveDrawingBuffer: true,
      alpha: false
    });
    renderer.setSize(WIDTH, HEIGHT, false);
    renderer.setPixelRatio(1);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x7ec8f8);
    scene.fog = new THREE.Fog(0x7ec8f8, 35, 110);

    camera = new THREE.PerspectiveCamera(44, WIDTH / HEIGHT, 0.1, 200);

    // Iluminação principal
    hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x3f6212, 0.72);
    scene.add(hemiLight);

    sunLight = new THREE.DirectionalLight(0xfffbeb, 1.05);
    sunLight.position.set(16, 28, 14);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 85;
    sunLight.shadow.camera.left = -28;
    sunLight.shadow.camera.right = 28;
    sunLight.shadow.camera.top = 28;
    sunLight.shadow.camera.bottom = -28;
    scene.add(sunLight);

    redHorrorLight = new THREE.PointLight(0xff1e42, 0, 26);
    redHorrorLight.position.set(0, 4.5, -4);
    scene.add(redHorrorLight);

    // Lua cheia (visível à noite)
    moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(3.2, 18, 18),
      new THREE.MeshBasicMaterial({ color: 0xfef9c3 })
    );
    moonMesh.position.set(-14, 28, -52);
    moonMesh.visible = false;
    scene.add(moonMesh);

    // === CIDADE 3D LOW-POLY (ESTILO @poderirvem) ===
    const grass = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 140),
      new THREE.MeshLambertMaterial({ color: 0x4ade80 })
    );
    grass.rotation.x = -Math.PI / 2;
    grass.receiveShadow = true;
    scene.add(grass);

    // Rua de asfalto
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(9.6, 130),
      new THREE.MeshLambertMaterial({ color: 0x1e2433 })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.y = 0.02;
    road.receiveShadow = true;
    scene.add(road);

    // Calçadas cinzas dos dois lados
    const swMat = new THREE.MeshLambertMaterial({ color: 0xcbd5e1 });
    [-6.2, 6.2].forEach((sx) => {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.16, 130), swMat);
      sw.position.set(sx, 0.08, 0);
      sw.receiveShadow = true;
      scene.add(sw);
    });

    // Faixa amarela tracejada no meio da rua
    const dashMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    for (let z = -54; z <= 54; z += 4.5) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 2.2), dashMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(0, 0.04, z);
      scene.add(dash);
    }

    // Viaduto estilo @poderirvem com placa verde "CENTRO →"
    const bridgeMat = new THREE.MeshLambertMaterial({ color: 0xd1d5db });
    const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(34, 1.35, 5.2), bridgeMat);
    bridgeDeck.position.set(0, 5.2, -12);
    bridgeDeck.castShadow = true;
    bridgeDeck.receiveShadow = true;
    scene.add(bridgeDeck);

    [-11, 11].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.7, 5.2, 3.6), bridgeMat);
      pillar.position.set(px, 2.6, -12);
      pillar.castShadow = true;
      scene.add(pillar);
    });

    const signMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 1.15),
      new THREE.MeshBasicMaterial({ map: createSignTexture('CENTRO →') })
    );
    signMesh.position.set(2.1, 5.25, -9.36);
    scene.add(signMesh);

    // Casinhas coloridas alinhadas dos dois lados da rua
    const houseColors = [0x3b82f6, 0xef4444, 0xf59e0b, 0x10b981, 0x6366f1, 0xec4899];
    const zPositions = [-28, -20, -4, 4, 12, 20];
    zPositions.forEach((zPos, idx) => {
      scene.add(createHouse(-12.5, zPos, Math.PI / 2, houseColors[idx % houseColors.length]));
      scene.add(createHouse(12.5, zPos, -Math.PI / 2, houseColors[(idx + 2) % houseColors.length]));
    });

    // Árvores e postes de rua
    [-24, -15, 0, 9, 17, 25].forEach((zPos, idx) => {
      scene.add(createTree(-8.6, zPos, 0.9 + (idx % 3) * 0.15));
      scene.add(createTree(8.6, zPos - 2, 0.95 + ((idx + 1) % 3) * 0.14));
    });
    [-16, -2, 12].forEach((zPos) => {
      scene.add(createStreetLamp(-5.4, zPos));
      scene.add(createStreetLamp(5.4, zPos));
    });

    // Muro Gigante opcional (para histórias sobre muros/proibições)
    giantWallGroup = new THREE.Group();
    const wallBlock = new THREE.Mesh(
      new THREE.BoxGeometry(52, 13, 2.4),
      new THREE.MeshLambertMaterial({ color: 0x64748b })
    );
    wallBlock.position.set(0, 6.5, -18);
    giantWallGroup.add(wallBlock);
    giantWallGroup.visible = false;
    scene.add(giantWallGroup);

    // Carros animados na rua
    cars = [
      createCar(0x111827, 2.4, -15, 1),
      createCar(0xeab308, -2.4, 18, -1)
    ];
    cars.forEach((c) => scene.add(c.group));

    // Protagonista principal na rua
    hero = createBlockyCharacter({
      shirtColor: 0x2563eb,
      pantsColor: 0x1e293b,
      skinHex: '#f5c7a3',
      hairColor: 0x2c1b10,
      hat: false,
      scale: 1.0
    });
    hero.group.position.set(-5.6, 0.16, 4);
    scene.add(hero.group);

    // Vizinhos / moradores na calçada
    const folkSpecs = [
      { x: 5.8, z: -4, shirt: 0xef4444, hat: true },
      { x: 6.1, z: 6, shirt: 0xa855f7, hat: false },
      { x: -6.1, z: -6, shirt: 0xf59e0b, hat: false }
    ];
    townsfolk = folkSpecs.map((f) => {
      const ch = createBlockyCharacter({
        shirtColor: f.shirt,
        pantsColor: 0x334155,
        skinHex: '#f1c29b',
        hat: f.hat
      });
      ch.group.position.set(f.x, 0.16, f.z);
      scene.add(ch.group);
      return { char: ch, baseX: f.x, baseZ: f.z };
    });

    // Entidade Macabra na rua (sob o poste de luz!)
    entity = createBlockyCharacter({
      shirtColor: 0x09090d,
      pantsColor: 0x050508,
      skinHex: '#dde1e8',
      isHorror: true,
      scale: 1.25
    });
    entity.group.position.set(-4.8, 0.16, -2.8);
    entity.group.visible = false;
    scene.add(entity.group);

    // Set interno do quarto (para cenas de casa/janela/noite)
    buildInteriorSet();

    initialized = true;
    return true;
  }

  /**
   * Analisa o roteiro inteiro e cria um storyboard automático de cenas 3D sincronizadas com as frases!
   */
  function buildStoryboard(script, timeline) {
    const clean = String(script || '').replace(/\r\n/g, '\n').trim();
    const totalDur = (timeline && timeline.totalDuration) || 30;
    const speechDur = (timeline && timeline.speechDuration) || totalDur;

    const rawSentences = (clean.match(/[^.!?\n]+[.!?…]*/g) || [clean])
      .map((s) => s.trim())
      .filter(Boolean);

    if (rawSentences.length === 0) {
      return [{ start: 0, end: totalDur, env: 'town-day', cam: 'establishing-high', mood: 'neutral', action: 'walk', showEntity: false }];
    }

    // Mapeia cada frase para timestamps proporcionais
    const weights = rawSentences.map((s) => Math.max(4, s.split(/\s+/).length));
    const sumW = weights.reduce((a, b) => a + b, 0) || 1;
    let cursor = 0;

    // Detecta se o tom geral da história é macabro/terror
    const fullLower = clean.toLowerCase();
    const isHorrorStory = /meia-noite|macabr|terror|sombri|escur|assust|sussurr|rosto|pálid|palid|vulto|morte|sangue|fantasma|monstro|bater na janela|armário|armario|escondid/.test(fullLower);

    const camCycleDay = ['establishing-high', 'street-follow', 'closeup-face', 'over-shoulder'];
    const camCycleNight = ['street-night-wide', 'over-shoulder', 'closeup-face', 'horror-reveal'];

    return rawSentences.map((sent, idx) => {
      const dur = (weights[idx] / sumW) * speechDur;
      const start = cursor;
      const end = idx === rawSentences.length - 1 ? totalDur + 1 : cursor + dur;
      cursor += dur;

      const s = sent.toLowerCase();
      const progress = idx / Math.max(1, rawSentences.length - 1);

      let env = 'town-day';
      let cam = camCycleDay[idx % camCycleDay.length];
      let mood = 'neutral';
      let action = 'walk';
      let showEntity = false;
      let showWall = /muro|barreira|fronteira/.test(s);
      let phoneGlow = /celular|mensagem|apitou|tela|ligou/.test(s);

      // Regras inteligentes por palavras-chave da frase
      const mentionsDay = /durante o dia|manhã|manha|sol|colorid|normal|simpátic|simpatic|crianças|viaduto/.test(s);
      const mentionsInterior = /quarto|cama|janela|vidro|cortina|porta|casa|cozinha|sala|armário|armario|celular|mensagem/.test(s);
      const mentionsEntity = /figura|pálid|palid|rosto|sorriu|sem piscar|sombra|vulto|coisa|entidade|monstro|estranh|olhos|lá fora|la fora|poste|própria voz|propria voz/.test(s);
      const mentionsNight = /meia-noite|noite|escuro|escuridão|piscam|sombri|regra|silêncio|silencio|sussurr|batidas|frio/.test(s);
      const mentionsFear = /congelou|medo|pânico|panico|tremend|chorando|socorro|corri|fugir|assust|arrepiante|desespero/.test(s);

      if (mentionsDay && idx <= 1) {
        env = 'town-day';
        cam = idx === 0 ? 'establishing-high' : 'street-follow';
        mood = 'happy';
        action = 'walk';
      } else if (mentionsInterior && (mentionsEntity || progress > 0.72)) {
        env = 'interior-horror';
        cam = 'interior-window-horror';
        mood = 'shocked';
        action = 'tremble';
        showEntity = true;
      } else if (mentionsInterior) {
        env = 'interior-night';
        cam = phoneGlow ? 'interior-closeup' : 'interior-room';
        mood = mentionsFear ? 'scared' : 'worried';
        action = mentionsFear ? 'tremble' : 'look-around';
        showEntity = isHorrorStory && progress > 0.45;
      } else if (mentionsEntity) {
        env = 'town-horror';
        cam = 'horror-reveal';
        mood = 'shocked';
        action = 'tremble';
        showEntity = true;
      } else if (mentionsNight || (isHorrorStory && progress >= 0.25)) {
        env = progress > 0.78 ? 'town-horror' : 'town-night';
        cam = camCycleNight[idx % camCycleNight.length];
        mood = mentionsFear ? 'scared' : 'worried';
        action = /corri|fugir|rápido|rapido/.test(s) ? 'run' : (mentionsFear ? 'tremble' : 'walk');
        showEntity = progress >= 0.35;
      } else {
        env = 'town-day';
        cam = camCycleDay[idx % camCycleDay.length];
        mood = /acena|feliz|amigo/.test(s) ? 'happy' : 'neutral';
        action = /acena/.test(s) ? 'wave' : 'walk';
      }

      return {
        index: idx,
        start,
        end,
        env,
        cam,
        mood,
        action,
        showEntity,
        showWall,
        phoneGlow
      };
    });
  }

  function applyAtmosphere(env, t) {
    const isNight = env === 'town-night' || env === 'interior-night';
    const isHorror = env === 'town-horror' || env === 'interior-horror';

    if (isHorror) {
      scene.background.setHex(0x0c0308);
      scene.fog.color.setHex(0x14040a);
      scene.fog.near = 6;
      scene.fog.far = 36;
      hemiLight.color.setHex(0x3b1322);
      hemiLight.groundColor.setHex(0x09050a);
      hemiLight.intensity = 0.42;
      sunLight.color.setHex(0x93c5fd);
      sunLight.intensity = 0.28;
      moonMesh.visible = true;
      // Luz vermelha sinistra pulsando e piscando
      const flicker = Math.sin(t * 24) > 0.85 ? 0.4 : 1.0;
      redHorrorLight.intensity = (2.4 + Math.sin(t * 3.5) * 0.6) * flicker;
      streetLampLights.forEach((l, i) => {
        const lampFlicker = i === 1 && Math.sin(t * 19) > 0.72 ? 0.15 : 1.0;
        l.color.setHex(i === 1 ? 0xff3b5c : 0xfde68a);
        l.intensity = 1.6 * lampFlicker;
      });
      houseWindowMats.forEach((m, i) => { m.emissiveIntensity = i % 3 === 0 ? 0.35 : 0.0; });
    } else if (isNight) {
      scene.background.setHex(0x070d1f);
      scene.fog.color.setHex(0x0a132a);
      scene.fog.near = 10;
      scene.fog.far = 48;
      hemiLight.color.setHex(0x334155);
      hemiLight.groundColor.setHex(0x0f172a);
      hemiLight.intensity = 0.45;
      sunLight.color.setHex(0x93c5fd);
      sunLight.intensity = 0.38;
      moonMesh.visible = true;
      redHorrorLight.intensity = 0;
      streetLampLights.forEach((l, i) => {
        const blink = i === 1 && Math.sin(t * 14) > 0.88 ? 0.25 : 1.0;
        l.color.setHex(0xfde68a);
        l.intensity = 1.8 * blink;
      });
      houseWindowMats.forEach((m, i) => { m.emissiveIntensity = i % 2 === 0 ? 0.85 : 0.12; });
    } else {
      // Dia colorido vibrante estilo @poderirvem
      scene.background.setHex(0x7ec8f8);
      scene.fog.color.setHex(0x93d5ff);
      scene.fog.near = 38;
      scene.fog.far = 115;
      hemiLight.color.setHex(0xe0f2fe);
      hemiLight.groundColor.setHex(0x4d7c0f);
      hemiLight.intensity = 0.78;
      sunLight.color.setHex(0xfffbeb);
      sunLight.intensity = 1.1;
      moonMesh.visible = false;
      redHorrorLight.intensity = 0;
      streetLampLights.forEach((l) => { l.intensity = 0; });
      houseWindowMats.forEach((m) => { m.emissiveIntensity = 0; });
    }
  }

  /**
   * Renderiza a cena 3D correspondente ao instante `timeSec` e desenha no canvas 2D principal (1080x1920).
   */
  function draw3DScene(targetCtx, timeSec, storyboard) {
    if (!ensureInitialized()) return false;

    let beat = storyboard && storyboard.length > 0 ? storyboard[storyboard.length - 1] : null;
    if (storyboard) {
      for (const b of storyboard) {
        if (timeSec >= b.start && timeSec < b.end) {
          beat = b;
          break;
        }
      }
    }
    if (!beat) {
      beat = { start: 0, end: 10, env: 'town-day', cam: 'establishing-high', mood: 'neutral', action: 'walk', showEntity: false };
    }

    const localT = Math.max(0, timeSec - beat.start);
    const beatDur = Math.max(1, beat.end - beat.start);
    const p = Math.min(1, localT / beatDur);

    applyAtmosphere(beat.env, timeSec);
    if (giantWallGroup) giantWallGroup.visible = !!beat.showWall;

    // Anima carros na rua
    cars.forEach((c) => {
      const speed = beat.env === 'town-day' ? 7.5 : 4.2;
      const span = 76;
      const offset = ((timeSec * speed) % span);
      c.group.position.z = c.dir > 0 ? -38 + offset : 38 - offset;
    });

    // Anima moradores
    const showCrowd = beat.env === 'town-day';
    townsfolk.forEach((f, idx) => {
      f.char.group.visible = showCrowd;
      if (showCrowd) {
        f.char.group.position.z = f.baseZ + Math.sin(timeSec * 0.55 + idx) * 2.4;
        f.char.group.rotation.y = Math.cos(timeSec * 0.55 + idx) > 0 ? 0 : Math.PI;
        f.char.setMood('happy');
        animateCharacter(f.char, idx === 0 ? 'wave' : 'walk', timeSec, idx * 1.3);
      }
    });

    // Atualiza protagonista na rua
    hero.setMood(beat.mood);
    hero.group.position.set(-5.6, 0.16, 5.5 - p * (beat.action === 'run' ? 5.5 : 2.2));
    hero.group.rotation.y = beat.cam === 'closeup-face' ? 0 : Math.PI;
    animateCharacter(hero, beat.action, timeSec, 0);

    // Atualiza entidade macabra na rua
    entity.group.visible = !!beat.showEntity;
    if (beat.showEntity) {
      entity.group.position.set(-4.8, 0.16, -2.5 + p * 1.1);
      entity.group.rotation.y = 0; // Olhando de frente para o protagonista / câmera
      animateCharacter(entity, 'stare', timeSec, 0.4);
      redHorrorLight.position.set(entity.group.position.x, 4.2, entity.group.position.z + 1.5);
    }

    // Atualiza atores internos do quarto
    if (interiorHero && interiorEntity) {
      interiorHero.setMood(beat.mood);
      animateCharacter(interiorHero, beat.action === 'walk' ? 'look-around' : beat.action, timeSec, 0.2);
      interiorEntity.group.visible = !!beat.showEntity || beat.env === 'interior-horror';
      interiorEntity.group.position.z = beat.env === 'interior-horror' ? -6.3 + p * 0.7 : -7.4;
      animateCharacter(interiorEntity, 'stare', timeSec, 0.7);
      if (phoneScreenMat) {
        phoneScreenMat.color.setHex(beat.phoneGlow ? 0x38bdf8 : 0x0f172a);
      }
    }

    // Posiciona Câmera 3D conforme o plano da cena (com movimento cinematográfico suave!)
    switch (beat.cam) {
      case 'establishing-high':
        // Ângulo aéreo estilo @poderirvem mostrando viaduto, casinhas coloridas e carros
        camera.position.set(-3.2 + p * 2.2, 10.5 - p * 1.2, 12.5 - p * 2.5);
        camera.lookAt(0.5, 2.6, -9.5);
        break;

      case 'street-follow':
        camera.position.set(-1.8, 3.2, hero.group.position.z + 5.8);
        camera.lookAt(hero.group.position.x, 2.2, hero.group.position.z - 2.0);
        break;

      case 'street-night-wide':
        camera.position.set(1.5 - p * 1.4, 3.6, 10.2 - p * 2.2);
        camera.lookAt(-4.8, 2.3, -2.5);
        break;

      case 'over-shoulder':
        camera.position.set(hero.group.position.x + 1.1, 3.1, hero.group.position.z + 2.8);
        camera.lookAt(-4.8, 2.5, -3.5);
        break;

      case 'closeup-face':
        camera.position.set(hero.group.position.x + Math.sin(timeSec * 0.8) * 0.18, 2.55, hero.group.position.z + 2.55 - p * 0.45);
        camera.lookAt(hero.group.position.x, 2.5, hero.group.position.z);
        break;

      case 'horror-reveal':
        // Zoom lento aterrorizante no rosto pálido da entidade sob o poste!
        camera.position.set(
          entity.group.position.x + Math.sin(timeSec * 1.5) * 0.12,
          3.15,
          entity.group.position.z + 4.4 - p * 1.95
        );
        camera.lookAt(entity.group.position.x, 3.1, entity.group.position.z);
        break;

      case 'interior-room':
        camera.position.set(108 + 2.8 - p * 0.8, 3.3, 3.2 - p * 0.6);
        camera.lookAt(108, 2.4, -5.0);
        break;

      case 'interior-closeup':
        camera.position.set(108 - 1.2 + p * 0.5, 2.4, 1.4 - p * 0.4);
        camera.lookAt(108 + 0.1, 2.3, -1.6);
        break;

      case 'interior-window-horror':
        // Zoom dramático na janela do quarto revelando a entidade macabra sorrindo lá fora!
        camera.position.set(108 + 0.3, 3.3, -0.4 - p * 2.4);
        camera.lookAt(108 + 0.15, 3.4, -6.5);
        break;

      default:
        camera.position.set(0, 8, 12);
        camera.lookAt(0, 2, -6);
    }

    renderer.render(scene, camera);
    targetCtx.drawImage(renderer.domElement, 0, 0, WIDTH, HEIGHT);
    return true;
  }

  window.Studio3D = {
    isAvailable: () => typeof window.THREE !== 'undefined',
    buildStoryboard,
    draw3DScene
  };
})();
