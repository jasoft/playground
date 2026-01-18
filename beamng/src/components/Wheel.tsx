import { forwardRef } from 'react'
import { useCompoundBody } from '@react-three/cannon'
import type { Group } from 'three'

export type WheelProps = {
  radius?: number
  leftSide?: boolean
}

export const Wheel = forwardRef<Group, WheelProps>(
  ({ radius = 0.35, leftSide = false, ...props }, ref) => {
    useCompoundBody(
      () => ({
        collisionFilterGroup: 0,
        mass: 1,
        material: 'wheel',
        shapes: [
          {
            args: [radius, radius, 0.25, 16],
            rotation: [0, 0, -Math.PI / 2],
            type: 'Cylinder',
          },
        ],
        type: 'Kinematic',
        ...props,
      }),
      ref
    )

    return (
      <group ref={ref}>
        <group rotation={[0, 0, ((leftSide ? 1 : -1) * Math.PI) / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[radius, radius, 0.25, 16]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[radius * 0.6, radius * 0.6, 0.15, 8]} />
            <meshStandardMaterial color="#7f8c8d" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[radius * 0.3, radius * 0.3, 0.08, 6]} />
            <meshStandardMaterial color="#95a5a6" metalness={0.5} roughness={0.3} />
          </mesh>
        </group>
      </group>
    )
  }
)

Wheel.displayName = 'Wheel'
