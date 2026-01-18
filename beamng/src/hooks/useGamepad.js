import { useEffect, useRef, useCallback } from 'react';

/**
 * 自定义 Hook：处理手柄和键盘输入
 * 键盘控制：WASD方向，F加速，E刹车
 * 手柄控制：左摇杆方向，右摇杆视角，RT油门，LT刹车/倒车，A按钮加速
 * 已移除鼠标视角控制
 */
export function useGamepad() {
  const keysPressed = useRef(new Set());
  const gamepadIndex = useRef(null);
  const cameraRotation = useRef({ x: 0, y: 0 });

  // 键盘事件处理
  useEffect(() => {
    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase();
      keysPressed.current.add(key);
    };

    const handleKeyUp = (e) => {
      const key = e.key.toLowerCase();
      keysPressed.current.delete(key);
    };

    const preventDefaults = (e) => {
      if (['w', 'a', 's', 'd', 'e', 'f', ' '].includes(e.key.toLowerCase())) {
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('keydown', preventDefaults);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('keydown', preventDefaults);
    };
  }, []);

  // 手柄连接检测
  useEffect(() => {
    const handleGamepadConnected = (e) => {
      console.log('手柄已连接:', e.gamepad.id);
      gamepadIndex.current = e.gamepad.index;
    };

    const handleGamepadDisconnected = (e) => {
      console.log('手柄已断开');
      if (gamepadIndex.current === e.gamepad.index) {
        gamepadIndex.current = null;
      }
    };

    window.addEventListener('gamepadconnected', handleGamepadConnected);
    window.addEventListener('gamepaddisconnected', handleGamepadDisconnected);

    return () => {
      window.removeEventListener('gamepadconnected', handleGamepadConnected);
      window.removeEventListener('gamepaddisconnected', handleGamepadDisconnected);
    };
  }, []);

  // 获取当前输入状态
  const getInput = useCallback(() => {
    const keys = keysPressed.current;
    let steering = 0;
    let throttle = 0;
    let brake = 0;
    let boost = false;
    let cameraX = cameraRotation.current.x;
    let cameraY = cameraRotation.current.y;

    // 键盘输入
    if (keys.has('a')) steering -= 1;
    if (keys.has('d')) steering += 1;
    if (keys.has('w')) throttle = 1;
    if (keys.has('s')) throttle = -1;
    if (keys.has('e')) brake = 1;
    if (keys.has('f')) boost = true;

    // 手柄输入
    if (gamepadIndex.current !== null) {
      const gamepads = navigator.getGamepads();
      const gamepad = gamepads[gamepadIndex.current];

      if (gamepad) {
        const deadzone = 0.15;

        // 左摇杆转向
        const leftStickX = gamepad.axes[0];
        if (Math.abs(leftStickX) > deadzone) {
          steering = leftStickX;
        }

        // 左摇杆 Y 轴油门
        const leftStickY = gamepad.axes[1];
        if (Math.abs(leftStickY) > deadzone && throttle === 0) {
          throttle = -leftStickY;
        }

        // 右摇杆视角
        const rightStickX = gamepad.axes[2];
        const rightStickY = gamepad.axes[3];
        if (Math.abs(rightStickX) > deadzone) {
          cameraRotation.current.x += rightStickX * 0.05;
        }
        if (Math.abs(rightStickY) > deadzone) {
          cameraRotation.current.y += rightStickY * 0.02;
          cameraRotation.current.y = Math.max(-0.5, Math.min(0.5, cameraRotation.current.y));
        }
        cameraX = cameraRotation.current.x;
        cameraY = cameraRotation.current.y;

        // RT 油门
        const rtValue = gamepad.buttons[7]?.value || 0;
        if (rtValue > 0.1) {
          throttle = Math.max(throttle, rtValue);
        }

        // LT 刹车/倒车
        const ltValue = gamepad.buttons[6]?.value || 0;
        if (ltValue > 0.1) {
          if (throttle > 0.1) {
            brake = ltValue;
          } else {
            throttle = -ltValue;
          }
        }

        // A 按钮加速
        if (gamepad.buttons[0]?.pressed) {
          boost = true;
        }

        // B 按钮重置视角
        if (gamepad.buttons[1]?.pressed) {
          cameraRotation.current.x = 0;
          cameraRotation.current.y = 0;
        }
      }
    }

    return { steering, throttle, brake, boost, cameraX, cameraY };
  }, []);

  return { getInput };
}
