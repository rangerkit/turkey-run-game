// Keyboard and mouse input for Gobble Dash. The game polls a small state
// object each frame; edge-triggered presses (jump, start, restart) are
// queued so a fast tap between frames is never lost.

export function createInput() {
  const held = { jump: false, duck: false };
  const pressedQueue = [];
  let attached = false;

  function press(action) {
    pressedQueue.push(action);
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    switch (event.code) {
      case 'Space':
      case 'ArrowUp':
      case 'KeyW':
        held.jump = true;
        press('jump');
        event.preventDefault();
        break;
      case 'ArrowDown':
      case 'KeyS':
        held.duck = true;
        press('duck');
        event.preventDefault();
        break;
      case 'Enter':
        press('confirm');
        break;
      case 'KeyR':
        press('restart');
        break;
      case 'KeyM':
        press('mute');
        break;
      case 'KeyP':
      case 'Escape':
        press('pause');
        break;
      default:
        break;
    }
  }

  function onKeyUp(event) {
    switch (event.code) {
      case 'Space':
      case 'ArrowUp':
      case 'KeyW':
        held.jump = false;
        break;
      case 'ArrowDown':
      case 'KeyS':
        held.duck = false;
        break;
      default:
        break;
    }
  }

  function onPointerDown() {
    held.jump = true;
    press('jump');
    press('confirm');
  }

  function onPointerUp() {
    held.jump = false;
  }

  return {
    held,
    attach(target) {
      if (attached) return;
      attached = true;
      target.addEventListener('keydown', onKeyDown);
      target.addEventListener('keyup', onKeyUp);
      target.addEventListener('pointerdown', onPointerDown);
      target.addEventListener('pointerup', onPointerUp);
    },
    // Returns the next queued edge press ('jump', 'duck', 'confirm',
    // 'restart', 'pause') or null when the queue is empty.
    takePress() {
      return pressedQueue.length > 0 ? pressedQueue.shift() : null;
    },
    clearPresses() {
      pressedQueue.length = 0;
    },
  };
}
