import { useState } from 'react';

/**
 * 调试参数面板
 * 显示和调节游戏参数
 */
export function DebugPanel({ params, onParamChange }) {
  const [isExpanded, setIsExpanded] = useState(true);

  const sliderStyle = {
    width: '100%',
    height: '6px',
    background: 'rgba(255, 255, 255, 0.2)',
    borderRadius: '3px',
    cursor: 'pointer',
  };

  const labelStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '4px',
    fontSize: '11px',
  };

  const groupStyle = {
    marginBottom: '12px',
  };

  return (
    <div style={{
      position: 'absolute',
      top: '80px',
      right: '20px',
      color: 'white',
      fontFamily: 'monospace',
      fontSize: '12px',
      zIndex: 100,
      userSelect: 'none',
      width: '220px',
    }}>
      <div
        style={{
          background: 'rgba(0, 0, 0, 0.8)',
          padding: '10px 15px',
          borderRadius: '8px 8px 0 0',
          cursor: 'pointer',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <span>⚙️ 调试参数</span>
        <span>{isExpanded ? '▼' : '▶'}</span>
      </div>

      {isExpanded && (
        <div style={{
          background: 'rgba(0, 0, 0, 0.7)',
          padding: '15px',
          borderRadius: '0 0 8px 8px',
          backdropFilter: 'blur(5px)',
        }}>
          {/* 速度参数 */}
          <div style={groupStyle}>
            <div style={{ marginBottom: '8px', fontWeight: 'bold', color: '#3498db' }}>
              🚗 速度参数
            </div>

            <div style={labelStyle}>
              <span>最大速度 (km/h)</span>
              <span>{params.maxSpeed}</span>
            </div>
            <input
              type="range"
              min="50"
              max="300"
              value={params.maxSpeed}
              onChange={(e) => onParamChange('maxSpeed', parseInt(e.target.value))}
              style={sliderStyle}
            />

            <div style={{ ...labelStyle, marginTop: '8px' }}>
              <span>倒车速度 (km/h)</span>
              <span>{params.reverseSpeed}</span>
            </div>
            <input
              type="range"
              min="20"
              max="120"
              value={params.reverseSpeed}
              onChange={(e) => onParamChange('reverseSpeed', parseInt(e.target.value))}
              style={sliderStyle}
            />

            <div style={{ ...labelStyle, marginTop: '8px' }}>
              <span>加速度</span>
              <span>{params.acceleration}</span>
            </div>
            <input
              type="range"
              min="20"
              max="100"
              value={params.acceleration}
              onChange={(e) => onParamChange('acceleration', parseInt(e.target.value))}
              style={sliderStyle}
            />
          </div>

          {/* 物理参数 */}
          <div style={groupStyle}>
            <div style={{ marginBottom: '8px', fontWeight: 'bold', color: '#e74c3c' }}>
              🌍 物理参数
            </div>

            <div style={labelStyle}>
              <span>重力</span>
              <span>{params.gravity}</span>
            </div>
            <input
              type="range"
              min="10"
              max="60"
              value={params.gravity}
              onChange={(e) => onParamChange('gravity', parseInt(e.target.value))}
              style={sliderStyle}
            />

            <div style={{ ...labelStyle, marginTop: '8px' }}>
              <span>转向灵敏度</span>
              <span>{params.turnSpeed.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min="10"
              max="50"
              value={params.turnSpeed * 10}
              onChange={(e) => onParamChange('turnSpeed', parseInt(e.target.value) / 10)}
              style={sliderStyle}
            />
          </div>

          {/* 碰撞伤害 */}
          <div style={groupStyle}>
            <div style={{ marginBottom: '8px', fontWeight: 'bold', color: '#f39c12' }}>
              💥 碰撞设置
            </div>

            <div style={labelStyle}>
              <span>变形强度</span>
              <span>{params.deformStrength.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={params.deformStrength * 100}
              onChange={(e) => onParamChange('deformStrength', parseInt(e.target.value) / 100)}
              style={sliderStyle}
            />
          </div>

          {/* 重置按钮 */}
          <button
            onClick={() => onParamChange('reset', true)}
            style={{
              width: '100%',
              padding: '8px',
              marginTop: '5px',
              background: 'rgba(231, 76, 60, 0.8)',
              border: 'none',
              borderRadius: '4px',
              color: 'white',
              cursor: 'pointer',
              fontSize: '12px',
            }}
          >
            🔄 重置车辆
          </button>
        </div>
      )}
    </div>
  );
}
