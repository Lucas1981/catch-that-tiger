/**
 * Waits for a "fresh" key press: first ensures all currently held keys are
 * released, then invokes the callback on the next keydown. Prevents the user
 * from accidentally racing through LOST/WON screens when a key was still held
 * from gameplay.
 *
 * Uses a short timeout to become "ready" (in case no keys were held) and
 * keyup to become ready when the user releases held keys.
 */
export function waitForFreshKeyPress(onKeyPress: () => void): void {
  const pressedKeys = new Set<string>();
  let readyToAccept = false;

  const becomeReady = (): void => {
    readyToAccept = true;
  };

  const onKeyDown = (e: KeyboardEvent): void => {
    if (readyToAccept && pressedKeys.size === 0) {
      cleanup();
      onKeyPress();
      return;
    }
    pressedKeys.add(e.code);
  };

  const onKeyUp = (e: KeyboardEvent): void => {
    pressedKeys.delete(e.code);
    becomeReady();
  };

  const cleanup = (): void => {
    document.removeEventListener('keydown', onKeyDown);
    document.removeEventListener('keyup', onKeyUp);
    clearTimeout(timeoutId);
  };

  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('keyup', onKeyUp);

  const timeoutId = setTimeout(becomeReady, 150);
}
