import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * 碰撞火花粒子系统
 */
export function CollisionSparks({ count = 20, position = [0, 0, 0], active = false }) {
  const meshRef = useRef();
  const particles = useRef([]);

  // 使用 useEffect 进行安全的初始化
  useEffect(() => {
    if (particles.current.length === 0) {
        for (let i = 0; i < count; i++) {
            particles.current.push({
                pos: new THREE.Vector3(),
                vel: new THREE.Vector3(),
                life: 0,
                maxLife: 0
            });
        }
    }
  }, [count]);

  // 当激活时重置粒子
  const lastActive = useRef(false);
  useEffect(() => {
    if (active && !lastActive.current) {
        particles.current.forEach(p => {
            const speed = 2 + Math.random() * 5;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            p.pos.set(...position);
            p.vel.set(
                Math.sin(phi) * Math.cos(theta) * speed,
                Math.sin(phi) * Math.sin(theta) * speed,
                Math.cos(phi) * speed
            );
            p.life = 0;
            p.maxLife = 0.5 + Math.random() * 0.5;
        });
    }
    lastActive.current = active;
  }, [active, position]);

  useFrame((state, delta) => {
    if (!meshRef.current || !active || particles.current.length === 0) return;

    const dummy = new THREE.Object3D();
    particles.current.forEach((p, i) => {
        p.life += delta;
        if (p.life < p.maxLife) {
            p.pos.add(p.vel.clone().multiplyScalar(delta));
            p.vel.y -= 9.8 * delta; // 重力

            const scale = (1 - p.life / p.maxLife) * 0.2;
            dummy.position.copy(p.pos);
            dummy.scale.set(scale, scale, scale);
            dummy.updateMatrix();
            meshRef.current.setMatrixAt(i, dummy.matrix);
        } else {
            dummy.scale.set(0, 0, 0);
            dummy.updateMatrix();
            meshRef.current.setMatrixAt(i, dummy.matrix);
        }
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (!active) return null;

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color="#ffcc00" transparent opacity={0.8} />
    </instancedMesh>
  );
}

/**
 * 推进器火焰粒子
 */
export function BoostParticles({ count = 30, position = [0, 0, -2], active = false }) {
    const meshRef = useRef();
    const particles = useRef([]);

    useEffect(() => {
        if (particles.current.length === 0) {
            for (let i = 0; i < count; i++) {
                particles.current.push({
                    pos: new THREE.Vector3(),
                    vel: new THREE.Vector3(
                        (Math.random() - 0.5) * 0.5,
                        (Math.random() - 0.5) * 0.5,
                        -5 - Math.random() * 5
                    ),
                    life: Math.random()
                });
            }
        }
    }, [count]);

    useFrame((state, delta) => {
        if (!meshRef.current || particles.current.length === 0) return;

        const dummy = new THREE.Object3D();
        particles.current.forEach((p, i) => {
            if (active) {
                p.life += delta * 3;
                if (p.life > 1) {
                    p.life = 0;
                    p.pos.set(0, 0, 0);
                }

                p.pos.add(p.vel.clone().multiplyScalar(delta));

                const scale = (1 - p.life) * 0.4;
                dummy.position.copy(p.pos);
                dummy.scale.set(scale, scale, scale);
                dummy.updateMatrix();
                meshRef.current.setMatrixAt(i, dummy.matrix);
            } else {
                dummy.scale.set(0, 0, 0);
                dummy.updateMatrix();
                meshRef.current.setMatrixAt(i, dummy.matrix);
            }
        });
        meshRef.current.instanceMatrix.needsUpdate = true;
    });

    return (
        <group position={position}>
            <instancedMesh ref={meshRef} args={[null, null, count]}>
                <sphereGeometry args={[1, 8, 8]} />
                <meshBasicMaterial color="#ff6b35" transparent opacity={0.6} blending={THREE.AdditiveBlending} />
            </instancedMesh>
        </group>
    );
}
