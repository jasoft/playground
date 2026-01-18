import { useBox } from '@react-three/cannon';
import { useRef, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function Obstacles({ onReset }) {
  const obstaclePositions = [
    { pos: [8, 0.5, 20], size: [3, 1, 1], color: '#e74c3c', mass: 20 },
    { pos: [-8, 0.5, 35], size: [3, 1, 1], color: '#e74c3c', mass: 20 },
    { pos: [12, 0.5, -15], size: [3, 1, 1], color: '#e74c3c', mass: 20 },
    { pos: [-10, 0.5, -30], size: [3, 1, 1], color: '#e74c3c', mass: 20 },
    { pos: [5, 0.75, 0], size: [1.5, 1.5, 1.5], color: '#f39c12', mass: 15 },
    { pos: [-12, 0.75, 15], size: [1.5, 1.5, 1.5], color: '#f39c12', mass: 15 },
    { pos: [15, 0.75, -25], size: [1.5, 1.5, 1.5], color: '#f39c12', mass: 15 },
    { pos: [-5, 0.4, 45], size: [0.8, 0.8, 0.8], color: '#e67e22', mass: 3 },
    { pos: [-3, 0.4, 45], size: [0.8, 0.8, 0.8], color: '#e67e22', mass: 3 },
    { pos: [-1, 0.4, 45], size: [0.8, 0.8, 0.8], color: '#e67e22', mass: 3 },
    { pos: [1, 0.4, 45], size: [0.8, 0.8, 0.8], color: '#e67e22', mass: 3 },
    { pos: [3, 0.4, 45], size: [0.8, 0.8, 0.8], color: '#e67e22', mass: 3 },
    { pos: [5, 0.4, 45], size: [0.8, 0.8, 0.8], color: '#e67e22', mass: 3 },
    { pos: [0, 1, -45], size: [8, 2, 2], color: '#95a5a6', mass: 100 },
    { pos: [18, 1.5, 10], size: [4, 3, 4], color: '#7f8c8d', mass: 80 },
    { pos: [-18, 1.5, -10], size: [4, 3, 4], color: '#7f8c8d', mass: 80 },
  ];

  return (
    <>
      {obstaclePositions.map((obstacle, index) => (
        <DynamicObstacle key={index} {...obstacle} onReset={onReset} />
      ))}
    </>
  );
}

function DynamicObstacle({ pos, size, color, mass, onReset }) {
  const [ref, api] = useBox(() => ({
    position: pos,
    args: size,
    type: 'Dynamic',
    mass: mass,
    linearDamping: 0.7,
    angularDamping: 0.9,
    material: { friction: 0.3, restitution: 0.1 },
  }));

  const positionRef = useRef(pos);

  useEffect(() => {
    if (!api) return;
    const unsub = api.position.subscribe((p) => {
      positionRef.current = p;
    });
    return unsub;
  }, [api]);

  // 处理重置
  useEffect(() => {
      if (onReset && api) {
          api.position.set(...pos);
          api.velocity.set(0, 0, 0);
          api.rotation.set(0, 0, 0);
          api.angularVelocity.set(0, 0, 0);
      }
  }, [onReset, api, pos]);

  // Simple geometry without deformation
  const geometry = useMemo(() => new THREE.BoxGeometry(size[0], size[1], size[2], 1, 1, 1), [size]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame(() => {
    // 防掉落重置
    if (positionRef.current[1] < -5) {
      if (api) {
        api.position.set(pos[0], pos[1] + 5, pos[2]);
        api.velocity.set(0, 0, 0);
      }
    }
  });

  return (
    <group ref={ref}>
      <mesh geometry={geometry}>
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );
}
