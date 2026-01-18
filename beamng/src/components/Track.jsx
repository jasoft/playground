import { usePlane, useBox } from '@react-three/cannon';
import * as THREE from 'three';

/**
 * 赛道组件
 * 包含地面和围墙
 */
export function Track() {
  // Ground - low friction, zero restitution to prevent bouncing
  const [groundRef] = usePlane(() => ({
    rotation: [-Math.PI / 2, 0, 0],
    position: [0, 0, 0],
    type: 'Static',
    material: { friction: 0.3, restitution: 0 },
  }));

  const [wallN] = useBox(() => ({ position: [0, 1.5, -60], args: [60, 3, 1], type: 'Static' }));
  const [wallS] = useBox(() => ({ position: [0, 1.5, 60], args: [60, 3, 1], type: 'Static' }));
  const [wallE] = useBox(() => ({ position: [30, 1.5, 0], args: [1, 3, 120], type: 'Static' }));
  const [wallW] = useBox(() => ({ position: [-30, 1.5, 0], args: [1, 3, 120], type: 'Static' }));

  return (
    <group>
      <mesh ref={groundRef} receiveShadow>
        <planeGeometry args={[60, 120]} />
        <meshStandardMaterial color="#34495e" />
      </mesh>

      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.3, 120]} />
        <meshStandardMaterial color="#f39c12" />
      </mesh>

      <mesh position={[0, 0.05, 50]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 4]} />
        <meshStandardMaterial color="#fff" side={THREE.DoubleSide} />
      </mesh>
      
      {[...Array(10)].map((_, i) => (
        <mesh key={i} position={[-30 + (i*6) + 3, 0.06, 50]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[3, 4]} />
            <meshStandardMaterial color="#333" />
        </mesh>
      ))}      
      
      <mesh position={[28, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.5, 120]} />
        <meshStandardMaterial color="#ecf0f1" />
      </mesh>
      <mesh position={[-28, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.5, 120]} />
        <meshStandardMaterial color="#ecf0f1" />
      </mesh>

      <mesh ref={wallN}>
        <boxGeometry args={[60, 3, 1]} />
        <meshStandardMaterial color="#7f8c8d" />
      </mesh>
      <mesh ref={wallS}>
        <boxGeometry args={[60, 3, 1]} />
        <meshStandardMaterial color="#7f8c8d" />
      </mesh>
      <mesh ref={wallE}>
        <boxGeometry args={[1, 3, 120]} />
        <meshStandardMaterial color="#7f8c8d" />
      </mesh>
      <mesh ref={wallW}>
        <boxGeometry args={[1, 3, 120]} />
        <meshStandardMaterial color="#7f8c8d" />
      </mesh>
    </group>
  );
}
