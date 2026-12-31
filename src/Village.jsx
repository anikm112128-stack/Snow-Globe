import React, { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, OrbitControls, Sparkles } from '@react-three/drei';

const palettes = {
  classic: { wall: '#e8d8c0', roof: '#9d4541', trim: '#fff0d8', glow: '#ffd58a' },
  candy: { wall: '#f3c5ce', roof: '#b84f68', trim: '#fff5ee', glow: '#ffe4a6' },
  alpine: { wall: '#d5e2dc', roof: '#536f67', trim: '#f2f4e9', glow: '#ffe2a1' },
  midnight: { wall: '#b9c7db', roof: '#394b70', trim: '#eaf0fa', glow: '#c8dcff' }
};

function House({ position, scale = 1, palette, selected, onSelect, label }) {
  const p = palettes[palette] || palettes.classic;
  return (
    <group position={position} scale={scale} onClick={(event) => { event.stopPropagation(); onSelect(label); }}>
      <mesh position={[0, 0.65, 0]} castShadow>
        <boxGeometry args={[1.35, 1.25, 1.1]} />
        <meshStandardMaterial color={p.wall} roughness={0.82} />
      </mesh>
      <mesh position={[0, 1.43, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[1.08, 0.85, 4]} />
        <meshStandardMaterial color={p.roof} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.38, 0.56]}>
        <boxGeometry args={[0.28, 0.62, 0.04]} />
        <meshStandardMaterial color="#65473d" />
      </mesh>
      {[-0.42, 0.42].map((x) => <mesh key={x} position={[x, 0.83, 0.565]}>
        <boxGeometry args={[0.23, 0.25, 0.035]} />
        <meshStandardMaterial color={p.glow} emissive={p.glow} emissiveIntensity={1.1} />
      </mesh>)}
      <mesh position={[0, 1.06, 0.58]}>
        <boxGeometry args={[1.4, 0.08, 0.1]} />
        <meshStandardMaterial color={p.trim} />
      </mesh>
      {selected && <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.95, 1.04, 48]} />
        <meshBasicMaterial color="#f5c978" />
      </mesh>}
    </group>
  );
}

function Tree({ position, size = 1, decorated = true }) {
  return <group position={position} scale={size}>
    <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.09, 0.12, 0.7, 8]} /><meshStandardMaterial color="#654b3b" /></mesh>
    {[0.72, 1.12, 1.48].map((y, i) => <mesh key={y} position={[0, y, 0]} castShadow>
      <coneGeometry args={[0.58 - i * 0.1, 0.85, 9]} />
      <meshStandardMaterial color={i === 1 ? '#315b4b' : '#244b40'} roughness={0.95} />
    </mesh>)}
    {decorated && <mesh position={[0, 1.95, 0]}><octahedronGeometry args={[0.13]} /><meshStandardMaterial color="#f4c96e" emissive="#eab95a" emissiveIntensity={0.6} /></mesh>}
  </group>;
}


function Cat({ position, scale = 1, color = '#17191f', label, selected, onSelect }) {
  return <group position={position} scale={scale} onClick={(event) => { event.stopPropagation(); onSelect(label || 'Black cat'); }}>
    <mesh position={[0, 0.28, 0]} scale={[0.42, 0.27, 0.24]} castShadow>
      <sphereGeometry args={[1, 16, 12]} />
      <meshStandardMaterial color={color} roughness={0.72} />
    </mesh>
    <mesh position={[0.29, 0.53, 0.02]} scale={[0.23, 0.22, 0.2]} castShadow>
      <sphereGeometry args={[1, 16, 12]} />
      <meshStandardMaterial color={color} roughness={0.7} />
    </mesh>
    {[-0.13, 0.13].map((x) => <mesh key={x} position={[0.29 + x, 0.76, 0.02]} rotation={[0, 0, x < 0 ? 0.16 : -0.16]}>
      <coneGeometry args={[0.105, 0.25, 4]} />
      <meshStandardMaterial color={color} roughness={0.7} />
    </mesh>)}
    {[-0.085, 0.085].map((x) => <mesh key={x} position={[0.46 + x, 0.56, 0.19]}>
      <sphereGeometry args={[0.035, 10, 8]} />
      <meshStandardMaterial color="#f4ca70" emissive="#d99a37" emissiveIntensity={0.45} />
    </mesh>)}
    {[[-0.22, 0.12], [0.02, 0.12], [0.18, 0.12], [0.38, 0.12]].map(([x, z], i) => <mesh key={i} position={[x, 0.12, z]}>
      <cylinderGeometry args={[0.055, 0.06, 0.2, 8]} />
      <meshStandardMaterial color={color} />
    </mesh>)}
    <mesh position={[-0.42, 0.45, -0.02]} rotation={[0, 0, -0.8]}>
      <torusGeometry args={[0.24, 0.055, 8, 18, Math.PI * 1.45]} />
      <meshStandardMaterial color={color} roughness={0.7} />
    </mesh>
    {selected && <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.65, 0.74, 32]} />
      <meshBasicMaterial color="#f5c978" />
    </mesh>}
  </group>;
}

function FestiveObject({ item, selected, onSelect }) {
  const type = item.type;
  const color = item.color || '#c94d4d';
  const label = item.label || type;
  return <group position={[item.x ?? 0, 0, item.z ?? 0]} scale={item.scale || 1} onClick={(event) => { event.stopPropagation(); onSelect(label); }}>
    {type === 'snowman' && <>
      <mesh position={[0, 0.42, 0]} castShadow><sphereGeometry args={[0.38, 20, 16]} /><meshStandardMaterial color="#f5f7f7" roughness={0.9} /></mesh>
      <mesh position={[0, 0.98, 0]} castShadow><sphereGeometry args={[0.27, 20, 16]} /><meshStandardMaterial color="#ffffff" roughness={0.85} /></mesh>
      <mesh position={[0, 1.08, 0.24]}><coneGeometry args={[0.07, 0.28, 8]} /><meshStandardMaterial color="#e78a42" /></mesh>
      {[-0.1, 0.1].map((x) => <mesh key={x} position={[x, 1.08, 0.22]}><sphereGeometry args={[0.035, 8, 8]} /><meshStandardMaterial color="#202b36" /></mesh>)}
      <mesh position={[0, 1.3, 0]}><cylinderGeometry args={[0.24, 0.24, 0.12, 16]} /><meshStandardMaterial color="#293746" /></mesh>
      <mesh position={[0, 1.48, 0]}><cylinderGeometry args={[0.16, 0.2, 0.28, 16]} /><meshStandardMaterial color="#293746" /></mesh>
      <mesh position={[0, 0.78, 0.25]}><torusGeometry args={[0.25, 0.055, 8, 24]} /><meshStandardMaterial color="#b9474b" /></mesh>
    </>}
    {type === 'gift' && <>
      <mesh position={[0, 0.28, 0]} castShadow><boxGeometry args={[0.72, 0.56, 0.68]} /><meshStandardMaterial color={color} roughness={0.65} /></mesh>
      <mesh position={[0, 0.29, 0.01]}><boxGeometry args={[0.12, 0.58, 0.7]} /><meshStandardMaterial color="#f5d17d" /></mesh>
      <mesh position={[0, 0.29, 0]}><boxGeometry args={[0.74, 0.58, 0.12]} /><meshStandardMaterial color="#f5d17d" /></mesh>
      <mesh position={[-0.11, 0.62, 0]} rotation={[0, 0, -0.4]}><torusGeometry args={[0.15, 0.045, 8, 16]} /><meshStandardMaterial color="#f5d17d" /></mesh>
      <mesh position={[0.11, 0.62, 0]} rotation={[0, 0, 0.4]}><torusGeometry args={[0.15, 0.045, 8, 16]} /><meshStandardMaterial color="#f5d17d" /></mesh>
    </>}
    {type === 'candy-cane' && <>
      <mesh position={[0, 0.72, 0]}><cylinderGeometry args={[0.075, 0.075, 1.35, 12]} /><meshStandardMaterial color="#fffaf1" /></mesh>
      <mesh position={[0.22, 1.37, 0]}><sphereGeometry args={[0.22, 12, 12]} /><meshStandardMaterial color="#fffaf1" /></mesh>
      <mesh position={[0.37, 1.5, 0]}><sphereGeometry args={[0.17, 12, 12]} /><meshStandardMaterial color="#fffaf1" /></mesh>
      {[-0.3, 0.15, 0.6, 1.05].map((y) => <mesh key={y} position={[0, y, 0.078]} rotation={[0, 0, 0.55]}><boxGeometry args={[0.16, 0.09, 0.025]} /><meshStandardMaterial color="#c84d50" /></mesh>)}
    </>}
    {type === 'lamp' && <>
      <mesh position={[0, 1.05, 0]}><cylinderGeometry args={[0.055, 0.075, 2.1, 10]} /><meshStandardMaterial color="#293746" metalness={0.65} roughness={0.3} /></mesh>
      <mesh position={[0, 2.12, 0]}><boxGeometry args={[0.48, 0.08, 0.48]} /><meshStandardMaterial color="#293746" metalness={0.6} /></mesh>
      <mesh position={[0, 1.82, 0]}><cylinderGeometry args={[0.2, 0.16, 0.42, 8]} /><meshStandardMaterial color="#f7d995" emissive="#f5c96d" emissiveIntensity={1.2} transparent opacity={0.9} /></mesh>
      <pointLight position={[0, 1.85, 0]} color="#ffd88d" intensity={0.7} distance={3} />
    </>}
    {type === 'reindeer' && <>
      <mesh position={[0, 0.62, 0]} scale={[0.62, 0.34, 0.28]} castShadow><sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color="#8b5a3d" /></mesh>
      <mesh position={[0.48, 1.02, 0]} scale={[0.24, 0.3, 0.23]}><sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color="#8b5a3d" /></mesh>
      <mesh position={[0.69, 0.99, 0.13]}><sphereGeometry args={[0.07, 10, 10]} /><meshStandardMaterial color="#d34d50" emissive="#8e252a" emissiveIntensity={0.35} /></mesh>
      {[[-0.35, 0.22], [0.3, 0.22]].map(([x, z]) => <mesh key={x} position={[x, 0.22, z]}><cylinderGeometry args={[0.055, 0.065, 0.42, 8]} /><meshStandardMaterial color="#70452f" /></mesh>)}
      <mesh position={[0.4, 1.35, 0]} rotation={[0, 0, -0.4]}><cylinderGeometry args={[0.035, 0.045, 0.55, 7]} /><meshStandardMaterial color="#70452f" /></mesh>
      {[-0.16, 0.12].map((x) => <mesh key={x} position={[0.4 + x, 1.58, 0]} rotation={[0, 0, x < 0 ? 0.6 : -0.6]}><cylinderGeometry args={[0.025, 0.035, 0.36, 6]} /><meshStandardMaterial color="#70452f" /></mesh>)}
    </>}
    {selected && <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.65, 0.75, 32]} /><meshBasicMaterial color="#f5c978" /></mesh>}
  </group>;
}

function GlassDome() {
  return <>
    <mesh position={[0, 0.02, 0]} renderOrder={2}>
      <sphereGeometry args={[7.25, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshPhysicalMaterial color="#b8e5f0" roughness={0.08} metalness={0.08} transmission={0.88} thickness={0.18} transparent opacity={0.18} side={2} depthWrite={false} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}>
      <torusGeometry args={[7.22, 0.055, 10, 96]} />
      <meshStandardMaterial color="#b7d5df" metalness={0.55} roughness={0.22} />
    </mesh>
  </>;
}

function Scene({ village, palette, selected, setSelected, snowfall, night }) {
  const houses = village.houses?.length ? village.houses : [
    { x: -2.3, z: -0.8, scale: 1.05, label: 'The Bakery' },
    { x: 0, z: -1.6, scale: 0.85, label: 'The Toy Shop' },
    { x: 2.1, z: -0.5, scale: 1.1, label: 'The Cottage' }
  ];
  return <>
    <color attach="background" args={[night ? '#101b2b' : '#a9c7d6']} />
    <fog attach="fog" args={[night ? '#101b2b' : '#a9c7d6', 10, 25]} />
    <ambientLight intensity={night ? 0.7 : 1.1} />
    <directionalLight position={[5, 9, 5]} intensity={night ? 1.25 : 2.1} castShadow shadow-mapSize={[1024, 1024]} />
    <pointLight position={[-4, 4, -3]} intensity={night ? 2 : 0.5} color="#a8d7ff" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]} receiveShadow>
      <circleGeometry args={[7, 64]} />
      <meshStandardMaterial color="#e8f1f0" roughness={1} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]}>
      <ringGeometry args={[2.8, 3.2, 64]} />
      <meshStandardMaterial color="#c4d9dc" roughness={1} />
    </mesh>
    {houses.map((house, i) => <House key={house.label || i} position={[house.x, 0, house.z]} scale={house.scale || 1} palette={palette} label={house.label || 'Village home'} selected={selected === (house.label || 'Village home')} onSelect={setSelected} />)}
    {(village.cats || []).map((cat, i) => <Cat key={cat.label || i} position={[cat.x ?? 0, 0, cat.z ?? 2.3]} scale={cat.scale || 1} color={cat.color || '#17191f'} label={cat.label || 'Cat'} selected={selected === (cat.label || 'Cat')} onSelect={setSelected} />)}
    {(village.decorations || []).map((item, i) => <FestiveObject key={item.id || item.label || item.type + i} item={item} selected={selected === (item.label || item.type)} onSelect={setSelected} />)}
    {Array.from({ length: 10 }, (_, i) => {
      const angle = (i / 10) * Math.PI * 2;
      return <Tree key={i} position={[Math.cos(angle) * 4.2, 0, Math.sin(angle) * 3.7]} size={0.8 + (i % 3) * 0.12} />;
    })}
    <Tree position={[-3.4, 0, 1.8]} size={1.15} />
    <Tree position={[3.3, 0, 2]} size={1.1} />
    <Sparkles count={snowfall ? 150 : 18} scale={[12, 7, 12]} size={snowfall ? 2.4 : 1.2} speed={snowfall ? 0.45 : 0.08} opacity={0.8} color="#ffffff" />
    <ContactShadows position={[0, -0.1, 0]} opacity={0.35} scale={14} blur={2.5} far={5} />
    <GlassDome />
    <OrbitControls makeDefault minDistance={5} maxDistance={14} maxPolarAngle={Math.PI / 2.05} target={[0, 0.5, 0]} />
  </>;
}

export default function Village({ village, palette, selected, setSelected, snowfall, night }) {
  const scene = useMemo(() => <Scene village={village} palette={palette} selected={selected} setSelected={setSelected} snowfall={snowfall} night={night} />, [village, palette, selected, setSelected, snowfall, night]);
  return <Canvas shadows camera={{ position: [8, 7, 9], fov: 42 }} dpr={[1, 1.7]}>{scene}</Canvas>;
}
