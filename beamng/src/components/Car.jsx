import { useRef, useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useBox, useRaycastVehicle } from '@react-three/cannon';
import * as THREE from 'three';
import { Wheel } from './Wheel';

export function Car({ getInput, onBoostChange, onLapComplete, params, onReset }) {
  const { gl } = useThree();
  const chassisRef = useRef(null);
  const wheels = [
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
  ];

  const paramsRef = useRef(params);
  useEffect(() => {
    paramsRef.current = params;
  }, [params]);

  const lapCooldown = useRef(0);

  const wheelInfo = {
    radius: 0.35,
    directionLocal: [0, -1, 0],
    suspensionStiffness: 40,
    suspensionRestLength: 0.3,
    frictionSlip: 1.5,
    dampingRelaxation: 5,
    dampingCompression: 5,
    maxSuspensionForce: 100000,
    maxSuspensionTravel: 0.3,
    rollInfluence: 0.01,
    axleLocal: [-1, 0, 0],
    customSlidingRotationalSpeed: -30,
    useCustomSlidingRotationalSpeed: true,
  };

  const wheelInfos = [
    { ...wheelInfo, chassisConnectionPointLocal: [-0.9, -0.1, 1.4], isFrontWheel: true },
    { ...wheelInfo, chassisConnectionPointLocal: [0.9, -0.1, 1.4], isFrontWheel: true },
    { ...wheelInfo, chassisConnectionPointLocal: [-0.9, -0.1, -1.4], isFrontWheel: false },
    { ...wheelInfo, chassisConnectionPointLocal: [0.9, -0.1, -1.4], isFrontWheel: false },
  ];

  const [chassisBody, chassisApi] = useBox(() => ({
    mass: 500,
    position: [0, 5, 0],
    rotation: [0, Math.PI, 0],
    args: [2, 0.8, 4],
    allowSleep: false,
    angularDamping: 0.5,
    linearDamping: 0.1,
    material: { friction: 0.3, restitution: 0 },
  }), chassisRef);

  const [vehicle, vehicleApi] = useRaycastVehicle(
    () => ({
      chassisBody,
      wheelInfos,
      wheels,
    }),
    useRef(null),
  );

  useEffect(() => {
    const unsub = chassisApi.velocity.subscribe(() => {});
    return unsub;
  }, [chassisApi]);

  useEffect(() => {
    chassisApi.wakeUp();
  }, [chassisApi]);

  const cameraRotation = useRef({ yaw: 0, pitch: 0 });
  const isDragging = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });

  const smoothPos = useRef(new THREE.Vector3(0, 5, 0));
  const smoothQuat = useRef(new THREE.Quaternion(0, 1, 0, 0));
  const smoothCameraPos = useRef(new THREE.Vector3(0, 10, 20));
  const smoothLookTarget = useRef(new THREE.Vector3(0, 5, 0));

  const physicsPosition = useRef([0, 5, 0]);
  const physicsQuaternion = useRef([0, 1, 0, 0]);

  useEffect(() => {
    const canvas = gl.domElement;

    const onMouseDown = (e) => {
      if (e.button === 0) {
        isDragging.current = true;
        lastMousePos.current = { x: e.clientX, y: e.clientY };
      }
    };

    const onMouseMove = (e) => {
      if (isDragging.current) {
        const dx = e.clientX - lastMousePos.current.x;
        const dy = e.clientY - lastMousePos.current.y;

        const sensitivity = 0.005;
        cameraRotation.current.yaw -= dx * sensitivity;
        cameraRotation.current.pitch += dy * sensitivity;

        const minPitch = -30 * (Math.PI / 180);
        const maxPitch = 60 * (Math.PI / 180);
        cameraRotation.current.pitch = Math.max(minPitch, Math.min(maxPitch, cameraRotation.current.pitch));

        lastMousePos.current = { x: e.clientX, y: e.clientY };
      }
    };

    const onMouseUp = () => {
      isDragging.current = false;
    };

    canvas.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    return () => {
      canvas.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [gl.domElement]);

  const boostEnergy = useRef(100);
  const frameCount = useRef(0);

  const carGeometry = useMemo(() => {
    return new THREE.BoxGeometry(2, 0.8, 4, 1, 1, 1);
  }, []);

  useEffect(() => {
    return () => {
      carGeometry.dispose();
    };
  }, [carGeometry]);

  useEffect(() => {
    const unsubPos = chassisApi.position.subscribe((p) => {
      physicsPosition.current = p;
    });

    const unsubQuat = chassisApi.quaternion.subscribe((q) => {
      physicsQuaternion.current = q;
    });

    chassisApi.wakeUp();

    return () => {
      unsubPos();
      unsubQuat();
    };
  }, [chassisApi]);

  useEffect(() => {
    if (onReset && chassisApi) {
      chassisApi.position.set(0, 5, 0);
      chassisApi.velocity.set(0, 0, 0);
      chassisApi.rotation.set(0, Math.PI, 0);
      chassisApi.angularVelocity.set(0, 0, 0);
      smoothPos.current.set(0, 5, 0);
      smoothQuat.current.set(0, 1, 0, 0);
      smoothCameraPos.current.set(0, 10, 20);
    }
  }, [onReset, chassisApi]);

  useFrame((state, delta) => {
    frameCount.current++;

    const input = getInput();
    const currentParams = paramsRef.current;

    const { throttle, steering, boost } = input;

    const maxForce = currentParams.acceleration * 150;
    const engineForce = -throttle * maxForce;
    vehicleApi.applyEngineForce(engineForce, 2);
    vehicleApi.applyEngineForce(engineForce, 3);

    const maxSteer = 0.5;
    const steerValue = -steering * maxSteer;
    vehicleApi.setSteeringValue(steerValue, 0);
    vehicleApi.setSteeringValue(steerValue, 1);

    const boosting = boost && boostEnergy.current > 0;
    if (boosting) {
      boostEnergy.current = Math.max(0, boostEnergy.current - delta * 20);
      const boostForce = currentParams.acceleration * 100;
      vehicleApi.applyEngineForce(boostForce, 2);
      vehicleApi.applyEngineForce(boostForce, 3);
    } else {
      boostEnergy.current = Math.min(100, boostEnergy.current + delta * 10);
    }

    if (throttle === 0 && !boost) {
      vehicleApi.setBrake(10, 0);
      vehicleApi.setBrake(10, 1);
      vehicleApi.setBrake(10, 2);
      vehicleApi.setBrake(10, 3);
    } else {
      vehicleApi.setBrake(0, 0);
      vehicleApi.setBrake(0, 1);
      vehicleApi.setBrake(0, 2);
      vehicleApi.setBrake(0, 3);
    }

    smoothPos.current.lerp(new THREE.Vector3(...physicsPosition.current), 0.2);
    smoothQuat.current.slerp(new THREE.Quaternion(...physicsQuaternion.current), 0.2);

    const cameraOffset = new THREE.Vector3(0, 4, -10);
    cameraOffset.applyAxisAngle(new THREE.Vector3(1, 0, 0), cameraRotation.current.pitch);
    cameraOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), cameraRotation.current.yaw);
    cameraOffset.applyQuaternion(smoothQuat.current);

    const targetCameraPos = smoothPos.current.clone().add(cameraOffset);
    smoothCameraPos.current.lerp(targetCameraPos, 0.1);
    state.camera.position.copy(smoothCameraPos.current);

    smoothLookTarget.current.lerp(smoothPos.current, 0.2);
    state.camera.lookAt(smoothLookTarget.current);

    const speed = 0;

    onBoostChange(boosting, boostEnergy.current, speed, 0);

    const pos = physicsPosition.current;
    if (pos[2] > 48 && pos[2] < 52 && lapCooldown.current <= 0) {
      if (onLapComplete) onLapComplete();
      lapCooldown.current = 2.0;
    }
    if (lapCooldown.current > 0) lapCooldown.current -= delta;
  });

  return (
    <group ref={vehicle}>
      <group ref={chassisRef}>
        <mesh position={[0, 0.3, 0.5]} castShadow>
          <boxGeometry args={[2, 0.8, 3]} />
          <meshStandardMaterial color="#e74c3c" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.3, -1.5]} castShadow>
          <boxGeometry args={[2, 0.8, 1]} />
          <meshStandardMaterial color="#2c3e50" metalness={0.6} roughness={0.3} />
        </mesh>

        <mesh position={[0, 0.9, -0.3]} castShadow>
          <boxGeometry args={[1.6, 0.6, 2]} />
          <meshStandardMaterial color="#c0392b" metalness={0.6} roughness={0.3} />
        </mesh>

        <mesh position={[0.7, 0.3, 1.95]}>
          <boxGeometry args={[0.3, 0.2, 0.1]} />
          <meshStandardMaterial color="#f1c40f" emissive="#f1c40f" emissiveIntensity={1} />
        </mesh>
        <mesh position={[-0.7, 0.3, 1.95]}>
          <boxGeometry args={[0.3, 0.2, 0.1]} />
          <meshStandardMaterial color="#f1c40f" emissive="#f1c40f" emissiveIntensity={1} />
        </mesh>

        <mesh position={[0.7, 0.3, -2.05]}>
          <boxGeometry args={[0.3, 0.2, 0.1]} />
          <meshStandardMaterial color="#c0392b" emissive="#ff0000" emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[-0.7, 0.3, -2.05]}>
          <boxGeometry args={[0.3, 0.2, 0.1]} />
          <meshStandardMaterial color="#c0392b" emissive="#ff0000" emissiveIntensity={0.5} />
        </mesh>
      </group>

      {/* eslint-disable react-hooks/refs */}
      {wheels.map((wheelRef, index) => (
        <Wheel
          key={index}
          ref={wheelRef}
          radius={0.35}
          leftSide={index === 0 || index === 2}
        />
      ))}
    </group>
  );
}
