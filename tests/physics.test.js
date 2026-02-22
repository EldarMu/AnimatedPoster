const test = require('node:test');
const assert = require('node:assert/strict');
const CatPhysics = require('../physics.js');

test('clampPointToViewport respects boundaries', () => {
    const viewport = { width: 500, height: 300 };
    const clamped = CatPhysics.clampPointToViewport({ x: 490, y: 2 }, viewport, 40);
    assert.deepEqual(clamped, { x: 460, y: 40 });
});

test('stepSpringMotion converges toward target', () => {
    let state = {
        position: { x: 0, y: 0 },
        velocity: { x: 0, y: 0 },
        target: { x: 400, y: 0 }
    };

    const constants = { maxSpeed: 1400, maxAccel: 4200, damping: 14, slowdownFactor: 8, arriveRadius: 8 };

    for (let i = 0; i < 240; i += 1) {
        const update = CatPhysics.stepSpringMotion(state, 1 / 60, constants);
        state = { ...state, position: update.position, velocity: update.velocity };
        if (update.arrived) {
            break;
        }
    }

    assert.ok(Math.abs(state.position.x - 400) < 10, `expected near target, got ${state.position.x}`);
});

test('computeLook clamps face rotation and sets pupil offset', () => {
    const look = CatPhysics.computeLook({ x: 100, y: 100 }, { x: 0, y: 200 }, 35, 4);
    assert.equal(look.faceDeg, 35);
    assert.ok(Math.abs(look.pupilOffset.x) <= 4);
    assert.ok(Math.abs(look.pupilOffset.y) <= 4);
});
