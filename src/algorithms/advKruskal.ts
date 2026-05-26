import { AlgorithmStep } from '../types';

export const kruskalPseudocode = [
  'procedure Kruskal(Graph):',
  '  MST = empty set',
  '  initialize DSU (each vertex in its own component)',
  '  sort Graph.edges by weight in ascending order',
  '  for each edge (u, v, weight) in sorted edges:',
  '    if find(u) != find(v):',
  '      MST.push((u, v, weight))',
  '      union(u, v)',
  '  return MST'
];

interface Edge {
  u: string;
  v: string;
  w: number;
}

export function generateKruskalSteps(
  nodes: string[],
  edges: Edge[]
): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  let stepId = 0;

  // Make a shallow copy and sort edges by weight
  const sortedEdges = [...edges].sort((a, b) => a.w - b.w);

  // Initialize DSU
  const parent: Record<string, string> = {};
  const rank: Record<string, number> = {};

  nodes.forEach(n => {
    parent[n] = n;
    rank[n] = 0;
  });

  const mstEdges: Edge[] = [];
  let totalCost = 0;

  // DSU operations
  function find(i: string): string {
    let curr = i;
    while (parent[curr] !== curr) {
      // Simple path compression can be modeled, but simple loop is fine too
      curr = parent[curr];
    }
    return curr;
  }

  function unionSets(u: string, v: string): boolean {
    const rootU = find(u);
    const rootV = find(v);
    if (rootU !== rootV) {
      if (rank[rootU] < rank[rootV]) {
        parent[rootU] = rootV;
      } else if (rank[rootU] > rank[rootV]) {
        parent[rootV] = rootU;
      } else {
        parent[rootV] = rootU;
        rank[rootU]++;
      }
      return true;
    }
    return false;
  }

  // Helper to gather DSU components for clean visualization
  function getDsuComponents(): Record<string, string[]> {
    const components: Record<string, string[]> = {};
    nodes.forEach(n => {
      const root = find(n);
      if (!components[root]) {
        components[root] = [];
      }
      components[root].push(n);
    });
    return components;
  }

  const addStep = (
    lineIndex: number,
    activeEdge: Edge | null,
    status: 'CONSIDERING' | 'ACCEPTED' | 'REJECTED' | 'DONE',
    desc: string,
    exp: string
  ) => {
    steps.push({
      id: `kruskal_${stepId++}`,
      pseudocodeLine: lineIndex,
      variables: {
        'Cạnh đang xét': activeEdge ? `${activeEdge.u} - ${activeEdge.v} (w = ${activeEdge.w})` : '-',
        'Trạng thái xét': status,
        'Cạnh MST nhặt': mstEdges.length,
        'Tổng chi phí': totalCost
      },
      dataState: {
        parent: { ...parent },
        rank: { ...rank },
        mstEdges: [...mstEdges],
        totalCost,
        sortedEdges,
        activeEdge,
        status,
        components: getDsuComponents(),
        nodes: [...nodes]
      },
      highlights: activeEdge ? [nodes.indexOf(activeEdge.u), nodes.indexOf(activeEdge.v)] : [],
      description: desc,
      explanation: exp,
      complexityNote: 'Thời gian: O(E log E) cho sắp xếp các cạnh và tối đa O(E alpha(V)) cho các hoạt động của DSU. Không gian: O(V) cho DSU.'
    });
  };

  // Step 1: Initial DSU state
  addStep(
    2,
    null,
    'CONSIDERING',
    `Khởi tạo cấu trúc các thành phần liên thông độc lập (DSU). Mỗi đỉnh tự làm cha của chính nó.`,
    `Tất cả đỉnh ${nodes.join(', ')} ban đầu thuộc các khoảnh rừng cô lập khác nhau. Không hề liên kết cạnh.`
  );

  // Step 2: Show sorted edges list
  addStep(
    3,
    null,
    'CONSIDERING',
    `Đã sắp xếp tăng dần tất cả ${sortedEdges.length} cạnh theo trọng số.`,
    `Để áp dụng nguyên lý tham lam của Kruskal, ta luôn ưu tiên nạp các cạnh rẻ nhất có thể trước: [${sortedEdges.map(e => `${e.u}-${e.v}:${e.w}`).join(', ')}].`
  );

  // Process sorted edges
  for (const edge of sortedEdges) {
    const u = edge.u;
    const v = edge.v;
    const w = edge.w;

    addStep(
      4,
      edge,
      'CONSIDERING',
      `Tính toán thử thách nối cạnh ${u} - ${v} (trọng số = ${w}).`,
      `Kiểm tra xem hai đỉnh ${u} và ${v} có đang nằm trong cùng một thành phần liên thông hay không qua phép tìm gốc find().`
    );

    const rootU = find(u);
    const rootV = find(v);

    if (rootU !== rootV) {
      // Connect
      unionSets(u, v);
      mstEdges.push(edge);
      totalCost += w;

      addStep(
        7,
        edge,
        'ACCEPTED',
        `Chấp nhận cạnh ${u} - ${v} (weight = ${w})! find(${u}) = ${rootU} != find(${v}) = ${rootV}. Tiến hành hợp nhất gốc (Union).`,
        `Thành công: Hai đỉnh thuộc hai vùng biệt lập khác nhau. Thêm cạnh này giúp kết dính các khu, tăng cường cây khung mà không tạo chu trình kín nào.`
      );
    } else {
      // Cycle!
      addStep(
        5,
        edge,
        'REJECTED',
        `Từ chối cạnh ${u} - ${v} (weight = ${w})! find(${u}) == find(${v}) = ${rootU}. Nối lại sẽ tạo chu trình!`,
        `Thất bại: Hai đỉnh đã nằm chung một thành phần liên thông gốc ${rootU}. Vẽ thêm liên kết này chỉ tổ sinh chu trình thừa thãi, vi phạm đặc tính cây khung.`
      );
    }

    // Early stop if MST is completed
    if (mstEdges.length === nodes.length - 1) {
      addStep(
        8,
        null,
        'DONE',
        `Cây khung nhỏ nhất đã thu nạp đủ V - 1 cạnh (${nodes.length - 1} cạnh). Dừng sớm Kruskal.`,
        `Đồ thị đã đạt trạng thái kết dính hoàn hảo thành một cây khung duy nhất liên hoàn.`
      );
      break;
    }
  }

  // Final check if we couldn't connect all nodes
  if (mstEdges.length < nodes.length - 1) {
    addStep(
      8,
      null,
      'DONE',
      `Thuật toán hoàn tất! Đồ thị không liên thông hoàn toàn, chỉ cấu tạo được cây khung cho từng thành phần liên thông biệt lập (Rừng cây khung).`,
      `Đã duyệt tất cả các cạnh nhưng số lượng cạnh tuyển được (${mstEdges.length}) bé hơn V - 1. Tổng chi phí rừng: ${totalCost}.`
    );
  } else {
    // Final step
    steps.push({
      id: `kruskal_${stepId++}`,
      pseudocodeLine: 8,
      variables: {
        'Số cạnh thu nạp': mstEdges.length,
        'Trọng số MST cực tiểu': totalCost,
        'Trạng thái': 'Cây khung MST hoàn hảo'
      },
      dataState: {
        parent: { ...parent },
        rank: { ...rank },
        mstEdges: [...mstEdges],
        totalCost,
        sortedEdges,
        activeEdge: null,
        status: 'DONE',
        components: getDsuComponents(),
        nodes: [...nodes]
      },
      highlights: [],
      description: `Thuật toán Kruskal hoàn tất! Tìm thấy MST tối ưu gồm ${mstEdges.length} cạnh với tổng trọng số cây khung cực đại là: ${totalCost}.`,
      explanation: `Các cạnh được chọn là: ${mstEdges.map(e => `[${e.u}-${e.v}:${e.w}]`).join(', ')}. Disjoint Set Union hoạt động chuẩn mực.`,
      complexityNote: 'Thời gian: O(E log E) cho sắp xếp các cạnh và tối đa O(E alpha(V)) cho các hoạt động của DSU. Không gian: O(V) cho DSU.'
    });
  }

  return steps;
}
