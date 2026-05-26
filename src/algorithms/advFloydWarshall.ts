import { AlgorithmStep } from '../types';

export const floydWarshallPseudocode = [
  'procedure FloydWarshall(Graph):',
  '  initialize D matrix with weights, Next matrix with successors',
  '  for k from 0 to V - 1:',
  '    for i from 0 to V - 1:',
  '      for j from 0 to V - 1:',
  '        if D[i][k] + D[k][j] < D[i][j]:',
  '          D[i][j] = D[i][k] + D[k][j]',
  '          Next[i][j] = Next[i][k]'
];

interface Edge {
  u: string;
  v: string;
  w: number;
}

export function generateFloydWarshallSteps(
  nodes: string[],
  edges: Edge[],
  directed: boolean
): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  let stepId = 0;
  const n = nodes.length;

  // Initialize D (distance) and Next (path) matrices
  const D: Record<string, Record<string, number>> = {};
  const Next: Record<string, Record<string, string | null>> = {};

  nodes.forEach(u => {
    D[u] = {};
    Next[u] = {};
    nodes.forEach(v => {
      if (u === v) {
        D[u][v] = 0;
        Next[u][v] = u;
      } else {
        D[u][v] = Infinity;
        Next[u][v] = null;
      }
    });
  });

  edges.forEach(e => {
    D[e.u][e.v] = e.w;
    Next[e.u][e.v] = e.v;
    if (!directed) {
      D[e.v][e.u] = e.w;
      Next[e.v][e.u] = e.u;
    }
  });

  const deepCopyD = (matrix: Record<string, Record<string, number>>) => {
    const copy: Record<string, Record<string, number>> = {};
    nodes.forEach(u => {
      copy[u] = { ...matrix[u] };
    });
    return copy;
  };

  const deepCopyNext = (matrix: Record<string, Record<string, string | null>>) => {
    const copy: Record<string, Record<string, string | null>> = {};
    nodes.forEach(u => {
      copy[u] = { ...matrix[u] };
    });
    return copy;
  };

  const addStep = (
    lineIndex: number,
    kNode: string | null,
    iNode: string | null,
    jNode: string | null,
    desc: string,
    exp: string,
    updateHappened: boolean = false
  ) => {
    // Collect active variable values
    const formulaText = (iNode && kNode && jNode)
      ? `D[${iNode}][${jNode}] = min(D[${iNode}][${jNode}], D[${iNode}][${kNode}] + D[${kNode}][${jNode}])`
      : 'D[i][j] = min(D[i][j], D[i][k] + D[k][j])';

    const d_i_j = (iNode && jNode) ? D[iNode][jNode] : Infinity;
    const d_i_k = (iNode && kNode) ? D[iNode][kNode] : Infinity;
    const d_k_j = (kNode && jNode) ? D[kNode][jNode] : Infinity;

    const valuesTrace = (iNode && kNode && jNode)
      ? `${d_i_j === Infinity ? 'INF' : d_i_j} vs (${d_i_k === Infinity ? 'INF' : d_i_k} + ${d_k_j === Infinity ? 'INF' : d_k_j} = ${d_i_k + d_k_j === Infinity ? 'INF' : d_i_k + d_k_j})`
      : '';

    steps.push({
      id: `floyd_step_${stepId++}`,
      pseudocodeLine: lineIndex,
      variables: {
        'Đỉnh trung gian (k)': kNode || '-',
        'Đỉnh nguồn (i)': iNode || '-',
        'Đích (j)': jNode || '-',
        'Đẳng thức hiện tại': formulaText,
        'Giá trị so sánh': valuesTrace || '-',
        'Cập nhật': updateHappened ? 'CÓ (TỐI ƯU HƠN)' : 'Không đổi'
      },
      dataState: {
        D: deepCopyD(D),
        Next: deepCopyNext(Next),
        kNode,
        iNode,
        jNode,
        nodes: [...nodes]
      },
      highlights: [
        iNode ? nodes.indexOf(iNode) : -1,
        jNode ? nodes.indexOf(jNode) : -1,
        kNode ? nodes.indexOf(kNode) : -1
      ].filter(idx => idx !== -1),
      description: desc,
      explanation: exp,
      complexityNote: 'Thời gian: O(V^3). Không gian: O(V^2) để lưu trữ hai ma trận khoảng cách và truy vết đỉnh trung chuyển.'
    });
  };

  // Step 1: Initial state
  addStep(
    1,
    null,
    null,
    null,
    `Khởi tạo ma trận D và ma trận Next kế từ các cạnh sẵn có.`,
    `Đường đi trực tiếp ban đầu được nạp trực tiếp từ trọng số các cạnh kề. Nếu không có cạnh liên kết thì chi phí bằng vô cực (INF).`
  );

  // Triple nested loops
  for (let kIdx = 0; kIdx < n; kIdx++) {
    const k = nodes[kIdx];

    addStep(
      2,
      k,
      null,
      null,
      `Vòng ngoài: Đặt đỉnh trung gian k = ${k}.`,
      `Trong giai đoạn này, luồng đi từ i sang j sẽ được phép luân chuyển qua đỉnh trung gian ${k} để kiểm định xem tổng quãng đường có rút ngắn đi hay không.`
    );

    for (let iIdx = 0; iIdx < n; iIdx++) {
      const i = nodes[iIdx];
      for (let jIdx = 0; jIdx < n; jIdx++) {
        const j = nodes[jIdx];

        // Skip trivial diagonal or identity updates
        if (i === j || i === k || j === k) {
          continue;
        }

        const currentVal = D[i][j];
        const sumVal = D[i][k] + D[k][j];

        if (sumVal < currentVal) {
          D[i][j] = sumVal;
          Next[i][j] = Next[i][k];

          addStep(
            7,
            k,
            i,
            j,
            `Cập nhật ma trận tại ô [${i}][${j}]: D[${i}][${j}] co lại từ ${currentVal === Infinity ? 'INF' : currentVal} xuống ${sumVal}. Next[${i}][${j}] = ${Next[i][k]}.`,
            `Nới lỏng thành công! Hành trình ${i} → ${k} → ${j} với chi phí ${sumVal} tối ưu hẳn so với đường đi trực tiếp ${currentVal}.`,
            true
          );
        } else {
          // Record a step for major interesting values occasionally, or only when we want to show evaluation context
          // To keep step length compact but responsive, only log interesting potential values
          if (sumVal !== Infinity && sumVal < Infinity) {
            addStep(
              6,
              k,
              i,
              j,
              `Đánh giá ô [${i}][${j}] qua trung gian ${k}: Giữ nguyên D[${i}][${j}] = ${currentVal} (vì đi qua ${k} tốn ${sumVal} >= ${currentVal}).`,
              `Hành trình vòng qua đỉnh ${k} không cho kết quả tốt hơn con đường tối ưu hiện tại.`
            );
          }
        }
      }
    }
  }

  // Final summary step
  addStep(
    0,
    null,
    null,
    null,
    `Thuật toán Floyd-Warshall hoàn tất thành công!`,
    `Tất cả mọi đường đi ngắn nhất giữa từng cặp đỉnh u và v đã được tính toán đầy đủ tại ma trận D. Bạn có thể tra cứu và truy vết bất cứ cặp u, v nào.`
  );

  return steps;
}

// Reconstruct path from Next matrix
export function reconstructFloydPath(
  nodes: string[],
  Next: Record<string, Record<string, string | null>>,
  u: string,
  v: string,
  D: Record<string, Record<string, number>>
): string[] {
  if (!D[u] || D[u][v] === Infinity) return [];
  const path: string[] = [u];
  let curr = u;
  const visited = new Set<string>(); // avoid infinite loops if bad setup
  
  while (curr !== v) {
    if (visited.has(curr)) return []; // loop safety
    visited.add(curr);
    
    const nextNode = Next[curr]?.[v];
    if (!nextNode || nextNode === null) return [];
    curr = nextNode;
    path.push(curr);
  }
  return path;
}
