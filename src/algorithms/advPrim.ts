import { AlgorithmStep } from '../types';

export const primPseudocode = [
  'procedure Prim(Graph, root):',
  '  for each vertex v in Graph:',
  '    key[v] = INFINITY, parent[v] = NULL, known[v] = false',
  '  key[root] = 0',
  '  while there are unknown vertices:',
  '    u = vertex with minimum key among unknown vertices',
  '    known[u] = true',
  '    for each neighbor v of u:',
  '      if not known[v] and weight(u, v) < key[v]:',
  '        parent[v] = u, key[v] = weight(u, v)'
];

interface Edge {
  u: string;
  v: string;
  w: number;
}

export function generatePrimSteps(
  nodes: string[],
  edges: Edge[],
  root: string
): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  let stepId = 0;

  // Build adjacency list (as undirected)
  const adj: Record<string, { to: string; weight: number }[]> = {};
  nodes.forEach(n => {
    adj[n] = [];
  });
  edges.forEach(e => {
    if (adj[e.u]) adj[e.u].push({ to: e.v, weight: e.w });
    if (adj[e.v]) adj[e.v].push({ to: e.u, weight: e.w });
  });

  // State maps
  const key: Record<string, number> = {};
  const parent: Record<string, string | null> = {};
  const known: Record<string, boolean> = {};

  nodes.forEach(n => {
    key[n] = Infinity;
    parent[n] = null;
    known[n] = false;
  });

  key[root] = 0;

  const getMstEdges = (): { u: string; v: string; w: number }[] => {
    const list: { u: string; v: string; w: number }[] = [];
    nodes.forEach(n => {
      const p = parent[n];
      if (p !== null && known[n]) {
        // Find corresponding edge weight
        const edge = adj[p]?.find(x => x.to === n);
        list.push({ u: p, v: n, w: edge ? edge.weight : 0 });
      }
    });
    return list;
  };

  const getMstCost = (): number => {
    return getMstEdges().reduce((acc, current) => acc + current.w, 0);
  };

  const addStep = (
    lineIndex: number,
    u: string | null,
    activeEdge: [string, string] | null,
    desc: string,
    exp: string,
    change?: {
      type: 'init' | 'root-key' | 'pop' | 'relax-success' | 'relax-fail' | 'complete' | 'disconnected';
      vertex: string | null;
      oldKey?: number;
      newKey?: number;
      oldParent?: string | null;
      newParent?: string | null;
      targetWeight?: number;
    }
  ) => {
    const currentMst = getMstEdges();
    const runningCost = getMstCost();

    const getPriorityQueueState = () => {
      const pq: { vertex: string; key: number; parent: string | null }[] = [];
      nodes.forEach(n => {
        if (!known[n]) {
          pq.push({
            vertex: n,
            key: key[n],
            parent: parent[n]
          });
        }
      });
      pq.sort((a, b) => {
        if (a.key !== b.key) {
          return a.key - b.key;
        }
        return a.vertex.localeCompare(b.vertex);
      });
      return pq;
    };

    steps.push({
      id: `prim_${stepId++}`,
      pseudocodeLine: lineIndex,
      variables: {
        'Đỉnh vừa đóng (u)': u || '-',
        'Cạnh chốt mới': activeEdge ? `${activeEdge[0]} - ${activeEdge[1]}` : '-',
        'Số đỉnh trong MST': Object.values(known).filter(Boolean).length,
        'Tổng chi phí MST': runningCost
      },
      dataState: {
        key: { ...key },
        parent: { ...parent },
        known: { ...known },
        mstEdges: currentMst,
        totalCost: runningCost,
        activeNode: u,
        activeEdge,
        nodes: [...nodes],
        priorityQueue: getPriorityQueueState(),
        change: change || { type: 'init', vertex: null }
      },
      highlights: u ? [nodes.indexOf(u)] : [],
      description: desc,
      explanation: exp,
      complexityNote: `Thời gian: O(E log V) sử dụng Min-Heap (Hàng đợi ưu tiên). Không gian: O(V) để lưu khoảng cách cầu tối giản.`
    });
  };

  // Step 1: Initial State
  addStep(
    1,
    null,
    null,
    `Khởi tạo: Đặt key toàn bộ bằng INF, parent = NULL, known = false.`,
    `Chuẩn bị tiến hành Prim từ đỉnh nguồn ${root}. Tất cả chi phí liên kết ban đầu đều là vô cực để sẵn sàng cập nhật.`,
    { type: 'init', vertex: null }
  );

  // Step 2: Set root key = 0
  addStep(
    3,
    null,
    null,
    `Đặt chi phí khởi điểm key[${root}] = 0.`,
    `Bắt tay xây dựng cây khung từ đỉnh hạt nhân ${root}. Vì đây là đỉnh mầm đầu tiên của cây nên không tốn chi phí dây nối.`,
    { type: 'root-key', vertex: root, oldKey: Infinity, newKey: 0, oldParent: null, newParent: null }
  );

  while (true) {
    // Find min unknown node u
    let u: string | null = null;
    let minKey = Infinity;

    nodes.forEach(n => {
      if (!known[n] && key[n] < minKey) {
        minKey = key[n];
        u = n;
      }
    });

    if (u === null || minKey === Infinity) {
      break; // No more reachable unvisited vertices
    }

    // Select u into MST
    known[u] = true;
    const selectedEdge: [string, string] | null = parent[u] ? [parent[u]!, u] : null;

    addStep(
      6,
      u,
      selectedEdge,
      `Chọn đỉnh u = ${u} có key nhỏ nhất trong các đỉnh chưa mở (key[${u}] = ${key[u]}). Chốt nạp vào MST.`,
      selectedEdge
        ? `Thêm đỉnh ${u} vào cây khung nhỏ nhất thông qua sợi dây kết nối ngắn nhất hiện có từ ${parent[u]} tới ${u} có trọng số là ${key[u]}.`
        : `Nạp đỉnh hạt giống ${u} vào MST để khai sinh cây.`,
      { type: 'pop', vertex: u, newKey: key[u], newParent: parent[u] }
    );

    // Relax neighbors of u
    const neighbors = adj[u] || [];
    for (const edge of neighbors) {
      const v = edge.to;
      const w = edge.weight;

      if (!known[v]) {
        if (w < key[v]) {
          const oldKey = key[v];
          const oldParent = parent[v];
          key[v] = w;
          parent[v] = u;

          addStep(
            8,
            u,
            [u, v],
            `Nới lỏng cạnh ${u} - ${v}: Trọng số ${w} nhỏ hơn chi phí cũ ${oldKey === Infinity ? 'INF' : oldKey}. Sửa lại key[${v}] = ${w}, parent[${v}] = ${u}.`,
            `Cập nhật: Có dây nối ngắn hơn từ khối cây hiện tại tới đỉnh ngoài ${v} thông qua đầu cầu ${u} với giá rẻ chỉ tốn ${w}.`,
            { type: 'relax-success', vertex: v, oldKey, newKey: w, oldParent, newParent: u, targetWeight: w }
          );
        } else {
          addStep(
            8,
            u,
            [u, v],
            `Xét cạnh kề ${u} - ${v}: Giữ nguyên chi phí key[${v}] = ${key[v]} vì đường nối hiện hành trọng số ${w} đắt đỏ hơn.`,
            `Do dây nối sẵn có đi đến ${v} bền bỉ và rẻ hơn chi phí từ cầu mới ${u}, ta quyết định bảo tồn đường nối cũ.`,
            { type: 'relax-fail', vertex: v, oldKey: key[v], newKey: key[v], oldParent: parent[v], newParent: parent[v], targetWeight: w }
          );
        }
      }
    }
  }

  // Check disconnected components
  const unreachable = nodes.filter(n => !known[n]);
  if (unreachable.length > 0) {
    addStep(
      4,
      null,
      null,
      `Cảnh báo: Đồ thị chứa các thành phần không liên thông! Không thể xây dựng một Cây khung duy nhất ôm hết đỉnh.`,
      `Các đỉnh [${unreachable.join(', ')}] bị chia cắt và chia tách độc lập, không tồn tại bất kỳ con đường nào nối tới hạt nhân ${root}.`,
      { type: 'disconnected', vertex: null }
    );
  } else {
    // Final Success step
    const finalMst = getMstEdges();
    const finalCost = getMstCost();

    steps.push({
      id: `prim_${stepId++}`,
      pseudocodeLine: 0,
      variables: {
        'Số đỉnh đã liên thông': nodes.length,
        'Tổng trọng số MST': finalCost,
        'Trạng thái': 'MST liên hoàn thành công'
      },
      dataState: {
        key: { ...key },
        parent: { ...parent },
        known: { ...known },
        mstEdges: finalMst,
        totalCost: finalCost,
        activeNode: null,
        activeEdge: null,
        nodes: [...nodes],
        priorityQueue: [],
        change: { type: 'complete', vertex: null }
      },
      highlights: [],
      description: `Thuật toán Prim hoàn thành xuất sắc! Thu hoạch cây khung cực tiểu gồm ${finalMst.length} cạnh, tổng chi phí là ${finalCost}.`,
      explanation: `Các liên kết chốt được gom bao gồm: ${finalMst.map(e => `[${e.u}-${e.v}:${e.w}]`).join(', ')}. Quá trình loang từ mầm đã bao phủ tất cả các đỉnh an toàn.`,
      complexityNote: `Thời gian: O(E log V) sử dụng Min-Heap (Hàng đợi ưu tiên). Không gian: O(V) để lưu khoảng cách cầu tối giản.`
    });
  }

  return steps;
}
