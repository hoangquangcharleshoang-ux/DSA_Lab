import { AlgorithmStep } from '../types';

export const topoDFSPseudocode = [
  'procedure DFS_TopoSort(Graph):',
  '  visited = {all: UNVISITED}',
  '  stack = empty stack',
  '  for each vertex v in Graph:',
  '    if visited[v] == UNVISITED:',
  '      if dfs(v, visited, stack) has cycle: return error',
  '',
  'procedure dfs(u, visited, stack):',
  '  visited[u] = VISITING',
  '  for each neighbor v of u:',
  '    if visited[v] == VISITING: return "Cycle detected!"',
  '    if visited[v] == UNVISITED: dfs(v, visited, stack)',
  '  visited[u] = VISITED',
  '  stack.push(u)'
];

interface Edge {
  u: string;
  v: string;
}

export function generateTopoDFSSteps(
  nodes: string[],
  edges: Edge[]
): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  let stepId = 0;

  // Build adjacency list
  const adj: Record<string, string[]> = {};
  nodes.forEach(n => {
    adj[n] = [];
  });
  edges.forEach(e => {
    if (adj[e.u]) adj[e.u].push(e.v);
  });

  // Visited state (0: UNVISITED, 1: VISITING, 2: VISITED)
  const visited: Record<string, number> = {};
  nodes.forEach(n => {
    visited[n] = 0; // UNVISITED
  });

  const recursionStack: string[] = [];
  const topologicalStack: string[] = [];

  let hasCycle = false;

  const addStep = (
    lineIndex: number,
    u: string | null,
    neighbor: string | null,
    desc: string,
    exp: string,
    cycleFound: boolean = false
  ) => {
    // Generate pretty display for visited status
    const prettyVisited: Record<string, string> = {};
    nodes.forEach(n => {
      const v = visited[n];
      if (v === 0) prettyVisited[n] = 'Chưa duyệt';
      else if (v === 1) prettyVisited[n] = 'Đang duyệt (Visiting)';
      else if (v === 2) prettyVisited[n] = 'Đã xong (Visited)';
    });

    steps.push({
      id: `topo_dfs_${stepId++}`,
      pseudocodeLine: lineIndex,
      variables: {
        'Đang xét (u)': u || '-',
        'Lân cận (v)': neighbor || '-',
        'Recur Stack (Đang đi)': `[${recursionStack.join(' → ')}]`,
        'Topo Stack (Kết quả)': `[${topologicalStack.join(', ')}]`,
        'Chu trình': cycleFound ? 'CÓ (PHÁT HIỆN!)' : 'Không có'
      },
      dataState: {
        visited: { ...visited }, // 0, 1, 2
        prettyVisited,
        recursionStack: [...recursionStack],
        topologicalStack: [...topologicalStack],
        activeNode: u,
        activeNeighbor: neighbor,
        hasCycle: cycleFound,
        nodes: [...nodes]
      },
      highlights: [
        u ? nodes.indexOf(u) : -1,
        neighbor ? nodes.indexOf(neighbor) : -1
      ].filter(idx => idx !== -1),
      description: desc,
      explanation: exp,
      complexityNote: 'Thời gian: O(V + E). Không gian: O(V) cho ngăn xếp đệ quy và topo stack.'
    });
  };

  // Outer DFS loop
  addStep(
    1,
    null,
    null,
    `Khởi tạo: Đặt tất cả ${nodes.length} đỉnh ở mốc chưa duyệt (UNVISITED - màu xám).`,
    `Để sắp xếp tô-pô bằng DFS, ta cần chạy đệ quy qua các đỉnh chưa duyệt để dồn chúng vào ngăn xếp kết quả ngược.`
  );

  function dfs(u: string): boolean {
    visited[u] = 1; // VISITING
    recursionStack.push(u);

    addStep(
      8,
      u,
      null,
      `DFS(u = ${u}): Đánh dấu đỉnh ${u} là đang xét (VISITING - màu vàng/amber).`,
      `Đỉnh ${u} đã được đưa vào ngăn xếp đệ quy. Ta sẽ khám phá chi tiết tất cả các nhánh con của nó.`
    );

    const neighbors = adj[u] || [];
    for (const v of neighbors) {
      if (visited[v] === 1) {
        // Cycle detected
        hasCycle = true;
        addStep(
          10,
          u,
          v,
          `Đỉnh lân cận ${v} đang ở trạng thái VISITING! Cạnh ngược ${u} → ${v} tạo thành chu trình khép kín.`,
          `Phát hiện chu trình khép kín! Đệ quy đúc rút ra cạnh ngược nối về tổ tiên đang nằm trong DFS Stack. Đồ thị có chu trình, sắp xếp tô pô hoàn toàn không lường đạt kết quả!`,
          true
        );
        return true;
      }

      if (visited[v] === 0) {
        addStep(
          11,
          u,
          v,
          `Đỉnh lân cận v = ${v} chưa được duyệt (UNVISITED). Gọi đệ quy DFS(${v}).`,
          `Rẽ hướng tiếp tục lặn sâu theo chiều sâu đồ thị qua đỉnh con lân cận.`
        );
        if (dfs(v)) return true;
      } else {
        addStep(
          11,
          u,
          v,
          `Đỉnh lân cận v = ${v} đã hoàn thành duyệt dứt điểm từ trước (VISITED). Bỏ qua.`,
          `Đỉnh con này không chứa nguy cơ chu trình và không cần duyệt lại.`
        );
      }
    }

    // Finished u
    visited[u] = 2; // VISITED
    topologicalStack.unshift(u); // topological order is constructed from reverse of finish time
    recursionStack.pop();

    addStep(
      12,
      u,
      null,
      `DFS(${u}) hoàn tất: Đặt visited[${u}] = VISITED (Màu lục - Đã xong). Đẩy ${u} vào đầu ngăn xếp Topo Stack.`,
      `Không còn bất kì lối đi phụ nào chưa xét thoát ra cử đỉnh ${u}. Đỉnh này đã chết nhánh dưới, do vậy an tâm lưu trước vào kết quả.`
    );

    return false;
  }

  for (const v of nodes) {
    if (visited[v] === 0) {
      addStep(
        4,
        v,
        null,
        `Xét đỉnh chưa duyệt v = ${v} ở vòng lặp ngoài. Bắt đầu đệ quy DFS(${v}).`,
        `Nếu đồ thị có nhiều thành phần độc lập, ta phải lần lượt tiến công qua mọi ngóc ngách.`
      );
      if (dfs(v)) {
        break; // stop on cycle
      }
    }
  }

  if (hasCycle) {
    addStep(
      5,
      null,
      null,
      `Đồ thị có chu trình! Quá trình sắp xếp tô-pô bằng DFS bị đình chỉ.`,
      `Sắp xếp tô phô yêu cầu đồ thị có mối quan hệ một chiều duy nhất phụ thuộc trước-sau không tuần hoàn (DAG). Hãy chỉnh sửa các cạnh hướng đi.`
    );
  } else {
    // Final success
    steps.push({
      id: `topo_dfs_${stepId++}`,
      pseudocodeLine: 0,
      variables: {
        'Recursion Stack': '[]',
        'Thứ tự sắp xếp': topologicalStack.join(' → '),
        'Trạng thái': 'Sắp xếp DFS hoàn tất'
      },
      dataState: {
        visited: { ...visited },
        prettyVisited: Object.fromEntries(nodes.map(n => [n, 'Đã xong (Visited)'])),
        recursionStack: [],
        topologicalStack: [...topologicalStack],
        activeNode: null,
        activeNeighbor: null,
        hasCycle: false,
        nodes: [...nodes]
      },
      highlights: [],
      description: `Sắp xếp tô-pô bằng DFS thành công dứt điểm! Thứ tự: ${topologicalStack.join(' → ')}.`,
      explanation: `Toàn bộ các đỉnh đã được duyệt sâu và đẩy ngược vào Stack, kéo ra theo trật tự hoàn tác của thời điểm chết nhánh. Hành trình sắp xếp ổn định.`,
      complexityNote: 'Thời gian: O(V + E). Không gian: O(V) cho ngăn xếp đệ quy và topo stack.'
    });
  }

  return steps;
}
