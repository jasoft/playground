import { useRef, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useBox, useRaycastVehicle } from '@react-three/cannon';
import * as THREE from 'three';
import { Wheel } from './Wheel';

export function AICars({ onReset }) {
  const aiCarConfigs = [
    { startPos: [10, 5, 30], color: '#3498db', speed: 12 },
    { startPos: [-10, 5, -20], color: '#2ecc71', speed: 15 },
    { startPos: [15, 5, 5], color: '#9b59b6', speed: 10 },
    { startPos: [-15, 5, 45], color: '#1abc9c', speed: 18 },
  ];

  return (
    <>
      {aiCarConfigs.map((config, index) => (
        <AICar key={index} {...config} onReset={onReset} />
      ))}
    </>
  );
}

function AICar({ startPos, color, speed, onReset }) {
  const chassisRef = useRef(null);
  const wheels = [useRef(null), useRef(null), useRef(null), useRef(null)];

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
    position: startPos,
    rotation: [0, startPos[2] > 0 ? 0 : Math.PI, 0],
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
    chassisApi.wakeUp();
  }, [chassisApi]);

  const position = useRef(startPos);
  const targetZ = useRef(startPos[2] > 0 ? -55 : 55);
  const wasHit = useRef(false);
  const hitCooldown = useRef(0);

  useEffect(() => {
    const unsubPos = chassisApi.position.subscribe((p) => {
      position.current = p;
    });
    return unsubPos;
  }, [chassisApi]);

  useEffect(() => {
    if (onReset && chassisApi) {
      chassisApi.position.set(...startPos);
      chassisApi.velocity.set(0, 0, 0);
      chassisApi.rotation.set(0, startPos[2] > 0 ? 0 : Math.PI, 0);
      chassisApi.angularVelocity.set(0, 0, 0);
    }
  }, [onReset, chassisApi, startPos]);

  const carGeometry = useMemo(() => new THREE.BoxGeometry(2, 0.8, 4), []);

  useFrame(() => {
    if (hitCooldown.current > 0) {
      hitCooldown.current--;
      if (hitCooldown.current === 0) wasHit.current = false;
      return;
    }

    const currentZ = position.current[2];
    const currentX = position.current[0];

    if (currentZ > 55) targetZ.current = -55;
    else if (currentZ < -55) targetZ.current = 55;

    if (Math.abs(currentX) > 25) {
      chassisApi.position.set(startPos[0], startPos[1], position.current[2]);
      chassisApi.velocity.set(0, 0, 0);
    }

    const forceDirection = targetZ.current > currentZ ? 1 : -1;
    const engineForce = forceDirection * speed * 150;
    vehicleApi.applyEngineForce(engineForce, 2);
    vehicleApi.applyEngineForce(engineForce, 3);
  });

  return (
    <group ref={vehicle}>
      <group ref={chassisRef}>
        <mesh position={[0, 0.3, 0.5]} castShadow>
          <boxGeometry args={[2, 0.8, 3]} />
          <meshStandardMaterial color={color} metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.3, -1.5]} castShadow>
          <boxGeometry args={[2, 0.8, 1]} />
          <meshStandardMaterial color="#2c3e50" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.9, -0.3]} castShadow>
          <boxGeometry args={[1.6, 0.6, 2]} />
          <meshStandardMaterial color={color} metalness={0.6} roughness={0.3} />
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
