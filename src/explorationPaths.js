export const MAP_WIDTH = 1024;
export const MAP_HEIGHT = 1536;
export const START = { x: 465, y: 1420 };
export const WALK_SPEED = 100; // Map pixels per second, before the camera scale.
export const WALK_FRAME_DISTANCE = 25;

// Centres of the visible paving. The narrow bend at the stream goes around
// the water on its left bank; the two spurs stop at the shopfronts.
const PATHS = [
  {
    points: [
      [480, 1480], [465, 1420], [445, 1360], [445, 1300], [450, 1240],
      [460, 1180], [480, 1120], [490, 1060], [490, 1000], [490, 940],
      [480, 880], [440, 840], [390, 815], [365, 785], [375, 750],
      [420, 720], [475, 700], [525, 675], [575, 640], [605, 600],
      [605, 565], [570, 535], [535, 500], [545, 465], [595, 435],
      [645, 410], [685, 380], [700, 350], [690, 315], [690, 280], [690, 225],
    ],
    radius: (y) => y < 850 ? 34 : Math.min(100, 35 + (y - 850) * 0.1),
  },
  { points: [[420, 720], [375, 700], [330, 675], [295, 650]], radius: () => 35 },
  { points: [[525, 675], [595, 680], [655, 685], [715, 690], [770, 705]], radius: () => 39 },
];

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const point = ([x, y]) => ({ x, y });

export function nearestPathPoint(target) {
  let nearest = null;
  for (const { points, radius } of PATHS) {
    for (let i = 1; i < points.length; i += 1) {
      const a = point(points[i - 1]);
      const b = point(points[i]);
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const fraction = Math.max(0, Math.min(1,
        ((target.x - a.x) * dx + (target.y - a.y) * dy) / (dx * dx + dy * dy),
      ));
      const projected = { x: a.x + dx * fraction, y: a.y + dy * fraction };
      const offset = distance(target, projected);
      if (!nearest || offset < nearest.offset) {
        nearest = { ...projected, offset, radius: radius(projected.y) };
      }
    }
  }
  return nearest;
}

export function isWalkable(target) {
  const nearest = nearestPathPoint(target);
  return Boolean(nearest && nearest.offset <= nearest.radius);
}

export function restorePathPosition(saved) {
  if (!saved || !Number.isFinite(saved.x) || !Number.isFinite(saved.y)) return START;
  const nearest = nearestPathPoint(saved);
  // Positions from the previous draft could be in the stream or a building.
  if (!nearest || nearest.offset > 120) return START;
  return { x: nearest.x, y: nearest.y };
}

function makeRoadGraph() {
  const nodes = [];
  const edges = [];
  const lookup = new Map();
  const nodeAt = (x, y) => {
    const key = `${x},${y}`;
    if (!lookup.has(key)) {
      lookup.set(key, nodes.length);
      nodes.push({ x, y });
      edges.push([]);
    }
    return lookup.get(key);
  };
  for (const { points } of PATHS) {
    for (let i = 1; i < points.length; i += 1) {
      const [x0, y0] = points[i - 1];
      const [x1, y1] = points[i];
      const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 24);
      let previous = nodeAt(x0, y0);
      for (let step = 1; step <= steps; step += 1) {
        const ratio = step / steps;
        const next = nodeAt(
          Math.round(x0 + (x1 - x0) * ratio),
          Math.round(y0 + (y1 - y0) * ratio),
        );
        const cost = distance(nodes[next], nodes[previous]);
        edges[previous].push({ node: next, cost });
        edges[next].push({ node: previous, cost });
        previous = next;
      }
    }
  }
  return { nodes, edges };
}

export const ROAD_GRAPH = makeRoadGraph();

export function nearestRoadNode(target) {
  let best = 0;
  let bestDistance = Infinity;
  ROAD_GRAPH.nodes.forEach((node, index) => {
    const candidate = distance(target, node);
    if (candidate < bestDistance) {
      best = index;
      bestDistance = candidate;
    }
  });
  return best;
}

export function roadRoute(from, to) {
  const start = nearestRoadNode(from);
  const end = nearestRoadNode(to);
  const distances = ROAD_GRAPH.nodes.map(() => Infinity);
  const previous = ROAD_GRAPH.nodes.map(() => -1);
  const visited = new Set();
  distances[start] = 0;
  for (let i = 0; i < ROAD_GRAPH.nodes.length; i += 1) {
    let current = -1;
    ROAD_GRAPH.nodes.forEach((_, index) => {
      if (!visited.has(index) && (current < 0 || distances[index] < distances[current])) current = index;
    });
    if (current < 0 || !Number.isFinite(distances[current]) || current === end) break;
    visited.add(current);
    ROAD_GRAPH.edges[current].forEach(({ node, cost }) => {
      if (distances[current] + cost < distances[node]) {
        distances[node] = distances[current] + cost;
        previous[node] = current;
      }
    });
  }
  const route = [];
  for (let at = end; at !== -1; at = previous[at]) {
    route.push(ROAD_GRAPH.nodes[at]);
    if (at === start) break;
  }
  return route.reverse();
}
