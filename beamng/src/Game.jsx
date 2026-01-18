import { Canvas, useFrame } from '@react-three/fiber';
import { Physics } from '@react-three/cannon';
import { Sky, Stars } from '@react-three/drei';
import { useState, useCallback, useRef } from 'react';
import { Car } from './components/Car';
import { Track } from './components/Track';
import { Obstacles } from './components/Obstacles';
import { AICars } from './components/AICars';
import { DebugPanel } from './components/DebugPanel';
import { useGamepad } from './hooks/useGamepad';

/**
 * 优化后的游戏 UI
 * 包含：速度计、损坏度、计时器和圈数
 */
function GameUI({ boostEnergy, isBoostActive, speed, damage, lap, time }) {
  // 转换速度为 km/h (简单乘以 3.6)
  const kmh = Math.floor(speed * 3.6);

  const cardStyle = {
    background: 'rgba(0, 0, 0, 0.7)',
    padding: '12px 18px',
    borderRadius: '12px',
    backdropFilter: 'blur(8px)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    marginBottom: '10px',
    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.5)',
  };

  const barBgStyle = {
    width: '180px',
    height: '10px',
    background: 'rgba(255, 255, 255, 0.15)',
    borderRadius: '5px',
    overflow: 'hidden',
    marginTop: '5px',
  };

  return (
    <div style={{
      position: 'absolute',
      bottom: '20px',
      left: '20px',
      color: 'white',
      fontFamily: '"Outfit", "Inter", sans-serif',
      zIndex: 100,
      userSelect: 'none',
    }}>
      {/* 速度计与损坏度 */}
      <div style={{ ...cardStyle, display: 'flex', gap: '25px', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: '12px', color: '#bdc3c7', textTransform: 'uppercase', letterSpacing: '1px' }}>速度</div>
          <div style={{ fontSize: '32px', fontWeight: '900', color: '#fff' }}>
            {kmh} <span style={{ fontSize: '14px', fontWeight: '400', color: '#bdc3c7' }}>km/h</span>
          </div>
        </div>
        <div style={{ width: '1px', height: '40px', background: 'rgba(255, 255, 255, 0.2)' }} />
        <div>
          <div style={{ fontSize: '12px', color: '#bdc3c7', textTransform: 'uppercase', letterSpacing: '1px' }}>车身损坏</div>
          <div style={{ fontSize: '20px', fontWeight: '700', color: damage > 50 ? '#e74c3c' : '#fff' }}>
            {damage}%
          </div>
          <div style={barBgStyle}>
            <div style={{
              width: `${damage}%`,
              height: '100%',
              background: damage > 50 ? '#e74c3c' : '#f1c40f',
              transition: 'width 0.3s ease',
            }} />
          </div>
        </div>
      </div>

      {/* 火箭加速 */}
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
          <span style={{ fontSize: '12px', fontWeight: 'bold' }}>🚀 NITRO BOOST</span>
          <span style={{ fontSize: '12px', color: isBoostActive ? '#ff6b35' : '#3498db' }}>
            {isBoostActive ? 'ACTIVE' : 'READY'}
          </span>
        </div>
        <div style={{ ...barBgStyle, width: '220px', height: '14px' }}>
          <div style={{
            width: `${boostEnergy}%`,
            height: '100%',
            background: isBoostActive
              ? 'linear-gradient(90deg, #ff6b35, #f7931e)'
              : 'linear-gradient(90deg, #3498db, #2ecc71)',
            transition: 'width 0.1s linear',
          }} />
        </div>
      </div>

      {/* 圈数与计时 */}
      <div style={{ ...cardStyle, position: 'fixed', top: '20px', left: '20px', marginBottom: 0 }}>
        <div style={{ display: 'flex', gap: '20px' }}>
          <div>
            <div style={{ fontSize: '10px', color: '#bdc3c7' }}>LAP</div>
            <div style={{ fontSize: '20px', fontWeight: '800' }}>{lap} / 3</div>
          </div>
          <div style={{ width: '1px', height: '30px', background: 'rgba(255, 255, 255, 0.2)' }} />
          <div>
            <div style={{ fontSize: '10px', color: '#bdc3c7' }}>TIME</div>
            <div style={{ fontSize: '20px', fontWeight: '800', fontFamily: 'monospace' }}>
                {new Date(time * 1000).toISOString().substr(14, 8)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function GameTitle() {
  return (
    <div style={{
      position: 'absolute',
      top: '20px',
      left: '50%',
      transform: 'translateX(-50%)',
      color: 'white',
      fontFamily: '"Outfit", sans-serif',
      fontSize: '24px',
      fontWeight: '900',
      textShadow: '0 0 20px rgba(52, 152, 219, 0.5)',
      zIndex: 100,
      userSelect: 'none',
      letterSpacing: '4px',
    }}>
      BEAMNG <span style={{ color: '#3498db' }}>RACING</span>
    </div>
  );
}

function Scene({ getInput, onBoostChange, onLapComplete, params, resetTrigger }) {
  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[50, 50, 25]}
        intensity={1}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />

      <Sky sunPosition={[100, 20, 100]} />
      <Stars radius={300} depth={60} count={1000} factor={7} />

      <Physics
        gravity={[0, -params.gravity, 0]}
        defaultContactMaterial={{
          friction: 0.1,
          restitution: 0,
          contactEquationStiffness: 1e7,
          contactEquationRelaxation: 4,
          frictionEquationStiffness: 1e7,
          frictionEquationRegularizationTime: 3,
        }}
        allowSleep={false}
        iterations={40}
        tolerance={0.001}
        stepSize={1 / 60}
        maxSubSteps={10}
      >
        <Track onReset={resetTrigger} />
        <Car
          getInput={getInput}
          onBoostChange={onBoostChange}
          onLapComplete={onLapComplete}
          params={params}
          onReset={resetTrigger}
        />
        <Obstacles onReset={resetTrigger} />
        <AICars onReset={resetTrigger} />
      </Physics>
    </>
  );
}

// 计时器组件（用于在 Canvas 内获取 frame 更新，但我们将逻辑放在主组件）
function RaceManager({ onTick }) {
    useFrame((state, delta) => {
        onTick(delta);
    });
    return null;
}

export default function Game() {
  const { getInput } = useGamepad();
  const [boostState, setBoostState] = useState({ energy: 100, active: false });
  const [raceStats, setRaceStats] = useState({ speed: 0, damage: 0, lap: 1, time: 0 });
  const [resetTrigger, setResetTrigger] = useState(0);
  const [finishTime, setFinishTime] = useState(0);
  const [isRaceFinished, setIsRaceFinished] = useState(false);

  // 比赛逻辑引用
  const raceTimeRef = useRef(0);
  const physicsSpeedRef = useRef(0);

  const [params, setParams] = useState({
    maxSpeed: 120, // km/h
    reverseSpeed: 60, // km/h
    acceleration: 50,
    gravity: 30,
    turnSpeed: 2.8,
    deformStrength: 0.3,
  });

  const handleBoostChange = useCallback((active, energy, speed, damage) => {
    setBoostState({ active, energy });
    // 记录原始物理速度供后续平滑处理
    physicsSpeedRef.current = speed;
    setRaceStats(prev => ({
        ...prev,
        damage: damage
    }));
  }, []);

  const handleTick = useCallback((dt) => {
    if (!isRaceFinished) {
        raceTimeRef.current += dt;

        // 速度平滑处理：使用指数插值 (Lerp)
        // 1 - exp(-rate * dt) 确保了帧率无关的平滑度
        const lerpFactor = 1 - Math.exp(-8 * dt);
        const targetSpeed = physicsSpeedRef.current;

        setRaceStats(prev => {
            const currentDisplaySpeed = prev.speed;
            const newDisplaySpeed = currentDisplaySpeed + (targetSpeed - currentDisplaySpeed) * lerpFactor;

            return {
                ...prev,
                time: raceTimeRef.current,
                speed: Math.max(0, newDisplaySpeed) // 确保不为负
            };
        });
    }
  }, [isRaceFinished]);

  const handleLapComplete = useCallback(() => {
    setRaceStats(prev => {
        if (prev.lap >= 3) {
            setIsRaceFinished(true);
            setFinishTime(raceTimeRef.current);
            return { ...prev, lap: 3 };
        }
        return { ...prev, lap: prev.lap + 1 };
    });
  }, []);

  const handleParamChange = useCallback((key, value) => {
    if (key === 'reset') {
      setResetTrigger(prev => prev + 1);
      raceTimeRef.current = 0;
      physicsSpeedRef.current = 0; // Reset physicsSpeedRef
      setFinishTime(0);
      setIsRaceFinished(false);
      setRaceStats(p => ({ ...p, time: 0, damage: 0, lap: 1 }));
      return;
    }
    setParams(prev => ({ ...prev, [key]: value }));
  }, []);

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#1a1a2e', overflow: 'hidden' }}>
      <GameTitle />
      {isRaceFinished && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'rgba(0, 0, 0, 0.9)',
          padding: '40px',
          borderRadius: '20px',
          textAlign: 'center',
          color: 'white',
          zIndex: 200,
          border: '2px solid #3498db',
          boxShadow: '0 0 50px rgba(52, 152, 219, 0.5)',
        }}>
          <h1 style={{ fontSize: '48px', margin: '0 0 10px 0' }}>FINISH!</h1>
          <p style={{ fontSize: '24px' }}>Total Time: {new Date(finishTime * 1000).toISOString().substr(14, 8)}</p>
          <button
            onClick={() => handleParamChange('reset', true)}
            style={{
              marginTop: '20px',
              padding: '10px 30px',
              fontSize: '18px',
              background: '#3498db',
              border: 'none',
              borderRadius: '5px',
              color: 'white',
              cursor: 'pointer'
            }}
          >
            PLAY AGAIN
          </button>
        </div>
      )}
      <GameUI
        boostEnergy={boostState.energy}
        isBoostActive={boostState.active}
        speed={raceStats.speed}
        damage={raceStats.damage}
        lap={raceStats.lap}
        time={raceStats.time}
      />
      <DebugPanel params={params} onParamChange={handleParamChange} />

      <Canvas
        shadows
        camera={{ position: [0, 10, 20], fov: 60 }}
      >
        <RaceManager onTick={handleTick} />
        <Scene
          getInput={getInput}
          onBoostChange={handleBoostChange}
          onLapComplete={handleLapComplete}
          params={params}
          resetTrigger={resetTrigger}
        />
        {/* <mesh>
            <boxGeometry />
            <meshStandardMaterial color="red" />
        </mesh>
        <ambientLight /> */}
      </Canvas>
    </div>
  );
}
