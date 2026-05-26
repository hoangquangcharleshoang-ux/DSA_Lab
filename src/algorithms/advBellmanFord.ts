import { AlgorithmStep } from '../types';

export const bellmanFordPseudocode = [
  'procedure BellmanFord(Graph, source):',
  '  for each vertex v in Graph:',
  '    dist[v] = INFINITY, parent[v] = NULL',
  '  dist[source] = 0',
  '  for iteration from 1 to |V| - 1:',
  '    for each edge (u, v) in Graph:',
  '      if dist[u] + weight(u, v) < dist[v]:',
  '        dist[v] = dist[u] + weight(u, v)',
  '        parent[v] = u',
  '  for each edge (u, v) in Graph:',
  '    if dist[u] + weight(u, v) < dist[v]:',
  '      return "Phát hiện chu trình âm!"'
];

interface Edge {
  u: string;
  v: string;
  w: number;
}

export function generateBellmanFordSteps(
  nodes: string[],
  edges: Edge[],
  source: string,
  directed: boolean
): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  let stepId = 0;

  const dist: Record<string, number> = {};
  const parent: Record<string, string | null> = {};

  // Init
  nodes.forEach(n => {
    dist[n] = Infinity;
    parent[n] = null;
  });
  dist[source] = 0;

  const addStep = (
    lineIndex: number,
    iter: number,
    activeEdge: [string, string] | null,
    desc: string,
    exp: string,
    errorObj?: { hasCycle: boolean; cycleEdge: [string, string] }
  ) => {
    steps.push({
      id: `bellman_step_${stepId++}`,
      pseudocodeLine: lineIndex,
      variables: {
        'Vòng lặp': iter === 0 ? 'Khởi tạo' : iter <= nodes.length - 1 ? `${iter}/${nodes.length - 1}` : 'Kiểm tra chu trình âm',
        'Cạnh đang xét': activeEdge ? `${activeEdge[0]} → ${activeEdge[1]}` : 'Chưa xét',
        'Nguồn (source)': source,
        'Chu trình âm': errorObj?.hasCycle ? 'CÓ (PHÁT HIỆN!)' : 'Không có'
      },
      dataState: {
        dist: { ...dist },
        parent: { ...parent },
        activeEdge,
        iteration: iter,
        hasNegativeCycle: errorObj?.hasCycle || false,
        cycleEdge: errorObj?.cycleEdge || null,
        nodes: [...nodes]
      },
      highlights: activeEdge ? [nodes.indexOf(activeEdge[0]), nodes.indexOf(activeEdge[1])] : [],
      description: desc,
      explanation: exp,
      complexityNote: `Thời gian: O(V * E). Không gian: O(V) để theo dõi khoảng cách và đỉnh cha hữu hiệu.`
    });
  };

  // Step 1: Init variables
  addStep(
    1,
    0,
    null,
    `Khởi tạo: Đặt khoảng cách toàn bộ đỉnh bằng INF và parent = NULL.`,
    `Tất cả mọi đỉnh ban đầu chưa thể tiếp cận nên khoảng cách là vô cực, ngoại trừ nguồn (${source}).`
  );

  addStep(
    3,
    0,
    null,
    `Đặt dist[${source}] = 0.`,
    `Khoảng cách từ nguồn xuất phát ${source} đến chính nó luôn bằng 0.`
  );

  let updatedInAnyIteration = false;

  // Loops |V| - 1 times
  for (let i = 1; i <= nodes.length - 1; i++) {
    let iterationUpdated = false;

    // We can show steps for edges
    for (const edge of edges) {
      const u = edge.u;
      const v = edge.v;
      const w = edge.w;

      // Relax (u, v) and also (v, u) if undirected
      const edgesToRelax = [{ from: u, to: v, weight: w }];
      if (!directed) {
        edgesToRelax.push({ from: v, to: u, weight: w });
      }

      for (const req of edgesToRelax) {
        const fromNode = req.from;
        const toNode = req.to;
        const weight = req.weight;

        if (dist[fromNode] === Infinity) {
          addStep(
            6,
            i,
            [fromNode, toNode],
            `Xét cạnh ${fromNode} → ${toNode} (trọng số = ${weight}) tại vòng lặp ${i}: Bỏ qua vì dist[${fromNode}] = INF.`,
            `Do đỉnh nguồn chưa mở lối tới ${fromNode}, ta chưa thể nới lỏng cạnh này.`
          );
          continue;
        }

        const potential = dist[fromNode] + weight;
        if (potential < dist[toNode]) {
          const oldVal = dist[toNode];
          dist[toNode] = potential;
          parent[toNode] = fromNode;
          iterationUpdated = true;
          updatedInAnyIteration = true;

          addStep(
            7,
            i,
            [fromNode, toNode],
            `Nới lỏng cạnh ${fromNode} → ${toNode}: dist[${toNode}] giảm từ ${oldVal === Infinity ? 'INF' : oldVal} xuống ${potential}. parent[${toNode}] = ${fromNode}.`,
            `Tìm thấy đường ngắn hơn tới ${toNode} bằng cách đi qua ${fromNode}. Trọng số mới: ${dist[fromNode]} + ${weight} = ${potential}.`
          );
        } else {
          addStep(
            6,
            i,
            [fromNode, toNode],
            `Xét cạnh ${fromNode} → ${toNode}: Giữ nguyên vì đi qua ${fromNode} tốn ${potential} >= dist[${toNode}] (${dist[toNode]}).`,
            `Đường đi hiện tại qua ${fromNode} không tốt hơn các phương án đã tìm trước đó.`
          );
        }
      }
    }

    if (!iterationUpdated) {
      addStep(
        4,
        i,
        null,
        `Vòng lặp ${i}: Không có cập nhật nào xảy ra! Kết thúc sớm thuật toán Bellman-Ford ở chu kỳ này.`,
        `Nếu một vòng lặp nới lỏng diễn ra mà không đổi khoảng cách bất kỳ đỉnh nào, tức là đồ thị đã đạt mốc đường ngắn nhất tối ưu.`
      );
      break;
    }
  }

  // Cycle Detection Step from line 10
  let hasNegativeCycle = false;
  let cycleEdge: [string, string] | null = null;

  for (const edge of edges) {
    const u = edge.u;
    const v = edge.v;
    const w = edge.w;

    const testCycles = [{ from: u, to: v, weight: w }];
    if (!directed) {
      testCycles.push({ from: v, to: u, weight: w });
    }

    for (const req of testCycles) {
      const fromNode = req.from;
      const toNode = req.to;
      const weight = req.weight;

      if (dist[fromNode] !== Infinity && dist[fromNode] + weight < dist[toNode]) {
        hasNegativeCycle = true;
        cycleEdge = [fromNode, toNode];
        dist[toNode] = dist[fromNode] + weight; // update to show error
        
        addStep(
          11,
          nodes.length,
          [fromNode, toNode],
          `Cảnh báo: Phát hiện chu trình âm tại cạnh ${fromNode} → ${toNode}! Khoảng cách giảm tiếp ${dist[fromNode]} + ${weight} < dist[${toNode}].`,
          `Chu trình trọng số âm cho phép chúng ta đi vòng tròn vô hạn để hạ chi phí về âm vô cực. Bellman-Ford không thể đưa về đáp án tối ưu!`,
          { hasCycle: true, cycleEdge: [fromNode, toNode] }
        );
        break;
      }
    }
    if (hasNegativeCycle) break;
  }

  if (!hasNegativeCycle) {
    addStep(
      10,
      nodes.length,
      null,
      `Thuật toán Bellman-Ford hoàn tất thành công! Không phát hiện chu trình âm.`,
      `Quá trình duyệt nới lỏng kết thúc an toàn, tất cả các đỉnh đã chốt hạ khoảng cách tối thiểu từ đỉnh nguồn.`
    );
  }

  return steps;
}
