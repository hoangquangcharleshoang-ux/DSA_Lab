import { AlgorithmStep } from '../types';

export const dijkstraPseudocode = [
  'procedure Dijkstra(Graph, source):',
  '  for each vertex v in Graph:',
  '    dist[v] = INFINITY, pre[v] = NULL, known[v] = false',
  '  dist[source] = 0',
  '  while there are unknown vertices:',
  '    u = vertex with minimum dist among unknown vertices',
  '    known[u] = true',
  '    for each neighbor v of u:',
  '      if not known[v] and dist[u] + weight(u, v) < dist[v]:',
  '        dist[v] = dist[u] + weight(u, v)',
  '        pre[v] = u'
];

interface Edge {
  u: string;
  v: string;
  w: number;
}

export function generateDijkstraSteps(
  nodes: string[],
  edges: Edge[],
  source: string,
  target: string,
  directed: boolean
): AlgorithmStep[] {
  // Check for negative weights
  const negativeEdge = edges.find(e => e.w < 0);
  if (negativeEdge) {
    throw new Error(`Cảnh báo: Đồ thị chứa cạnh âm (${negativeEdge.u} - ${negativeEdge.v}: ${negativeEdge.w}). Thuật toán Dijkstra không hỗ trợ trọng số âm!`);
  }

  const steps: AlgorithmStep[] = [];
  let stepId = 0;

  // Build adjacency list
  const adj: Record<string, { to: string; weight: number }[]> = {};
  nodes.forEach(n => {
    adj[n] = [];
  });

  edges.forEach(e => {
    if (adj[e.u]) adj[e.u].push({ to: e.v, weight: e.w });
    if (!directed && adj[e.v]) {
      adj[e.v].push({ to: e.u, weight: e.w });
    }
  });

  // State maps
  const dist: Record<string, number> = {};
  const pre: Record<string, string | null> = {};
  const known: Record<string, boolean> = {};

  nodes.forEach(n => {
    dist[n] = Infinity;
    pre[n] = null;
    known[n] = false;
  });

  dist[source] = 0;

  const addStep = (
    lineIndex: number,
    u: string | null,
    highlightedEdges: [string, string][],
    desc: string,
    exp: string,
    change?: {
      type: 'init' | 'source-key' | 'pop' | 'relax-success' | 'relax-fail' | 'complete' | 'disconnected';
      vertex: string | null;
      oldDist?: number;
      newDist?: number;
      oldPre?: string | null;
      newPre?: string | null;
      targetWeight?: number;
    }
  ) => {
    const getPriorityQueueState = () => {
      const pq: { vertex: string; dist: number; parent: string | null }[] = [];
      nodes.forEach(n => {
        if (!known[n]) {
          pq.push({
            vertex: n,
            dist: dist[n],
            parent: pre[n]
          });
        }
      });
      pq.sort((a, b) => {
        if (a.dist !== b.dist) {
          return a.dist - b.dist;
        }
        return a.vertex.localeCompare(b.vertex);
      });
      return pq;
    };

    steps.push({
      id: `dijkstra_step_${stepId++}`,
      pseudocodeLine: lineIndex,
      variables: {
        'Đỉnh hiện tại (u)': u || 'Chưa xét',
        'Nguồn (source)': source,
        'Đích (target)': target,
        'Số đỉnh đã đóng': Object.values(known).filter(Boolean).length
      },
      dataState: {
        dist: { ...dist },
        pre: { ...pre },
        known: { ...known },
        highlightedEdges: [...highlightedEdges],
        activeNode: u,
        nodes: [...nodes],
        priorityQueue: getPriorityQueueState(),
        change: change || { type: 'init', vertex: null }
      },
      highlights: u ? [nodes.indexOf(u)] : [],
      description: desc,
      explanation: exp,
      complexityNote: 'Thời gian: O(E log V) sử dụng Min-Heap (Hàng đợi ưu tiên). Không gian: O(V) để lưu khoảng cách và đỉnh đã duyệt.'
    });
  };

  // Step 1: Initial State
  addStep(
    1,
    null,
    [],
    `Khởi tạo các đỉnh: đặt dist toàn bộ = INF, pre = NULL, known = false.`,
    `Chuẩn bị tiến hành Dijkstra từ đỉnh bắt đầu ${source}. Tất cả khoảng cách ban đầu đều coi là vô cực trừ đỉnh nguồn có khoảng cách là 0.`,
    { type: 'init', vertex: null }
  );

  // Step 2: Set source cost = 0
  addStep(
    3,
    null,
    [],
    `Đặt dist[${source}] = 0.`,
    `Khoảng cách từ đỉnh xuất phát ${source} đến chính nó luôn bằng 0.`,
    { type: 'source-key', vertex: source, oldDist: Infinity, newDist: 0, oldPre: null, newPre: null }
  );

  while (true) {
    // Find min unknown vertex u
    let u: string | null = null;
    let minDist = Infinity;

    nodes.forEach(n => {
      if (!known[n] && dist[n] < minDist) {
        minDist = dist[n];
        u = n;
      }
    });

    if (u === null || minDist === Infinity) {
      break; // End of reachable nodes
    }

    addStep(
      5,
      u,
      [],
      `Chọn đỉnh u = ${u} có khoảng cách nhỏ nhất trong các đỉnh chưa xét (dist[${u}] = ${dist[u]}).`,
      `Tại bước tham lam này, đỉnh ${u} được chọn để cập nhật (relax) các lân cận của nó vì khoảng cách dist[${u}] đã được tối ưu hóa tối đa.`,
      { type: 'pop', vertex: u, newDist: dist[u], newPre: pre[u] }
    );

    // Close u
    known[u] = true;
    addStep(
      6,
      u,
      [],
      `Đánh dấu đỉnh u = ${u} đã hoàn tất (known = true).`,
      `Đỉnh ${u} giờ đây được đưa vào tập đóng. Đường đi ngắn nhất từ ${source} đến ${u} được chốt vững chắc.`,
      { type: 'pop', vertex: u, newDist: dist[u], newPre: pre[u] } // Kept as pop details, known confirmed
    );

    if (u === target) {
      addStep(
        6,
        u,
        [],
        `Đã tìm thấy đích đến ${target}! Dừng thuật toán Dijkstra sớm.`,
        `Chúng ta đã xác định thành công khoảng cách ngắn nhất đến đỉnh đích ${target} là ${dist[target]}. Tiến hành kết thúc.`,
        { type: 'complete', vertex: target }
      );
      break;
    }

    // Relax neighbors
    const neighbors = adj[u] || [];
    for (const edge of neighbors) {
      const v = edge.to;
      const w = edge.weight;

      if (!known[v]) {
        const potential = dist[u] + w;
        if (potential < dist[v]) {
          const oldVal = dist[v];
          const oldPre = pre[v];
          dist[v] = potential;
          pre[v] = u;

          addStep(
            8,
            u,
            [[u, v]],
            `Cập nhật cạnh ${u} → ${v} (weight = ${w}): dist[${v}] được giảm từ ${oldVal === Infinity ? 'INF' : oldVal} xuống ${potential}. Đặt pre[${v}] = ${u}.`,
            `Nới lỏng (relaxation): Ta tìm thấy một con đường tốt hơn để tới ${v} đi vòng qua ${u}. Có tổng chi phí: ${dist[u]} + ${w} = ${potential}.`,
            { type: 'relax-success', vertex: v, oldDist: oldVal, newDist: potential, oldPre, newPre: u, targetWeight: w }
          );
        } else {
          addStep(
            8,
            u,
            [[u, v]],
            `Xét cạnh ${u} → ${v} (weight = ${w}): Giữ nguyên vì đi qua ${u} tốn ${potential} >= dist[${v}] (${dist[v]}).`,
            `Nối lỏng thất bại: Đường đi qua đỉnh hiện tại không tối ưu hơn đường cũ.`,
            { type: 'relax-fail', vertex: v, oldDist: dist[v], newDist: dist[v], oldPre: pre[v], newPre: pre[v], targetWeight: w }
          );
        }
      }
    }
  }

  // Final Step: reconstruct path
  const path: string[] = [];
  if (dist[target] !== Infinity) {
    let curr: string | null = target;
    while (curr !== null) {
      path.unshift(curr);
      curr = pre[curr];
    }
    
    // final success step
    steps.push({
      id: `dijkstra_step_${stepId++}`,
      pseudocodeLine: 0,
      variables: {
        'Hành trình': path.join(' → '),
        'Tổng chi phí': dist[target],
        'Trạng thái': 'Đã hoàn tất tìm kiếm ngắn nhất'
      },
      dataState: {
        dist: { ...dist },
        pre: { ...pre },
        known: { ...known },
        highlightedEdges: [],
        path,
        nodes: [...nodes],
        priorityQueue: [],
        change: { type: 'complete', vertex: null }
      },
      highlights: [],
      description: `Hoàn tất Dijkstra: Đường đi ngắn nhất từ ${source} đến ${target} là: ${path.join(' → ')} với tổng chi phí ${dist[target]}.`,
      explanation: `Truy vết ngược dòng từ ${target} thông qua mảng lưu vết pre[] đến khi chạm về đỉnh nguồn ${source}. Cây đường đi ngắn nhất hoạt động chuẩn xác.`,
      complexityNote: 'Thời gian: O(E log V) sử dụng Min-Heap (Hàng đợi ưu tiên). Không gian: O(V) để lưu khoảng cách và đỉnh đã duyệt.'
    });
  } else {
    steps.push({
      id: `dijkstra_step_${stepId++}`,
      pseudocodeLine: 0,
      variables: {
        'Hành trình': 'Không có đường đi',
        'Tổng chi phí': 'INF',
        'Trạng thái': 'Không liên thông'
      },
      dataState: {
        dist: { ...dist },
        pre: { ...pre },
        known: { ...known },
        highlightedEdges: [],
        path: [],
        nodes: [...nodes],
        priorityQueue: [],
        change: { type: 'disconnected', vertex: null }
      },
      highlights: [],
      description: `Không thể tìm thấy đường đi từ ${source} đến ${target}.`,
      explanation: `Khoảng cách đến ${target} bằng vô cùng (INF), chứng tỏ không tồn tại bất cứ cạnh nối tiếp liên thông nào dẫn từ ${source} tới ${target}.`
    });
  }

  return steps;
}
