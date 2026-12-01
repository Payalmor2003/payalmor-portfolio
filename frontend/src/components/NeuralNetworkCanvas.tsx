import { useMemo, useRef } from 'react';
import { Canvas, useFrame, type ThreeElements } from '@react-three/fiber';
import type { Group, Mesh } from 'three';
import * as THREE from 'three';

interface NodeDef {
  position: [number, number, number];
  id: number;
}

const NODE_COUNT = 28;
const CONNECT_DISTANCE = 2.1;

function generateNodes(count: number): NodeDef[] {
  const nodes: NodeDef[] = [];
  for (let i = 0; i < count; i += 1) {
    const radius = 2.4 + Math.random() * 1.6;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    nodes.push({
      id: i,
      position: [
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta) * 0.75,
        radius * Math.cos(phi) * 0.9,
      ],
    });
  }
  return nodes;
}

function buildEdges(nodes: NodeDef[]): Array<[NodeDef, NodeDef]> {
  const edges: Array<[NodeDef, NodeDef]> = [];
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const a = nodes[i].position;
      const b = nodes[j].position;
      const dist = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      if (dist < CONNECT_DISTANCE) {
        edges.push([nodes[i], nodes[j]]);
      }
    }
  }
  return edges;
}

function NeuralCore(props: ThreeElements['group']) {
  const groupRef = useRef<Group>(null);
  const coreRef = useRef<Mesh>(null);

  const nodes = useMemo(() => generateNodes(NODE_COUNT), []);
  const edges = useMemo(() => buildEdges(nodes), [nodes]);

  const edgeGeometry = useMemo(() => {
    const positions = new Float32Array(edges.length * 2 * 3);
    edges.forEach(([a, b], index) => {
      positions.set(a.position, index * 6);
      positions.set(b.position, index * 6 + 3);
    });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geometry;
  }, [edges]);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.12;
      const { pointer } = state;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        pointer.y * 0.25,
        0.04
      );
      groupRef.current.rotation.y += pointer.x * 0.0015;
    }
    if (coreRef.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.6) * 0.08;
      coreRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group ref={groupRef} {...props}>
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.55, 1]} />
        <meshStandardMaterial
          color="#3b82f6"
          emissive="#8b5cf6"
          emissiveIntensity={1.1}
          roughness={0.25}
          metalness={0.4}
          wireframe
        />
      </mesh>

      {nodes.map((node) => (
        <mesh key={node.id} position={node.position}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={1.4}
          />
        </mesh>
      ))}

      <lineSegments geometry={edgeGeometry}>
        <lineBasicMaterial color="#6366f1" transparent opacity={0.35} />
      </lineSegments>
    </group>
  );
}

function Particles() {
  const pointsRef = useRef<THREE.Points>(null);
  const particleGeometry = useMemo(() => {
    const count = 220;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geometry;
  }, []);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.02;
    }
  });

  return (
    <points ref={pointsRef} geometry={particleGeometry}>
      <pointsMaterial color="#a855f7" size={0.025} transparent opacity={0.6} sizeAttenuation />
    </points>
  );
}

export function NeuralNetworkCanvas() {
  return (
    <Canvas
      camera={{ position: [0, 0, 7.5], fov: 45 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.5} />
      <pointLight position={[4, 4, 4]} intensity={30} />
      <pointLight position={[-4, -2, -2]} color="#8b5cf6" intensity={25} />
      <NeuralCore />
      <Particles />
    </Canvas>
  );
}

export default NeuralNetworkCanvas;
