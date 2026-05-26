import { AlgorithmStep } from '../types';
import { SimulatorGraph } from './bfs';

export const dfsPseudocode = [
  'procedure DFS(graph, start):',
  '  S = empty Stack',
  '  S.push(start)',
  '  while S is not empty:',
  '    u = S.pop()',
  '    if u is not visited:',
  '      visited.add(u)',
  '      for each neighbor v of u:',
  '        if v is not visited: S.push(v)'
];

export function generateDFSSteps(graph: SimulatorGraph, startNode: number): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  const adj = graph.adjacencyList;
  const visited: Set<number> = new Set();
  const stack: number[] = [];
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
      id: `dfs_${stepCount++}`,
      pseudocodeLine: line,
      variables: vars,
      dataState: {
        visited: Array.from(visited),
        stack: [...stack],
        current: vars.current,
        order: [...searchOrder]
      },
      highlights: hl,
      description: desc,
      explanation: exp,
      complexityNote: 'Thời gian: O(V + E). Không gian: O(V) do dùng ngăn xếp Stack phục vụ thám sát độ sâu.'
    });
  };

  addStep(
    1,
    { stack: '[]', visited: '{}', current: '-' },
    [startNode],
    `Khởi động DFS đồ thị từ đỉnh tuyển mộ ${getLabel(startNode)}. Khởi tạo Stack rỗng và tập visited = {}.`,
    `Chuẩn bị tiến hành duyệt sâu (DFS) thông qua ngăn xếp.`
  );

  stack.push(startNode);
  addStep(
    2,
    { stack: `[${stack.map(getLabel).join(', ')}]`, visited: '{}', current: '-' },
    [startNode],
    `Đẩy đỉnh bắt đầu ${getLabel(startNode)} vào Stack.`,
    `Chuẩn bị vòng lặp chính của đồ thị DFS.`
  );

  while (stack.length > 0) {
    const current = stack.pop()!;

    if (!visited.has(current)) {
      visited.add(current);
      searchOrder.push(current);

      addStep(
        4,
        { stack: `[${stack.map(getLabel).join(', ')}]`, visited: `{${Array.from(visited).map(getLabel).join(', ')}}`, current: getLabel(current) },
        [current],
        `Lọc đỉnh u = ${getLabel(current)} ra khỏi Stack (pop).`,
        `Tháo phần tử trên cùng của ngăn xếp thám hiểm.`
      );

      const neighbors = adj[current] || [];
      const unvisited = neighbors.filter(v => !visited.has(v));

      addStep(
        7,
        { stack: `[${stack.map(getLabel).join(', ')}]`, visited: `{${Array.from(visited).map(getLabel).join(', ')}}`, current: getLabel(current) },
        [current, ...unvisited],
        `Xét lân cận chưa duyệt của ${getLabel(current)}: [${unvisited.map(getLabel).join(', ')}].`,
        `Tìm kiếm các liên kết trực diện thuộc u chưa được thăm để bồi đắp thám hiểm.`
      );

      // Push neighbors in reverse order to keep alphabetical traversal order nice
      for (let i = neighbors.length - 1; i >= 0; i--) {
        const neighbor = neighbors[i];
        if (!visited.has(neighbor)) {
          stack.push(neighbor);
          addStep(
            8,
            { stack: `[${stack.map(getLabel).join(', ')}]`, visited: `{${Array.from(visited).map(getLabel).join(', ')}}`, current: getLabel(current) },
            [neighbor],
            `Đẩy đỉnh kề ${getLabel(neighbor)} chưa duyệt vào Stack.`,
            `Nút ${getLabel(neighbor)} được nạp vào Stack để khám phá sâu hơn trong chu kỳ sau.`
          );
        }
      }
    } else {
      addStep(
        5,
        { stack: `[${stack.map(getLabel).join(', ')}]`, visited: `{${Array.from(visited).map(getLabel).join(', ')}}`, current: getLabel(current) },
        [current],
        `Đỉnh ${getLabel(current)} bật ra vốn dĩ đã có trong tập viếng thăm (visited). Bỏ qua.`,
        `Tránh rơi vào thòng lặp vô bờ bến do đỉnh đã hoàn tất xử lý.`
      );
    }
  }

  addStep(
    3,
    { stack: '[]', visited: `{${Array.from(visited).map(getLabel).join(', ')}}`, current: '-' },
    [],
    `Xử lý Stack rỗng. Hoàn tất duyệt DFS. Thứ tự duyệt: [${searchOrder.map(getLabel).join(' -> ')}].`,
    `Tất cả các đỉnh thám sát theo mốc liên kết chiều sâu đã kết thúc thành công.`
  );

  return steps;
}
