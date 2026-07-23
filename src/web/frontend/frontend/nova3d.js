const novaInstances = {};

function initNova3D(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = '';

  const width = container.clientWidth || 150;
  const height = container.clientHeight || 180;

  const instance = {
    scene: new THREE.Scene(),
    camera: new THREE.PerspectiveCamera(45, width / height, 0.1, 1000),
    renderer: new THREE.WebGLRenderer({ alpha: true, antialias: true }),
    robotGroup: new THREE.Group(),
    limbs: {},
    isWalking: false,
    clock: new THREE.Clock(),
    targetRotation: 0,
    currentRotation: 0
  };

  instance.camera.position.set(0, 5, 160);
  instance.renderer.setSize(width, height);
  instance.renderer.setPixelRatio(window.devicePixelRatio);
  instance.renderer.toneMapping = THREE.ACESFilmicToneMapping;
  instance.renderer.toneMappingExposure = 1.1;
  
  instance.renderer.shadowMap.enabled = true;
  instance.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  container.appendChild(instance.renderer.domElement);

  // Premium Studio Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
  instance.scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
  keyLight.position.set(20, 40, 40);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 1024;
  keyLight.shadow.mapSize.height = 1024;
  keyLight.shadow.bias = -0.001;
  instance.scene.add(keyLight);
  
  const fillLight = new THREE.DirectionalLight(0x99ccff, 0.8);
  fillLight.position.set(-30, 10, 20);
  instance.scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xffffff, 1.5);
  rimLight.position.set(0, 15, -50);
  instance.scene.add(rimLight);

  // Materials V4
  const whiteCeramic = new THREE.MeshPhysicalMaterial({
    color: 0xFAFCFF, metalness: 0.1, roughness: 0.1, clearcoat: 1.0, clearcoatRoughness: 0.05
  });
  
  const darkChrome = new THREE.MeshStandardMaterial({
    color: 0x2A323D, metalness: 0.8, roughness: 0.3
  });

  const greyJoint = new THREE.MeshStandardMaterial({
    color: 0x7A8896, metalness: 0.2, roughness: 0.6
  });
  
  const oledGlass = new THREE.MeshPhysicalMaterial({
    color: 0x05070A, metalness: 0.9, roughness: 0.0, clearcoat: 1.0
  });
  
  const cameraLensMat = new THREE.MeshPhysicalMaterial({
    color: 0x081525, metalness: 0.9, roughness: 0.1, transmission: 0.5, clearcoat: 1.0
  });

  const cyanLed = new THREE.MeshBasicMaterial({ color: 0x00F0FF });
  const whiteLed = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const seamLineMat = new THREE.MeshBasicMaterial({ color: 0x112233 });

  // ==== HEAD REDESIGN V4 ====
  const headGroup = new THREE.Group();
  headGroup.position.y = 18;
  
  // Outer Ceramic Shell
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(15, 64, 64), whiteCeramic);
  headMesh.scale.set(1.6, 1.05, 1.2); 
  headMesh.castShadow = true; headMesh.receiveShadow = true;
  headGroup.add(headMesh);

  // Panel Seam Lines (Simulated by intersecting Toruses)
  const createSeam = (radius, scaleX, scaleY, scaleZ, rotX) => {
    const seam = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.15, 16, 100), seamLineMat);
    seam.scale.set(scaleX, scaleY, scaleZ);
    seam.rotation.x = rotX;
    return seam;
  };
  // Top horizontal seam
  const topSeam = createSeam(13.8, 1.6, 1.2, 1.0, Math.PI/2);
  topSeam.position.y = 5.5;
  headGroup.add(topSeam);
  
  // Inner Cyan glow under the seam
  const topSeamGlow = createSeam(13.7, 1.6, 1.2, 1.0, Math.PI/2);
  topSeamGlow.material = cyanLed;
  topSeamGlow.position.y = 5.5;
  headGroup.add(topSeamGlow);

  // ==== EMBEDDED OLED VISOR ====
  const visorGroup = new THREE.Group();
  visorGroup.position.set(0, 1.5, 16.2); // Pushed back slightly
  visorGroup.rotation.x = -0.15; 
  
  // The Visor Glass
  const visorGeo = new THREE.SphereGeometry(8, 64, 64);
  const visorMesh = new THREE.Mesh(visorGeo, oledGlass);
  visorMesh.scale.set(2.4, 1.2, 0.3); // Flatter
  visorGroup.add(visorMesh);

  // Bevel Frame (Simulates the shell wrapping over the visor)
  const visorFrame = new THREE.Mesh(visorGeo, whiteCeramic);
  visorFrame.scale.set(2.5, 1.28, 0.25); // Slightly larger but less Z depth
  visorFrame.position.z = -0.2; // Push frame back to intersect head cleanly
  // A dark inner rim for depth
  const innerRim = new THREE.Mesh(visorGeo, darkChrome);
  innerRim.scale.set(2.45, 1.24, 0.28);
  innerRim.position.z = -0.1;
  
  visorGroup.add(visorFrame, innerRim);
  headGroup.add(visorGroup);

  // ==== AI OPTICAL EYES ====
  const createOpticEye = () => {
    const eyeGroup = new THREE.Group();
    
    // Outer housing
    const baseMesh = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 0.2, 64), darkChrome);
    baseMesh.rotation.x = Math.PI/2;
    
    // Holographic Cyan Ring
    const holoRing = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.2, 32, 64), cyanLed);
    holoRing.position.z = 0.1;
    
    // Camera Lens Iris
    const iris = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 3.2, 0.15, 64), cameraLensMat);
    iris.rotation.x = Math.PI/2;
    iris.position.z = 0.15;
    
    // Glowing Digital Pupil
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(1.2, 32, 32), cyanLed);
    pupil.scale.set(1, 1, 0.2);
    pupil.position.z = 0.2;
    
    // Inner glowing particles (dots)
    for(let i=0; i<6; i++) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), whiteLed);
      dot.position.set(Math.cos(i) * 2, Math.sin(i) * 2, 0.25);
      eyeGroup.add(dot);
    }
    
    // Curved Glass Lens Reflection over everything
    const glassCover = new THREE.Mesh(new THREE.SphereGeometry(4.0, 32, 32, 0, Math.PI*2, 0, Math.PI/4), oledGlass);
    glassCover.position.z = 0.2;
    
    eyeGroup.add(baseMesh, holoRing, iris, pupil, glassCover);
    eyeGroup.scale.set(0.9, 0.9, 0.3); // Flatten to fit on visor
    return eyeGroup;
  };

  const eyeL = createOpticEye();
  eyeL.position.set(-7.5, 0.5, 2.5);
  eyeL.rotation.y = -0.2;
  visorGroup.add(eyeL);

  const eyeR = createOpticEye();
  eyeR.position.set(7.5, 0.5, 2.5);
  eyeR.rotation.y = 0.2;
  visorGroup.add(eyeR);

  // ==== FOREHEAD SENSOR BAR ====
  const sensorBarGroup = new THREE.Group();
  sensorBarGroup.position.set(0, 11, 13);
  sensorBarGroup.rotation.x = -0.5;

  const barBase = new THREE.Mesh(new THREE.SphereGeometry(2, 32, 32), darkChrome);
  barBase.scale.set(2.5, 0.4, 0.2);
  sensorBarGroup.add(barBase);

  // Status light
  const statusLight = new THREE.Mesh(new THREE.SphereGeometry(1.8, 32, 32), cyanLed);
  statusLight.scale.set(1.5, 0.1, 0.25);
  statusLight.position.z = 0.05;
  sensorBarGroup.add(statusLight);

  // Microphones / Cameras (dots)
  const mic1 = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 16), oledGlass);
  mic1.position.set(-3, 0, 0.2);
  const mic2 = mic1.clone();
  mic2.position.set(3, 0, 0.2);
  sensorBarGroup.add(mic1, mic2);

  headGroup.add(sensorBarGroup);

  // ==== SIDE AI SENSOR MODULES (EARS) ====
  const createSensorEar = () => {
    const earGroup = new THREE.Group();
    
    // Bevel base
    const base = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 4.5, 1.0, 64), whiteCeramic);
    // Dark metal layer
    const metalLayer = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 1.2, 64), darkChrome);
    // Cyan energy ring
    const energyRing = new THREE.Mesh(new THREE.TorusGeometry(3.5, 0.3, 32, 64), cyanLed);
    energyRing.rotation.x = Math.PI/2;
    energyRing.position.y = 0.6;
    // Speaker/Microphone grill (dark center plate)
    const grill = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 1.4, 64), oledGlass);
    
    earGroup.add(base, metalLayer, energyRing, grill);
    earGroup.rotation.z = Math.PI / 2;
    return earGroup;
  };

  const earLObj = createSensorEar();
  earLObj.position.set(-23.8, 1.5, 0); 
  headGroup.add(earLObj);

  const earRObj = createSensorEar();
  earRObj.position.set(23.8, 1.5, 0);
  headGroup.add(earRObj);

  // ==== FLEXIBLE SMART ANTENNAS ====
  const createFlexAntenna = () => {
    const antGroup = new THREE.Group();
    
    // Curved stalk (Using a partial Torus)
    const stalkGeo = new THREE.TorusGeometry(6, 0.15, 16, 32, Math.PI/2.5);
    const stalk = new THREE.Mesh(stalkGeo, darkChrome);
    // Position to curve backwards and up
    stalk.position.set(-6, 0, 0);
    
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.8, 32, 32), cyanLed);
    // Position at the end of the torus arc
    const angle = Math.PI/2.5;
    bulb.position.set(Math.cos(angle)*6 - 6, Math.sin(angle)*6, 0);
    
    antGroup.add(stalk, bulb);
    return antGroup;
  };
  
  const antL = createFlexAntenna();
  antL.position.set(-9, 13, -3);
  antL.rotation.y = Math.PI/2; // Curve backwards
  antL.rotation.z = 0.2;
  headGroup.add(antL);

  const antR = createFlexAntenna();
  antR.position.set(9, 13, -3);
  antR.rotation.y = Math.PI/2;
  antR.rotation.z = -0.2;
  headGroup.add(antR);

  // ==== BACK HEAD PROCESSOR PANEL ====
  const backPanelGroup = new THREE.Group();
  backPanelGroup.position.set(0, 0, -16.5);
  backPanelGroup.rotation.y = Math.PI;

  // CPU Cover
  const cpuCover = new THREE.Mesh(new THREE.SphereGeometry(6, 64, 64), darkChrome);
  cpuCover.scale.set(1.5, 1.0, 0.2);
  backPanelGroup.add(cpuCover);
  
  // Cooling Vents
  for(let i=0; i<3; i++) {
    const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 8, 16), oledGlass);
    vent.rotation.z = Math.PI/2;
    vent.position.set(0, 2 - (i*1.5), 1.0);
    backPanelGroup.add(vent);
  }
  
  // Indicator LED
  const indLed = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 16), cyanLed);
  indLed.position.set(0, -3.5, 1.0);
  indLed.scale.set(1, 1, 0.2);
  backPanelGroup.add(indLed);

  headGroup.add(backPanelGroup);

  instance.robotGroup.add(headGroup);

  // ==== NECK ====
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 3, 32), darkChrome);
  neck.position.y = 2.5;
  instance.robotGroup.add(neck);

  // ==== TORSO & BELLY PANEL (CUTE STYLE) ====
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = -5;
  
  const bodyMesh = new THREE.Mesh(new THREE.SphereGeometry(11, 64, 64), whiteCeramic);
  bodyMesh.scale.set(1.1, 1.0, 1.05);
  bodyMesh.castShadow = true; bodyMesh.receiveShadow = true;
  torsoGroup.add(bodyMesh);

  // Belly Panel 
  const bellyGroup = new THREE.Group();
  bellyGroup.position.set(0, -2.5, 10.5);
  bellyGroup.rotation.x = 0.15;

  const bellyPanel = new THREE.Mesh(new THREE.SphereGeometry(4, 32, 32), greyJoint);
  bellyPanel.scale.set(1.8, 0.8, 0.3); 
  bellyGroup.add(bellyPanel);

  for(let i=0; i<4; i++) {
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.5, 16), darkChrome);
    dot.rotation.x = Math.PI/2;
    dot.position.set(-2.25 + (i * 1.5), 0, 1.0);
    bellyGroup.add(dot);
  }
  torsoGroup.add(bellyGroup);
  instance.robotGroup.add(torsoGroup);

  // ==== LIMBS (CUTE STYLE) ====
  const createArm = (isLeft) => {
    const arm = new THREE.Group();
    const sign = isLeft ? -1 : 1;
    arm.position.set(sign * 12.5, 1, 0);
    
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(2.5, 32, 32), greyJoint);
    arm.add(shoulder);

    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.0, 5, 32), whiteCeramic);
    upperArm.position.y = -3.5;
    upperArm.castShadow = true;
    arm.add(upperArm);
    
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(2.0, 32, 32), greyJoint);
    elbow.position.y = -6.5;
    arm.add(elbow);
    
    const forearmGeo = new THREE.CylinderGeometry(2.0, 3.2, 6, 32);
    forearmGeo.translate(0, -3, 0);
    const forearm = new THREE.Mesh(forearmGeo, whiteCeramic);
    forearm.position.y = -6.5;
    forearm.castShadow = true;
    
    const handGroup = new THREE.Group();
    handGroup.position.y = -6.5;
    
    const palm = new THREE.Mesh(new THREE.SphereGeometry(3.0, 32, 32), whiteCeramic);
    palm.scale.set(1, 0.6, 1);
    handGroup.add(palm);
    
    const fGeo = new THREE.SphereGeometry(0.8, 16, 16);
    
    const f1 = new THREE.Mesh(fGeo, greyJoint); f1.scale.set(0.9, 2.0, 0.9); f1.position.set(-1.5, -2.0, 1.2); f1.rotation.x = -0.1;
    const f2 = new THREE.Mesh(fGeo, greyJoint); f2.scale.set(0.9, 2.2, 0.9); f2.position.set(0, -2.5, 1.5); f2.rotation.x = -0.1;
    const f3 = new THREE.Mesh(fGeo, greyJoint); f3.scale.set(0.9, 2.0, 0.9); f3.position.set(1.5, -2.0, 1.2); f3.rotation.x = -0.1;
    const thumb = new THREE.Mesh(fGeo, greyJoint); thumb.scale.set(1.0, 2.0, 1.0); thumb.position.set(sign*2.5, -0.5, 1.5); thumb.rotation.z = sign*-0.6; thumb.rotation.x = -0.3;
    
    handGroup.add(f1, f2, f3, thumb);
    
    if (isLeft) {
      arm.rotation.z = -2.5; 
      arm.rotation.x = 0.5;
      forearm.rotation.z = -0.5;
    } else {
      arm.rotation.z = 0.3;
      arm.rotation.x = -0.2;
    }

    forearm.add(handGroup);
    arm.add(forearm);
    return arm;
  };

  instance.limbs.armL = createArm(true);
  instance.robotGroup.add(instance.limbs.armL);
  instance.limbs.armR = createArm(false);
  instance.robotGroup.add(instance.limbs.armR);

  const createLeg = (isLeft) => {
    const leg = new THREE.Group();
    const sign = isLeft ? -1 : 1;
    leg.position.set(sign * 6.5, -13, 0);
    
    const hip = new THREE.Mesh(new THREE.SphereGeometry(3.0, 32, 32), greyJoint);
    leg.add(hip);
    
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 2.5, 5, 32), whiteCeramic);
    thigh.position.y = -3;
    thigh.castShadow = true;
    leg.add(thigh);
    
    const knee = new THREE.Mesh(new THREE.SphereGeometry(2.5, 32, 32), greyJoint);
    knee.position.y = -6;
    leg.add(knee);
    
    const footGroup = new THREE.Group();
    footGroup.position.set(0, -11, 2.5);
    
    const footGeo = new THREE.SphereGeometry(5.0, 64, 64);
    const footMesh = new THREE.Mesh(footGeo, whiteCeramic);
    footMesh.scale.set(1.1, 0.8, 1.3); 
    footMesh.castShadow = true;
    
    const soleGeo = new THREE.SphereGeometry(5.1, 64, 64);
    const soleMesh = new THREE.Mesh(soleGeo, cyanLed);
    soleMesh.scale.set(1.08, 0.1, 1.28);
    soleMesh.position.y = -2.8;
    
    footGroup.add(footMesh, soleMesh);
    leg.add(footGroup);
    return leg;
  };

  instance.limbs.legL = createLeg(true);
  instance.robotGroup.add(instance.limbs.legL);
  instance.limbs.legR = createLeg(false);
  instance.robotGroup.add(instance.limbs.legR);

  // Assembly
  instance.scene.add(instance.robotGroup);
  instance.robotGroup.position.y = 8;
  instance.robotGroup.scale.set(0.72, 0.72, 0.72); 

  const resizeObserver = new ResizeObserver(() => {
    if(!container.clientWidth || !container.clientHeight) return;
    instance.camera.aspect = container.clientWidth / container.clientHeight;
    instance.camera.updateProjectionMatrix();
    instance.renderer.setSize(container.clientWidth, container.clientHeight);
  });
  resizeObserver.observe(container);

  novaInstances[containerId] = instance;

  function animate() {
    requestAnimationFrame(animate);
    const time = instance.clock.getElapsedTime();

    instance.currentRotation += (instance.targetRotation - instance.currentRotation) * 0.1;
    instance.robotGroup.rotation.y = instance.currentRotation;
    
    const lean = (instance.targetRotation - instance.currentRotation) * 0.5;
    instance.robotGroup.rotation.z = -lean * 0.5;
    instance.robotGroup.rotation.x = Math.abs(lean) * 0.3;

    if (instance.isWalking) {
      const walkCycle = time * 12;
      instance.robotGroup.position.y = 8 + Math.sin(walkCycle * 2) * 1.5;
      
      instance.limbs.armL.rotation.z = -0.5;
      instance.limbs.armL.rotation.x = Math.sin(walkCycle) * 0.8;
      instance.limbs.armR.rotation.x = Math.sin(walkCycle + Math.PI) * 0.8;
      
      instance.limbs.legL.rotation.x = Math.sin(walkCycle + Math.PI) * 0.6;
      instance.limbs.legR.rotation.x = Math.sin(walkCycle) * 0.6;
      
      headGroup.rotation.y = Math.sin(walkCycle) * 0.1;
    } else {
      instance.robotGroup.position.y = 8 + Math.sin(time * 2.5) * 1.2;
      
      instance.limbs.armL.rotation.z += (-2.5 - instance.limbs.armL.rotation.z) * 0.1;
      instance.limbs.armL.rotation.x += (0.5 - instance.limbs.armL.rotation.x) * 0.1;
      instance.limbs.armR.rotation.x += (-0.2 - instance.limbs.armR.rotation.x) * 0.1;
      instance.limbs.legL.rotation.x += (0 - instance.limbs.legL.rotation.x) * 0.1;
      instance.limbs.legR.rotation.x += (0 - instance.limbs.legR.rotation.x) * 0.1;
      
      headGroup.rotation.y = Math.sin(time * 1.5) * 0.05;
      headGroup.rotation.z = Math.sin(time * 2.0) * 0.02;
    }

    instance.renderer.render(instance.scene, instance.camera);
  }
  
  animate();
}

function setNova3DWalk(isWalking) {
  for(let id in novaInstances) {
    novaInstances[id].isWalking = isWalking;
  }
}

function setNova3DLook(directionStr) {
  for(let id in novaInstances) {
    let tr = 0;
    if (directionStr === 'left') tr = -Math.PI / 2.5;
    else if (directionStr === 'right') tr = Math.PI / 2.5;
    novaInstances[id].targetRotation = tr;
  }
}
