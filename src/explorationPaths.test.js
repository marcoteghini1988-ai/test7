import test from 'node:test';
import assert from 'node:assert/strict';
import { START, isWalkable, roadRoute, restorePathPosition } from './explorationPaths.js';

test('taps on paving are accepted, while the stream, pond and buildings are blocked', () => {
  for (const point of [START, { x: 390, y: 815 }, { x: 295, y: 650 },
    { x: 770, y: 705 }, { x: 690, y: 280 }]) {
    assert.equal(isWalkable(point), true, JSON.stringify(point));
  }
  for (const point of [{ x: 505, y: 790 }, { x: 820, y: 1050 },
    { x: 180, y: 500 }, { x: 805, y: 620 }, { x: 40, y: 1200 }]) {
    assert.equal(isWalkable(point), false, JSON.stringify(point));
  }
});

test('routes to the shopfronts and arena stay on connected paving', () => {
  for (const destination of [{ x: 295, y: 650 }, { x: 770, y: 705 }, { x: 690, y: 225 }]) {
    const route = roadRoute(START, destination);
    assert.deepEqual(route.at(-1), destination);
    assert.ok(route.length > 20);
    for (let i = 0; i < route.length; i += 1) {
      assert.equal(isWalkable(route[i]), true, JSON.stringify(route[i]));
      if (i > 0) {
        const gap = Math.hypot(route[i].x - route[i - 1].x, route[i].y - route[i - 1].y);
        assert.ok(gap <= 25, `unexpected shortcut of ${gap} px`);
      }
    }
  }
});

test('a position stored by the old draft is restored to paving', () => {
  const recovered = restorePathPosition({ x: 505, y: 790 });
  assert.equal(isWalkable(recovered), true);
  assert.deepEqual(restorePathPosition({ x: 80, y: 100 }), START);
});
