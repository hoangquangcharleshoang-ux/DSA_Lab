import { AlgorithmStep } from '../types';

export const linkedListPseudocode = [
  'class Node: { val, next }',
  'Insert(head, val, idx):',
  '  new_node = Node(val)',
  '  curr = head, count = 0',
  '  while count < idx - 1: curr = curr.next, count++',
  '  new_node.next = curr.next',
  '  curr.next = new_node'
];

export interface LLNode {
  id: string;
  val: number;
  nextId: string | null;
}

export function generateLinkedListSteps(arr: number[]): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  const baseVals = arr.length > 0 ? arr.slice(0, 4) : [10, 20, 30];
  let stepCount = 0;

  // Build initial list representation
  let listNodes: LLNode[] = baseVals.map((v, idx) => ({
    id: `node_${idx}`,
    val: v,
    nextId: idx < baseVals.length - 1 ? `node_${idx + 1}` : null
  }));

  const addStep = (
    line: number,
    vars: Record<string, string | number | boolean>,
    hl: number[],
    desc: string,
    exp: string,
    tempNode?: LLNode | null
  ) => {
    steps.push({
      id: `ll_${stepCount++}`,
      pseudocodeLine: line,
      variables: vars,
      dataState: {
        nodes: JSON.parse(JSON.stringify(listNodes)),
        tempNode: tempNode ? { ...tempNode } : null
      },
      highlights: hl, // indices or id strings to highlight
      description: desc,
      explanation: exp,
      complexityNote: 'Tìm vị trí: O(K) với K là index. Thao tác chèn/xóa tại chỗ: O(1). Không gian: O(1).'
    });
  };

  addStep(
    0,
    { action: 'Khởi tạo', currNodeId: 'node_0', insertValue: '-' },
    [0],
    `Khởi tạo danh sách liên kết đơn: ${baseVals.join(' -> ')} -> NULL. Head giữ node_0.`,
    `Để chuẩn bị mô phỏng chèn/xóa, ta cấu trúc danh sách liên kết đơn ban đầu.`
  );

  // 1. Traverse and insert 99 at index 2
  const newVal = 99;
  const insertIndex = 2; // Insert after node_0

  const tempNode: LLNode = {
    id: 'temp_new_node',
    val: newVal,
    nextId: null
  };

  addStep(
    2,
    { action: 'NewNode', currNodeId: 'node_0', insertValue: newVal, insertIdx: insertIndex },
    [],
    `Khởi tạo node mới: new_node(${newVal}) nằm ngoài danh sách liên kết.`,
    `Tạo một ô nhớ độc lập chứa giá trị ${newVal} và con trỏ next trỏ vào NULL.`
  );

  // Traversal search for Index - 1
  addStep(
    3,
    { action: 'Duyệt tìm', currNodeId: 'node_0', count: 0 },
    [0],
    `Đặt con trỏ tạm curr trỏ vào head (node_0, giá trị ${listNodes[0].val}).`,
    `Chuẩn bị vòng lặp duyệt để dời con trỏ curr đến vị trí trước điểm chèn (${insertIndex - 1}).`
  );

  addStep(
    4,
    { action: 'Duyệt tìm', currNodeId: 'node_1', count: 1 },
    [1],
    `Dịch chuyển curr sang node_1 (giá trị ${listNodes[1].val}), cập nhật count = 1.`,
    `Ta đã tìm được phần tử đứng ngay trước vị trí cần chèn.`
  );

  // Point new_node.next to curr.next
  tempNode.nextId = 'node_2';
  addStep(
    5,
    { action: 'Nối link', currNodeId: 'node_1', new_node_next: 'node_2' },
    [1],
    `Thiết lập con trỏ new_node.next trỏ tới node_2 (${listNodes[2].val}) (con trỏ gốc của curr).`,
    `Phép gán giúp node mới móc nối sẵn với vùng dữ liệu phía sau của mảng một cách an toàn.`
  );

  // Point curr.next to new_node
  listNodes[1].nextId = 'temp_new_node';
  // Standardize ID
  const mergedNodes: LLNode[] = [];
  mergedNodes.push(listNodes[0]);
  mergedNodes.push(listNodes[1]);
  // Insert temp node in position
  const updatedTemp: LLNode = { id: 'node_inserted_99', val: newVal, nextId: 'node_2' };
  listNodes[1].nextId = 'node_inserted_99';
  listNodes.splice(2, 0, updatedTemp);
  // Re-adjust rest nextIds
  listNodes = listNodes.map((n, idx) => {
    if (idx < listNodes.length - 1) {
      n.nextId = listNodes[idx + 1].id;
    } else {
      n.nextId = null;
    }
    return n;
  });

  addStep(
    6,
    { action: 'Liên kết lại', currNodeId: 'node_1', curr_next: 'node_inserted_99' },
    [2],
    `Móc nối curr.next sang node mới chèn. Cắt đứt kết quả liên kết cũ.`,
    `Mảng liên kết đơn được sắp đặt lại hoàn chỉnh: ${listNodes.map(n => n.val).join(' -> ')} -> NULL.`
  );

  return steps;
}
