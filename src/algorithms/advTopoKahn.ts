import { AlgorithmStep } from '../types';

export const topoKahnPseudocode = [
  'procedure KahnTopologicalSort(Graph):',
  '  compute in-degree of every vertex in Graph',
  '  Q = queue of vertices with in-degree 0',
  '  order = empty list',
  '  while Q is not empty:',
  '    u = Q.pop_front()',
  '    order.push(u)',
  '    for each neighbor v of u:',
  '      in-degree[v] = in-degree[v] - 1',
  '      if in-degree[v] == 0:',
  '        Q.push(v)',
  '  if size of order < |V|:',
  '    Error: "Đồ thị có chu trình (không phải DAG)"'
];

interface Edge {
  u: string;
  v: string;
}

export function generateTopoKahnSteps(
  nodes: string[],
  edges: Edge[]
): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  let stepId = 0;

  // Build adjacency list & compute inDegree
  const adj: Record<string, string[]> = {};
  const inDegree: Record<string, number> = {};

  nodes.forEach(n => {
    adj[n] = [];
    inDegree[n] = 0;
  });

  edges.forEach(e => {
    if (adj[e.u]) {
      adj[e.u].push(e.v);
    }
    if (inDegree[e.v] !== undefined) {
      inDegree[e.v]++;
    }
  });

  const queue: string[] = [];
  const order: string[] = [];

  const addStep = (
    lineIndex: number,
    u: string | null,
    activeNeighbor: string | null,
    desc: string,
    exp: string,
    cycleDetected: boolean = false
  ) => {
    steps.push({
      id: `topo_kahn_${stepId++}`,
      pseudocodeLine: lineIndex,
      variables: {
        'Hàng đợi Q': `[${queue.join(', ')}]`,
        'Đỉnh đang rút u': u || '-',
        'Lân cận xét v': activeNeighbor || '-',
        'Kích thước kết quả': `${order.length} / ${nodes.length}`,
        'Chu trình': cycleDetected ? 'CÓ (PHÁT HIỆN!)' : 'Không có'
      },
      dataState: {
        inDegree: { ...inDegree },
        queue: [...queue],
        order: [...order],
        activeNode: u,
        activeNeighbor,
        cycleDetected,
        nodes: [...nodes]
      },
      highlights: [
        u ? nodes.indexOf(u) : -1,
        activeNeighbor ? nodes.indexOf(activeNeighbor) : -1
      ].filter(idx => idx !== -1),
      description: desc,
      explanation: exp,
      complexityNote: 'Thời gian: O(V + E). Không gian: O(V) để lưu trữ mảng đếm bán bậc vào inDegree và hàng đợi Q.'
    });
  };

  // Step 1: Compute inDegrees
  addStep(
    1,
    null,
    null,
    `Khởi tạo: Tính bán bậc vào (In-degree) của mọi đỉnh.`,
    `Đếm lượng cung hướng tới mỗi đỉnh. Những đỉnh nào có bán bậc vào bằng 0 chứng tỏ không phụ thuộc vào bất cứ công việc nào khác.`
  );

  // Step 2: Push vertices with in-degree 0
  nodes.forEach(n => {
    if (inDegree[n] === 0) {
      queue.push(n);
    }
  });

  addStep(
    2,
    null,
    null,
    `Đưa các đỉnh có bán bậc vào bằng 0 vào hàng đợi Q: [${queue.join(', ')}].`,
    `Các đỉnh này sẵn sàng khởi chạy trước vì chúng không có ràng buộc đứng trước nào.`
  );

  while (queue.length > 0) {
    const u = queue.shift()!;
    order.push(u);

    addStep(
      6,
      u,
      null,
      `Rút đỉnh u = ${u} khỏi Q và lưu u vào danh sách kết quả thứ tự tô pô dứt điểm.`,
      `Công việc ${u} đã hoàn thành, bây giờ ta có thể dỡ bỏ sức ảnh hưởng và các ràng buộc của nó đến các công việc liên thông kề dưới.`
    );

    const neighbors = adj[u] || [];
    for (const v of neighbors) {
      inDegree[v]--;

      addStep(
        8,
        u,
        v,
        `Xét cạnh ${u} → ${v}: Giảm bán bậc vào inDegree[${v}] xuống còn ${inDegree[v]}.`,
        `Khi công việc đứng trước ${u} hoàn tất, một liên kết ràng buộc dẫn tới ${v} được tháo bỏ.`
      );

      if (inDegree[v] === 0) {
        queue.push(v);
        addStep(
          10,
          u,
          v,
          `Đỉnh ${v} có bán bậc vào về 0. Thêm ${v} vào hàng đợi Q để xử lý kế tiếp.`,
          `Ràng buộc của ${v} đã biến mất hoàn toàn. Đỉnh ${v} nay đã hội đủ điều kiện để kích hoạt.`
        );
      }
    }
  }

  // Cycle check
  if (order.length < nodes.length) {
    const unreachableNodes = nodes.filter(n => !order.includes(n));
    addStep(
      12,
      null,
      null,
      `Lỗi: Phát hiện đồ thị chứa chu trình! Chỉ sắp xếp được ${order.length} đỉnh, còn lại các đỉnh [${unreachableNodes.join(', ')}] bị nghẽn phụ thuộc chéo.`,
      `Trong đồ thị có hướng, nếu tồn tại quan hệ bắc cầu khép kín (chu trình), các đỉnh tạo vòng lặp sẽ không bao giờ hạ bán bậc vào về 0. Kahn thất bại vì đồ thị không phải DAG!`,
      true
    );
  } else {
    // Final step
    steps.push({
      id: `topo_kahn_${stepId++}`,
      pseudocodeLine: 0,
      variables: {
        'Hàng đợi Q': '[]',
        'Thứ tự sắp xếp': order.join(' → '),
        'Trạng thái': 'DAG Hợp lệ'
      },
      dataState: {
        inDegree: { ...inDegree },
        queue: [],
        order: [...order],
        activeNode: null,
        activeNeighbor: null,
        cycleDetected: false,
        nodes: [...nodes]
      },
      highlights: [],
      description: `Sắp xếp tô pô hoàn tất! Thứ tự sắp xếp là: ${order.join(' → ')}.`,
      explanation: `Toàn bộ ${nodes.length} đỉnh đã lần lượt lọt vào danh sách trật tự tô pô tối ưu mà không vi phạm quy tắc.`,
      complexityNote: 'Thời gian: O(V + E). Không gian: O(V) để lưu trữ mảng đếm bán bậc vào inDegree và hàng đợi Q.'
    });
  }

  return steps;
}
