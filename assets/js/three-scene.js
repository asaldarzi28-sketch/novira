/* ============================================
   NOVIRA — THREE.JS SCENE
   صحنه ۳بعدی Hero: ذرات + هندسه‌های شناور + نور بنفش نئون
   ============================================ */

const threeScene = {

  init() {
    if (typeof THREE === "undefined") {
      console.warn("Three.js not loaded — fallback to gradient background");
      return;
    }

    this.canvas = document.getElementById("hero-canvas");
    if (!this.canvas) return;

    if (!this.isWebGLAvailable()) {
      console.warn("WebGL not available — fallback to gradient background");
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      console.info("Reduced motion enabled — 3D scene disabled");
      return;
    }

    this.isMobile = window.innerWidth < 768;

    this.setup();
    this.createParticles();
    this.createFloatingObjects();
    this.createLights();
    this.bindEvents();
    this.animate();
  },

  isWebGLAvailable() {
    try {
      const canvas = document.createElement("canvas");
      return !!(window.WebGLRenderingContext &&
                (canvas.getContext("webgl") || canvas.getContext("experimental-webgl")));
    } catch (e) {
      return false;
    }
  },

  setup() {
    const width = this.canvas.clientWidth || window.innerWidth;
    const height = this.canvas.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x07001A, 0.035);

    this.camera = new THREE.PerspectiveCamera(
      60,
      width / height,
      0.1,
      1000
    );
    this.camera.position.z = 12;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: !this.isMobile,
      powerPreference: "high-performance"
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.isMobile ? 1.5 : 2));

    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.mouseX = 0;
    this.mouseY = 0;
    this.targetX = 0;
    this.targetY = 0;

    this.isVisible = true;
    this.clock = new THREE.Clock();
  },

  createParticles() {
    const count = this.isMobile ? 400 : 1200;

    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const colorIce = new THREE.Color(0xB6CCF3);
    const colorNeon = new THREE.Color(0xE736FF);

    for (let i = 0; i < count; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 40;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 30;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 40;

      const isNeon = Math.random() > 0.85;
      const color = isNeon ? colorNeon : colorIce;

      colors[i * 3]     = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.06,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      sizeAttenuation: true,
      depthWrite: false
    });

    this.particles = new THREE.Points(geometry, material);
    this.group.add(this.particles);
  },

  createFloatingObjects() {
    this.floaters = [];

    const neonMat = new THREE.MeshStandardMaterial({
      color: 0xE736FF,
      emissive: 0xE736FF,
      emissiveIntensity: 0.6,
      metalness: 0.9,
      roughness: 0.3,
      transparent: true,
      opacity: 0.95
    });

    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xB6CCF3,
      metalness: 0.5,
      roughness: 0.15,
      transparent: true,
      opacity: 0.15
    });

    const objectCount = this.isMobile ? 3 : 6;

    for (let i = 0; i < objectCount; i++) {
      let geometry;
      const r = Math.random();

      if (r < 0.4) {
        geometry = new THREE.IcosahedronGeometry(0.5 + Math.random() * 0.4, 0);
      } else if (r < 0.7) {
        geometry = new THREE.OctahedronGeometry(0.5 + Math.random() * 0.3, 0);
      } else {
        geometry = new THREE.TorusGeometry(0.5 + Math.random() * 0.3, 0.1, 12, 24);
      }

      const material = Math.random() > 0.5 ? neonMat : glassMat;
      const mesh = new THREE.Mesh(geometry, material);

      mesh.position.set(
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 10 - 3
      );

      mesh.userData = {
        rotationSpeed: {
          x: (Math.random() - 0.5) * 0.01,
          y: (Math.random() - 0.5) * 0.01
        },
        floatSpeed: 0.3 + Math.random() * 0.5,
        floatOffset: Math.random() * Math.PI * 2,
        baseY: mesh.position.y
      };

      this.group.add(mesh);
      this.floaters.push(mesh);
    }
  },

  createLights() {
    const ambient = new THREE.AmbientLight(0x1D0285, 0.7);
    this.scene.add(ambient);

    const key = new THREE.DirectionalLight(0xB6CCF3, 0.8);
    key.position.set(5, 5, 5);
    this.scene.add(key);

    const neon = new THREE.PointLight(0xE736FF, 3, 25);
    neon.position.set(-6, 3, 4);
    this.scene.add(neon);

    const deep = new THREE.PointLight(0x1D0285, 1.5, 25);
    deep.position.set(6, -4, 3);
    this.scene.add(deep);
  },

  bindEvents() {
    window.addEventListener("mousemove", e => {
      this.mouseX = (e.clientX / window.innerWidth) - 0.5;
      this.mouseY = (e.clientY / window.innerHeight) - 0.5;
    }, { passive: true });

    window.addEventListener("resize", () => {
      this.onResize();
    });

    const heroSection = document.getElementById("hero");
    if (heroSection && "IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        entries => {
          entries.forEach(entry => {
            this.isVisible = entry.isIntersecting;
          });
        },
        { threshold: 0.05 }
      );
      observer.observe(heroSection);
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        this.isVisible = false;
      } else {
        this.isVisible = true;
      }
    });
  },

  onResize() {
    if (!this.renderer || !this.camera) return;

    const width = this.canvas.clientWidth || window.innerWidth;
    const height = this.canvas.clientHeight || window.innerHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);

    this.isMobile = window.innerWidth < 768;
  },

  animate() {
    const loop = () => {
      requestAnimationFrame(loop);

      if (!this.isVisible) return;

      const elapsed = this.clock.getElapsedTime();

      this.targetX += (this.mouseX - this.targetX) * 0.04;
      this.targetY += (this.mouseY - this.targetY) * 0.04;

      this.camera.position.x = this.targetX * 2;
      this.camera.position.y = -this.targetY * 1.5;
      this.camera.lookAt(0, 0, 0);

      if (this.particles) {
        this.particles.rotation.y = elapsed * 0.03;
        this.particles.rotation.x = elapsed * 0.01;
      }

      if (this.floaters) {
        this.floaters.forEach(mesh => {
          mesh.rotation.x += mesh.userData.rotationSpeed.x;
          mesh.rotation.y += mesh.userData.rotationSpeed.y;

          mesh.position.y = mesh.userData.baseY +
            Math.sin(elapsed * mesh.userData.floatSpeed + mesh.userData.floatOffset) * 0.6;
        });
      }

      this.renderer.render(this.scene, this.camera);
    };

    loop();
  }

};