import { AlgorithmStep } from '../types';
import { SimulatorGraph } from './bfs';

export const connectedComponentsPseudocode = [
  'procedure ConnectedComponents(graph):',
  '  visited = {}',
  '  count = 0',
  '  for each vertex v in graph:',
  '    if v is not visited:',
  '      count++',
  '      BFS/DFS to visit all nodes in v\'s component'
];

export function generateConnectedComponentsSteps(graph: SimulatorGraph): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  const adj = graph.adjacencyList;
  const visited: Set<number> = new Set();
  let componentCount = 0;
  const components: Record<number, number[]> = {}; // componentIndex -> nodeIds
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
      id: `cc_${stepCount++}`,
      pseudocodeLine: line,
      variables: vars,
      dataState: {
        visited: Array.from(visited),
        components: JSON.parse(JSON.stringify(components)),
        componentCount
      },
      highlights: hl,
      description: desc,
      explanation: exp,
      complexityNote: 'Thời gian: O(V + E) vì duyệt qua toàn bộ đỉnh và cạnh của tổng thể đồ thị. Không gian: O(V).'
    });
  };

  addStep(
    1,
    { visited: '{}', componentCount: 0, current_v: '-' },
    [],
    'Bắt đầu tìm kiếm các thành phần liên thông trên đồ thị.',
    'Duyệt tuần tự qua từng đỉnh của đồ thị để xem đỉnh nào chưa được ghé thăm. Mỗi đỉnh chưa ghé thăm là điểm khởi đầu cho một thành phần liên thông mới.'
  );

  for (const node of graph.nodes) {
    const v = node.id;
    addStep(
      3,
      { visited: `{${Array.from(visited).map(getLabel).join(', ')}}`, componentCount, current_v: getLabel(v) },
      [v],
      `Xét đỉnh v = ${getLabel(v)}.`,
      `Kiểm tra xem đỉnh ${getLabel(v)} đã thuộc thành phần liên thông nào đã duyệt trước đó chưa.`
    );

    if (!visited.has(v)) {
      componentCount++;
      components[componentCount] = [];
      addStep(
        5,
        { visited: `{${Array.from(visited).map(getLabel).join(', ')}}`, componentCount, current_v: getLabel(v) },
        [v],
        `Đỉnh ${getLabel(v)} chưa từng được ghé viếng. Khởi tạo Thành phần liên thông #${componentCount}.`,
        `Phát hiện đỉnh mới ngoài các phân vùng cũ. Chúng ta khởi tạo thành phần liên thông thứ ${componentCount} và chạy BFS/DFS từ đây.`
      );

      // Simple BFS to explore this component
      const queue: number[] = [v];
      visited.add(v);
      components[componentCount].push(v);

      addStep(
        6,
        { visited: `{${Array.from(visited).map(getLabel).join(', ')}}`, componentCount, queue: `[${queue.map(getLabel).join(', ')}]` },
        [v],
        `Đưa đỉnh gốc ${getLabel(v)} vào hàng đợi để thám hiểm thành phần liên thông #${componentCount}.`,
        `Bắt đầu tiến hành duyệt BFS từ đỉnh ${getLabel(v)} để loang rộng tìm thế tất cả các nút kết nối với nó.`
      );

      while (queue.length > 0) {
        const u = queue.shift()!;
        const neighbors = adj[u] || [];

        for (const neighbor of neighbors) {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            queue.push(neighbor);
            components[componentCount].push(neighbor);

            addStep(
              6,
              { visited: `{${Array.from(visited).map(getLabel).join(', ')}}`, componentCount, queue: `[${queue.map(getLabel).join(', ')}]` },
              [neighbor],
              `Ghé thăm thêm đỉnh ${getLabel(neighbor)} kề với ${getLabel(u)}. Cho nhập quần thể liên thông #${componentCount}.`,
              `Các đỉnh có kết nối gián tiếp hoặc trực tiếp đều được thu nạp vào cùng một phân khu liên thông.`
            );
          }
        }
      }

      addStep(
        6,
        { visited: `{${Array.from(visited).map(getLabel).join(', ')}}`, componentCount, final_component_members: components[componentCount].map(getLabel).join(', ') },
        components[componentCount],
        `Thành phần liên thông #${componentCount} hoàn tất gồm: [${components[componentCount].map(getLabel).join(', ')}].`,
        `Đã loang hết mốc liên kết của nhóm này, không thể tiếp cận thêm đỉnh nào khác từ đây.`
      );
    } else {
      addStep(
        4,
        { visited: `{${Array.from(visited).map(getLabel).join(', ')}}`, componentCount, current_v: getLabel(v) },
        [v],
        `Đỉnh ${getLabel(v)} đã được ghé thăm trong thành phần liên thông trước đó. Bỏ qua.`,
        `Đỉnh này đã được phân định nhóm liên thông nên không cần duyệt lại nữa.`
      );
    }
  }

  addStep(
    0,
    { total_components: componentCount },
    [],
    `Kết thúc! Đồ thị có tổng cộng ${componentCount} thành phần liên thông tách biệt.`,
    `Thuật toán phân tích thành phần liên thông kết thúc thắng lợi.`
  );

  return steps;
}
