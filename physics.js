(function (global) {
  const DEFAULT_BOUNDS_PADDING = 48;

  function clampPointToViewport(point, viewport, padding = DEFAULT_BOUNDS_PADDING) {
    return {
      x: Math.max(padding, Math.min(viewport.width - padding, point.x)),
      y: Math.max(padding, Math.min(viewport.height - padding, point.y))
    };
  }

  function buildTargetFromRect(rect, viewport, offset = 24) {
    const point = {
      x: rect.left + Math.min(rect.width * 0.5, rect.width - offset),
      y: rect.top + Math.min(rect.height * 0.5, rect.height - offset)
    };

    return clampPointToViewport(point, viewport);
  }

  function stepSpringMotion(state, dt, constants) {
    const dx = state.target.x - state.position.x;
    const dy = state.target.y - state.position.y;
    const dist = Math.hypot(dx, dy);

    if (dist <= constants.arriveRadius) {
      return {
        position: { x: state.target.x, y: state.target.y },
        velocity: { x: state.velocity.x * 0.2, y: state.velocity.y * 0.2 },
        arrived: true
      };
    }

    const ux = dx / dist;
    const uy = dy / dist;

    const desiredSpeed = Math.min(constants.maxSpeed, dist * constants.slowdownFactor);
    const desiredVelocity = { x: ux * desiredSpeed, y: uy * desiredSpeed };

    const rawAccel = {
      x: (desiredVelocity.x - state.velocity.x) * constants.damping,
      y: (desiredVelocity.y - state.velocity.y) * constants.damping
    };

    const accelMagnitude = Math.hypot(rawAccel.x, rawAccel.y);
    const scale = accelMagnitude > constants.maxAccel ? constants.maxAccel / accelMagnitude : 1;

    const velocity = {
      x: state.velocity.x + rawAccel.x * scale * dt,
      y: state.velocity.y + rawAccel.y * scale * dt
    };

    const position = {
      x: state.position.x + velocity.x * dt,
      y: state.position.y + velocity.y * dt
    };

    return { position, velocity, arrived: false };
  }

  function computeLook(position, mouse, maxFaceRotationDeg = 35, pupilMaxOffset = 4) {
    const dx = mouse.x - position.x;
    const dy = mouse.y - position.y;
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
    const clampedFaceDeg = Math.max(-maxFaceRotationDeg, Math.min(maxFaceRotationDeg, angleDeg));

    const magnitude = Math.hypot(dx, dy) || 1;
    const normalized = { x: dx / magnitude, y: dy / magnitude };

    return {
      faceDeg: clampedFaceDeg,
      pupilOffset: {
        x: normalized.x * pupilMaxOffset,
        y: normalized.y * pupilMaxOffset
      }
    };
  }

  const api = {
    clampPointToViewport,
    buildTargetFromRect,
    stepSpringMotion,
    computeLook
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }

  global.CatPhysics = api;
})(typeof window !== 'undefined' ? window : globalThis);
