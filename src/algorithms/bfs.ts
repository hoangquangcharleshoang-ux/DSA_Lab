import { AlgorithmStep } from '../types';

export const bfsPseudocode = [
  'procedure BFS(graph, start):',
  '  Q = empty Queue',
  '  visited = {start}',
  '  Q.push(start)',
  '  while Q is not empty:',
  '    u = Q.pop_front()',
  '    for each neighbor v of u:',
  '      if v is not visited:',
  '        visited.add(v)',
  '        Q.push(v)'
];

const nodeLabels = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

export interface SimulatorGraph {
  nodes: { id: number; label: string }[];
  adjacencyList: Record<number, number[]>;
}

export function generateBFSSteps(graph: SimulatorGraph, startNode: number): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  const adj = graph.adjacencyList;
  const visited: Set<number> = new Set();
  const queue: number[] = [];
  const searchOrder: number[] = [];
  let stepCount = 0;

  const getLabel = (id: number) => graph.nodes.find(n => n.id === id)?.label || `N_${id}`;

  const addStep = (
    line: number,
    vars: Record<string, string | number | boolean>,
    hl: number[],
    desc: string,
    exp: string
  ) => {
    steps.push({
      id: `bfs_${stepCount++}`,
      pseudocodeLine: line,
      variables: vars,
      dataState: {
        visited: Array.from(visited),
        queue: [...queue],
        current: vars.current,
        order: [...searchOrder]
      },
      highlights: hl,
      description: desc,
      explanation: exp,
      complexityNote: 'Thời gian: O(V + E) với V là đỉnh, E là cạnh. Không gian: O(V) lưu trữ Queue.'
    });
  };

  addStep(
    1,
    { queue: '[]', visited: '{}', current: '-' },
    [startNode],
    `Bắt đầu BFS đồ thị từ đỉnh khởi sinh ${getLabel(startNode)}. Khởi tạo Queue và tập visited = {}.`,
    `Chuẩn bị tiến hành duyệt ưu tiên chiều rộng (BFS). Thêm mốc đỉnh khởi đầu vào hàng đợi.`
  );

  queue.push(startNode);
  visited.add(startNode);
  addStep(
    3,
    { queue: `[${queue.map(getLabel).join(', ')}]`, visited: `{${Array.from(visited).map(getLabel).join(', ')}}`, current: '-' },
    [startNode],
    `Thêm đỉnh ${getLabel(startNode)} vào Queue và đánh dấu đã duyệt (visited).`,
    `Đỉnh khởi điểm được ưu tiên xếp vào hàng đợi BFS.`
  );

  while (queue.length > 0) {
    const current = queue.shift()!;
    searchOrder.push(current);

    addStep(
      5,
      { queue: `[${queue.map(getLabel).join(', ')}]`, visited: `{${Array.from(visited).map(getLabel).join(', ')}}`, current: getLabel(current) },
      [current],
      `Lấy đỉnh u = ${getLabel(current)} ra khỏi hàng đợi (pop_front) để xử lý.`,
      `Đỉnh ${getLabel(current)} được gỡ bỏ khỏi đầu hàng đợi để bắt đầu quét các lân cận.`
    );

    const neighbors = adj[current] || [];
    addStep(
      6,
      { queue: `[${queue.map(getLabel).join(', ')}]`, visited: `{${Array.from(visited).map(getLabel).join(', ')}}`, current: getLabel(current) },
      [current, ...neighbors],
      `Xét các đỉnh lân cận kề của ${getLabel(current)}: [${neighbors.map(getLabel).join(', ')}].`,
      `Tìm kiếm tất cả các liên kết trực diện thuộc đỉnh ${getLabel(current)}.`
    );

    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
        addStep(
          9,
          { queue: `[${queue.map(getLabel).join(', ')}]`, visited: `{${Array.from(visited).map(getLabel).join(', ')}}`, current: getLabel(current) },
          [neighbor],
          `Đỉnh kề ${getLabel(neighbor)} chưa được viếng thăm. Đánh dấu visited và xếp nó vào Queue.`,
          `Tìm thấy đỉnh mới chưa từng đi qua, ta xếp nó vào cuối hàng đợi để chờ xử lý tiếp theo.`
        );
      } else {
        addStep(
          7,
          { queue: `[${queue.map(getLabel).join(', ')}]`, visited: `{${Array.from(visited).map(getLabel).join(', ')}}`, current: getLabel(current) },
          [neighbor],
          `Đỉnh kề ${getLabel(neighbor)} đã có trong visited. Bỏ qua.`,
          `Tránh quay lại đỉnh cũ để bảo toàn tính chu trình của đồ thị.`
        );
      }
    }
  }

  addStep(
    4,
    { queue: '[]', visited: `{${Array.from(visited).map(getLabel).join(', ')}}`, current: '-' },
    [],
    `Hàng đợi rỗng. Kết thúc thuật toán BFS. Thứ tự duyệt: [${searchOrder.map(getLabel).join(' -> ')}].`,
    `Tất cả các đỉnh kề lục của thành phần liên thông đã được viếng thăm hoàn toàn.`
  );

  return steps;
}
