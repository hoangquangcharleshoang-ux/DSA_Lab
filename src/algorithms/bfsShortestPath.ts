import { AlgorithmStep } from '../types';
import { SimulatorGraph } from './bfs';

export const bfsShortestPathPseudocode = [
  'procedure BFS_ShortestPath(graph, start, target):',
  '  dist = {all: infinity, start: 0}',
  '  parent = {all: null}',
  '  Q = [start]',
  '  while Q is not empty:',
  '    u = Q.pop_front()',
  '    for each neighbor v of u:',
  '      if dist[v] == infinity:',
  '        dist[v] = dist[u] + 1',
  '        parent[v] = u',
  '        Q.push(v)'
];

export function generateBFSShortestPathSteps(graph: SimulatorGraph, startNode: number, targetNode: number): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  const adj = graph.adjacencyList;
  const dist: Record<number, number> = {};
  const parent: Record<number, number | null> = {};
  const queue: number[] = [];
  let stepCount = 0;

  const getLabel = (id: number) => graph.nodes.find(n => n.id === id)?.label || `N_${id}`;

  const addStep = (
    line: number,
    vars: Record<string, string | number | boolean>,
    hl: number[],
    desc: string,
    exp: string
  ) => {
    // Formulate pretty dist map
    const prettyDist: Record<string, string> = {};
    for (const node of graph.nodes) {
      prettyDist[getLabel(node.id)] = dist[node.id] === Infinity ? 'INF' : dist[node.id]?.toString();
    }

    steps.push({
      id: `shortest_path_${stepCount++}`,
      pseudocodeLine: line,
      variables: vars,
      dataState: {
        dist: prettyDist,
        parent: Object.fromEntries(Object.entries(parent).map(([k, v]) => [getLabel(parseInt(k)), v !== null ? getLabel(v) : 'NULL'])),
        queue: [...queue],
        current: vars.current,
        target: getLabel(targetNode)
      },
      highlights: hl,
      description: desc,
      explanation: exp,
      complexityNote: 'Thời gian: O(V + E) tương đương BFS. Không gian: O(V) lưu trữ cấu trúc đỉnh.'
    });
  };

  // Initialize
  for (const node of graph.nodes) {
    dist[node.id] = Infinity;
    parent[node.id] = null;
  }
  dist[startNode] = 0;
  queue.push(startNode);

  addStep(
    1,
    { queue: `[${getLabel(startNode)}]`, current: '-', target: getLabel(targetNode) },
    [startNode],
    `Khởi tạo: đặt dist[${getLabel(startNode)}] = 0, các đỉnh khác ở mốc vô cực (INF). Thêm ${getLabel(startNode)} vào Queue.`,
    `Tận dụng tính chất lan tỏa đều của BFS để xác định khoảng cách ngắn nhất về số cạnh.`
  );

  let targetFound = false;

  while (queue.length > 0) {
    const current = queue.shift()!;

    addStep(
      5,
      { queue: `[${queue.map(getLabel).join(', ')}]`, current: getLabel(current), target: getLabel(targetNode) },
      [current],
      `Lấy đỉnh u = ${getLabel(current)} ra khỏi hàng đợi để loang khoảng cách.`,
      `Nếu u trùng với đích đến, ta có thể dừng sớm hoặc hoàn tất truy tìm đường đi.`
    );

    if (current === targetNode) {
      targetFound = true;
      addStep(
        5,
        { queue: `[${queue.map(getLabel).join(', ')}]`, current: getLabel(current), target: getLabel(targetNode) },
        [current],
        `Đã tìm thấy đỉnh đích ${getLabel(targetNode)}! Chuẩn bị truy vết tìm đường đi tối ưu.`,
        `Khoảng cách ngắn cực đại đo được chính là dist[${getLabel(targetNode)}] = ${dist[targetNode]}.`
      );
      break;
    }

    const neighbors = adj[current] || [];
    for (const neighbor of neighbors) {
      if (dist[neighbor] === Infinity) {
        dist[neighbor] = dist[current] + 1;
        parent[neighbor] = current;
        queue.push(neighbor);

        addStep(
          8,
          { queue: `[${queue.map(getLabel).join(', ')}]`, current: getLabel(current), target: getLabel(targetNode) },
          [neighbor],
          `Đỉnh kề ${getLabel(neighbor)} chưa được loang. Cập nhật dist[${getLabel(neighbor)}] = dist[${getLabel(current)}] + 1 = ${dist[neighbor]}, đặt parent[${getLabel(neighbor)}] = ${getLabel(current)}.`,
          `Khoảng cách của ${getLabel(neighbor)} được tính thông qua u kế cận trước đó.`
        );
      }
    }
  }

  // Reconstruct path
  const path: string[] = [];
  if (targetFound || dist[targetNode] !== Infinity) {
    let curr: number | null = targetNode;
    while (curr !== null) {
      path.unshift(getLabel(curr));
      curr = parent[curr];
    }

    addStep(
      0,
      { path: path.join(' -> '), distance: dist[targetNode] },
      [],
      `Truy vết đường đi tối ưu từ ${getLabel(startNode)} đến ${getLabel(targetNode)}: ${path.join(' -> ')} (Khoảng cách: ${dist[targetNode]} cạnh).`,
      `Lần vết ngược dòng thuộc tính parent để dựng lên hành trình đi tối thiểu chuẩn nhất.`
    );
  } else {
    addStep(
      0,
      { path: 'Không có đường đi', distance: 'INF' },
      [],
      `Không tồn tại đường đi từ ${getLabel(startNode)} sang ${getLabel(targetNode)}!`,
      `Hai đỉnh nằm ở hai thành phần liên thông hoàn toàn độc lập.`
    );
  }

  return steps;
}
