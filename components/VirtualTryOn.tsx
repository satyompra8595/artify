import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, FaceLandmarker } from '@mediapipe/tasks-vision';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ProductCategory } from '../types';
// @ts-ignore
import './VirtualTryOn.css';

interface VirtualTryOnProps {
  modelUrl: string;
  category: string;
}

// --- Kalman Filter Class ---
class KalmanFilter {
  private R: number; // Measurement Noise
  private Q: number; // Process Noise
  private A: number;
  private B: number;
  private C: number;
  private x: number;
  private p: number;

  constructor(R = 0.1, Q = 0.1, A = 1, B = 0, C = 1) {
    this.R = R;
    this.Q = Q;
    this.A = A;
    this.B = B;
    this.C = C;
    this.x = NaN;
    this.p = NaN;
  }

  filter(measurement: number): number {
    if (isNaN(this.x)) {
      this.x = (1 / this.C) * measurement;
      this.p = (1 / this.C) * this.R * (1 / this.C);
    } else {
      const predX = this.A * this.x + this.B * 0;
      const predP = this.A * this.p * this.A + this.Q;
      const K = predP * this.C * (1 / (this.C * predP * this.C + this.R));
      this.x = predX + K * (measurement - this.C * predX);
      this.p = (1 - K * this.C) * predP;
    }
    return this.x;
  }
}

const VirtualTryOn: React.FC<VirtualTryOnProps> = ({ modelUrl, category }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // State for UI feedback
  const [cameraLoading, setCameraLoading] = useState(true);
  const [arReady, setArReady] = useState(false);
  const [permissionError, setPermissionError] = useState(false);

  // Refs for logic
  const faceLandmarkerRef = useRef<FaceLandmarker | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const modelRef = useRef<THREE.Object3D | null>(null);
  const requestRef = useRef<number>(0);
  const lastVideoTimeRef = useRef<number>(-1);
  const prevQuatRef = useRef<THREE.Quaternion>(new THREE.Quaternion());

  // Sync props to refs to avoid stale closures in the render loop
  const categoryRef = useRef(category);
  const modelUrlRef = useRef(modelUrl);

  const filtersRef = useRef({
    posX: new KalmanFilter(0.08, 0.02),
    posY: new KalmanFilter(0.08, 0.02),
    posZ: new KalmanFilter(0.08, 0.02),
    quatX: new KalmanFilter(0.15, 0.05),
    quatY: new KalmanFilter(0.15, 0.05),
    quatZ: new KalmanFilter(0.15, 0.05),
    quatW: new KalmanFilter(0.15, 0.05),
    scale: new KalmanFilter(0.2, 0.005)
  });

  const L_EYE_OUTER = 33;
  const R_EYE_OUTER = 263;
  const NOSE_BRIDGE = 168;
  const TOP_HEAD = 10;
  const CHIN = 152;
  const L_EAR_LOBE = 132;
  const L_NOSTRIL = 279;
  const SEPTUM = 2;

  // 1. Sync Props
  useEffect(() => {
    categoryRef.current = category;
    modelUrlRef.current = modelUrl;
  }, [category, modelUrl]);

  // 2. Main Initialization (Runs Once)
  useEffect(() => {
    let mounted = true;
    let videoStream: MediaStream | null = null;

    const initSystem = async () => {
      if (!containerRef.current || !videoRef.current || !canvasRef.current) return;

      // A. Initialize Three.js
      const scene = new THREE.Scene();
      sceneRef.current = scene;

      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;
      const aspect = width / height;

      const camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 1000);
      camera.position.set(0, 0, 20);
      cameraRef.current = camera;

      const renderer = new THREE.WebGLRenderer({
        canvas: canvasRef.current,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      rendererRef.current = renderer;

      const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
      scene.add(ambientLight);
      const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
      dirLight.position.set(5, 10, 7.5);
      scene.add(dirLight);

      // B. Start Camera (Priority for UX - Show feed immediately)
      try {
        videoStream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                width: { ideal: 1280 }, 
                height: { ideal: 720 },
                facingMode: 'user'
            } 
        });
        
        if (mounted && videoRef.current) {
            videoRef.current.srcObject = videoStream;
            videoRef.current.onloadeddata = () => {
                if(mounted) setCameraLoading(false);
                videoRef.current?.play().catch(() => console.log("Autoplay blocked"));
            };
        }
      } catch (err) {
        console.error("Camera permission denied:", err);
        if (mounted) {
            setPermissionError(true);
            setCameraLoading(false);
        }
        return;
      }

      // C. Initialize MediaPipe (Async Background Loading)
      try {
        // Use 'latest' to match the package version better and ensure compatibility
        const filesetResolver = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );
        
        if (!mounted) return;

        // Simplified initialization: Let MediaPipe choose the best delegate
        // This avoids forcing GPU which can hang on some systems, causing the XNNPACK log halt.
        faceLandmarkerRef.current = await FaceLandmarker.createFromOptions(filesetResolver, {
            baseOptions: {
                modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
                delegate: "GPU" // Hint GPU, but fallback internally usually works better with latest libs
            },
            outputFaceBlendshapes: false,
            outputFacialTransformationMatrixes: false,
            runningMode: "VIDEO",
            numFaces: 1,
            minFaceDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5
        });

        if (mounted) {
            setArReady(true);
            // Start loop
            predictWebcam();
        }
      } catch (error) {
        console.error("Error initializing MediaPipe:", error);
        // Try CPU fallback explicitly if first attempt crashes
         try {
             if (!mounted) return;
             const filesetResolver = await FilesetResolver.forVisionTasks(
                "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
             );
             faceLandmarkerRef.current = await FaceLandmarker.createFromOptions(filesetResolver, {
                baseOptions: {
                    modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
                },
                runningMode: "VIDEO",
                numFaces: 1
            });
            if (mounted) {
                setArReady(true);
                predictWebcam();
            }
         } catch (e) {
             console.error("Fatal MediaPipe error", e);
         }
      }
    };

    initSystem();

    return () => {
      mounted = false;
      if (videoStream) videoStream.getTracks().forEach(track => track.stop());
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      if (faceLandmarkerRef.current) {
          faceLandmarkerRef.current.close();
          faceLandmarkerRef.current = null;
      }
    };
  }, []);

  // 3. Model Loading Effect (Runs when product changes)
  useEffect(() => {
    if (!sceneRef.current) return;
    loadModel(sceneRef.current, modelUrl, category);
  }, [modelUrl, category]);

  const loadModel = (scene: THREE.Scene, url: string, type: string) => {
    if (modelRef.current) {
        scene.remove(modelRef.current);
        modelRef.current = null;
    }

    if (!url || url.trim() === "") {
        createFallbackGeometry(type, scene);
        return;
    }

    const loader = new GLTFLoader();
    loader.load(
      url,
      (gltf) => {
          // Normalize model size
          const box = new THREE.Box3().setFromObject(gltf.scene);
          const size = box.getSize(new THREE.Vector3());
          const center = box.getCenter(new THREE.Vector3());
          
          gltf.scene.position.sub(center); // Center at 0,0,0

          const maxDim = Math.max(size.x, size.y, size.z) || 1;
          const scaleFactor = 1.0 / maxDim; // Normalize to ~1 unit
          gltf.scene.scale.set(scaleFactor, scaleFactor, scaleFactor);

          const group = new THREE.Group();
          group.add(gltf.scene);
          
          modelRef.current = group;
          modelRef.current.visible = false;
          scene.add(modelRef.current);
      },
      undefined,
      (error) => {
          console.warn(`Failed to load 3D model (${url}). Using fallback.`);
          createFallbackGeometry(type, scene);
      }
    );
  };

  const createFallbackGeometry = (type: string, scene: THREE.Scene) => {
    const group = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.8, roughness: 0.2 });
    const lensMat = new THREE.MeshPhysicalMaterial({ color: 0x222222, transmission: 0.5, opacity: 0.7, transparent: true, roughness: 0.0 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xFFD700, metalness: 1.0, roughness: 0.3 });

    if (type.includes('glasses') || type === ProductCategory.SUNGLASSES || type === ProductCategory.READING_GLASSES) {
         const rimL = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 16, 32), frameMat);
         rimL.position.set(-0.22, 0, 0);
         const rimR = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 16, 32), frameMat);
         rimR.position.set(0.22, 0, 0);
         const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.15, 8), frameMat);
         bridge.rotation.z = Math.PI / 2;
         
         const lensL = new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), lensMat);
         lensL.position.set(-0.22, 0, 0.01);
         const lensR = new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), lensMat);
         lensR.position.set(0.22, 0, 0.01);
         group.add(rimL, rimR, bridge, lensL, lensR);
    } else if (type.includes('hat')) {
         const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.02, 32), frameMat);
         const top = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.4, 32), frameMat);
         top.position.y = 0.2;
         group.add(brim, top);
    } else if (type.includes('earring')) {
         const ball = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 16), goldMat);
         group.add(ball);
    } else if (type.includes('nose')) {
         const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.05, 16, 32), goldMat);
         ring.rotation.y = Math.PI / 2;
         group.add(ring);
    } else {
         group.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), frameMat));
    }

    // Normalize fallback
    const box = new THREE.Box3().setFromObject(group);
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scaleFactor = 1.0 / maxDim;
    group.scale.set(scaleFactor, scaleFactor, scaleFactor);

    modelRef.current = group;
    modelRef.current.visible = false;
    scene.add(group);
  };

  const predictWebcam = () => {
    requestRef.current = requestAnimationFrame(predictWebcam);

    if (!videoRef.current || !faceLandmarkerRef.current || !cameraRef.current || !sceneRef.current) {
         return;
    }

    const video = videoRef.current;

    // Ensure video is actually playing
    if (video.paused && video.readyState >= 2) {
         video.play().catch(() => {});
    }

    if (video.readyState >= 2 && !video.paused && !video.ended && video.videoWidth > 0) {
         try {
             const startTimeMs = performance.now();
             if (video.currentTime !== lastVideoTimeRef.current) {
                lastVideoTimeRef.current = video.currentTime;
                
                const result = faceLandmarkerRef.current.detectForVideo(video, startTimeMs);
                
                if (result.faceLandmarks && result.faceLandmarks.length > 0 && modelRef.current) {
                    modelRef.current.visible = true;
                    updateModelTransform(result.faceLandmarks[0]);
                } else if (modelRef.current) {
                     // Keeping visible to prevent flickering on lost frames
                }
             }
             rendererRef.current?.render(sceneRef.current, cameraRef.current);
         } catch (e) {
             console.error("Render loop error:", e);
         }
    }
  };

  const updateModelTransform = (landmarks: any[]) => {
    if (!modelRef.current || !cameraRef.current || !containerRef.current || !videoRef.current) return;

    const video = videoRef.current;
    const container = containerRef.current;
    const camera = cameraRef.current;
    const filters = filtersRef.current;
    
    // Use Refs for current category/url to avoid stale closures
    const currentCategory = categoryRef.current;
    const currentUrl = modelUrlRef.current;

    // 1. Viewport Math
    const dist = camera.position.z; 
    const vFOV = THREE.MathUtils.degToRad(camera.fov);
    const vHeight = 2 * Math.tan(vFOV / 2) * dist;
    const vWidth = vHeight * (container.clientWidth / container.clientHeight);

    const videoScale = Math.max(container.clientWidth / video.videoWidth, container.clientHeight / video.videoHeight);
    const renderedWidth = video.videoWidth * videoScale;
    const renderedHeight = video.videoHeight * videoScale;
    const startX = (container.clientWidth - renderedWidth) / 2;
    const startY = (container.clientHeight - renderedHeight) / 2;

    const mapToWorld = (idx: number) => {
        const l = landmarks[idx];
        const cPx = startX + (l.x * video.videoWidth * videoScale);
        const cPy = startY + (l.y * video.videoHeight * videoScale);
        const ndcX = (cPx / container.clientWidth) * 2 - 1;
        const ndcY = -(cPy / container.clientHeight) * 2 + 1; 
        const x = ndcX * (vWidth / 2);
        const y = ndcY * (vHeight / 2);
        const z = -l.z * vWidth; 
        return new THREE.Vector3(x, y, z);
    };

    const pLeftEye = mapToWorld(L_EYE_OUTER);
    const pRightEye = mapToWorld(R_EYE_OUTER);
    const pNoseBridge = mapToWorld(NOSE_BRIDGE);
    const pTopHead = mapToWorld(TOP_HEAD);
    const pChin = mapToWorld(CHIN);

    // 2. Orientation
    const vecX = new THREE.Vector3().subVectors(pLeftEye, pRightEye).normalize(); 
    const vecYRaw = new THREE.Vector3().subVectors(pTopHead, pChin).normalize();
    const vecZ = new THREE.Vector3().crossVectors(vecX, vecYRaw).normalize();
    const vecY = new THREE.Vector3().crossVectors(vecZ, vecX).normalize();
    
    const rotationMatrix = new THREE.Matrix4().makeBasis(vecX, vecY, vecZ);
    const targetQuaternion = new THREE.Quaternion().setFromRotationMatrix(rotationMatrix);
    
    if (prevQuatRef.current.dot(targetQuaternion) < 0) {
        targetQuaternion.x *= -1;
        targetQuaternion.y *= -1;
        targetQuaternion.z *= -1;
        targetQuaternion.w *= -1;
    }
    prevQuatRef.current.copy(targetQuaternion);

    const smoothQ = new THREE.Quaternion(
      filters.quatX.filter(targetQuaternion.x),
      filters.quatY.filter(targetQuaternion.y),
      filters.quatZ.filter(targetQuaternion.z),
      filters.quatW.filter(targetQuaternion.w)
    );
    smoothQ.normalize();
    modelRef.current.quaternion.copy(smoothQ);

    // 3. Position & Scale
    const eyeDist = pLeftEye.distanceTo(pRightEye);
    let position = new THREE.Vector3();
    let scale = 1.0;

    if (currentCategory.includes('glasses') || currentCategory === ProductCategory.SUNGLASSES || currentCategory === ProductCategory.READING_GLASSES) {
        position.copy(pNoseBridge);
        position.add(vecZ.clone().multiplyScalar(eyeDist * 0.4)); 
        position.add(vecY.clone().multiplyScalar(-eyeDist * 0.1)); 
        scale = eyeDist * 2.2; 
    } 
    else if (currentCategory.includes('hat')) {
        position.copy(pTopHead);
        scale = eyeDist * 5.2; 
        position.add(vecY.clone().multiplyScalar(eyeDist * 0.6)); 
        position.add(vecZ.clone().multiplyScalar(-eyeDist * 0.8));
        const tilt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -0.25);
        modelRef.current.quaternion.multiply(tilt);
    }
    else if (currentCategory.includes('earring')) {
        const pLobe = mapToWorld(L_EAR_LOBE);
        position.copy(pLobe);
        const isHoop = currentUrl.toLowerCase().includes('hoop');
        if (isHoop) {
            scale = eyeDist * 0.4; 
            position.add(vecY.clone().multiplyScalar(-eyeDist * 0.25)); 
        } else {
            scale = eyeDist * 0.15;
            position.add(vecZ.clone().multiplyScalar(eyeDist * 0.05));
        }
    }
    else if (currentCategory === ProductCategory.NOSE_RING || currentCategory.includes('nose')) {
        const isSeptum = currentUrl.toLowerCase().includes('septum') || 
                         currentUrl.toLowerCase().includes('nose_ring') || 
                         !currentUrl.toLowerCase().includes('stud');
        if (isSeptum) {
            const pSeptum = mapToWorld(SEPTUM);
            position.copy(pSeptum);
            position.add(vecY.clone().multiplyScalar(-eyeDist * 0.15)); 
            position.add(vecZ.clone().multiplyScalar(-eyeDist * 0.05));
            scale = eyeDist * 0.2; 
        } else {
            const pNostril = mapToWorld(L_NOSTRIL);
            position.copy(pNostril);
            const flareRot = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -0.5);
            modelRef.current.quaternion.multiply(flareRot);
            position.add(vecZ.clone().multiplyScalar(eyeDist * 0.02)); 
            scale = eyeDist * 0.08; 
        }
    }

    const smoothPos = new THREE.Vector3(
      filters.posX.filter(position.x),
      filters.posY.filter(position.y),
      filters.posZ.filter(position.z)
    );
    const smoothScale = filters.scale.filter(scale);

    modelRef.current.position.copy(smoothPos);
    modelRef.current.scale.set(smoothScale, smoothScale, smoothScale);
  };

  return (
    <div ref={containerRef} className="w-full h-full bg-gray-900 overflow-hidden relative">
      {cameraLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center z-20 bg-gray-900/90 text-white backdrop-blur-sm transition-opacity duration-500">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t-transparent mb-4"></div>
          <p className="font-medium">Starting Camera...</p>
        </div>
      )}
      
      {permissionError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center z-20 bg-gray-800 text-white p-6 text-center">
            <p className="text-red-400 text-xl font-bold mb-2">Camera Access Required</p>
            <p className="text-gray-300">Please enable camera permissions.</p>
        </div>
      )}
      
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`absolute top-0 left-0 w-full h-full object-cover transition-opacity duration-500 scale-x-[-1] ${cameraLoading ? 'opacity-0' : 'opacity-100'}`}
      />

      <canvas 
        ref={canvasRef} 
        className="absolute top-0 left-0 w-full h-full pointer-events-none"
        style={{ transform: 'scaleX(-1)' }}
      />
      
      {!cameraLoading && !permissionError && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 backdrop-blur-md px-4 py-2 rounded-full text-white text-xs font-medium flex items-center gap-2 animate-fade-in">
           <div className={`w-2 h-2 rounded-full animate-pulse ${arReady ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
           {arReady ? 'Face Tracking Active' : 'Loading AI Model...'}
        </div>
      )}
    </div>
  );
};

export default VirtualTryOn;