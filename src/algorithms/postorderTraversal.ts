import { AlgorithmStep } from '../types';

export const postorderPseudocode = [
  'procedure Postorder(node):',
  '  if node is null: return',
  '  Postorder(node.left)',
  '  Postorder(node.right)',
  '  print(node.val)           // LRN'
];

export function generatePostorderTraversalSteps(): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  let stepCount = 0;
  const visitedOrder: number[] = [];

  const treeNodes = {
    1: { val: 1, left: 2, right: 3 },
    2: { val: 2, left: 4, right: 5 },
    3: { val: 3, left: null, right: null },
    4: { val: 4, left: null, right: null },
    5: { val: 5, left: null, right: null }
  };

  const addStep = (
    line: number,
    currNode: number | null,
    desc: string,
    exp: string
  ) => {
    steps.push({
      id: `postorder_${stepCount++}`,
      pseudocodeLine: line,
      variables: { current: currNode ? currNode : 'null', visited: `[${visitedOrder.join(', ')}]` },
      dataState: {
        tree: treeNodes,
        current: currNode,
        order: [...visitedOrder]
      },
      highlights: currNode ? [currNode] : [],
      description: desc,
      explanation: exp,
      complexityNote: 'Thời gian: O(N) vì đi qua toàn bộ nút. Không gian: O(H) đệ quy ngăn xếp liên kết.'
    });
  };

  addStep(0, null, 'Bắt đầu duyệt cây nhị phân theo thứ tự sau (Postorder Traversal: LRN).', 'Thứ tự ưu tiên duyệt: Nhánh Trái -> Nhánh Phải -> Cuối cùng mới thăm gốc (Node).');

  const traverse = (nodeId: number | null) => {
    if (nodeId === null) {
      addStep(1, null, 'Nhánh rỗng. Quay lại đệ quy.', 'Đoạn này đã chạm mốc rỗng.');
      return;
    }

    // LRN: Left
    addStep(2, nodeId, `Gọi đệ quy Postorder xuống nhánh TRÁI của nút ${nodeId}.`, `Đi hết tuyến đường nhánh con bên trái trước.`);
    traverse(treeNodes[nodeId as keyof typeof treeNodes].left);

    // LRN: Right
    addStep(3, nodeId, `Gọi đệ quy Postorder xuống nhánh PHẢI của nút ${nodeId}.`, `Duyệt tiếp toàn bộ các phần bên mảng nhánh con bên phải.`);
    traverse(treeNodes[nodeId as keyof typeof treeNodes].right);

    // LRN: Print Node
    visitedOrder.push(nodeId);
    addStep(
      4,
      nodeId,
      `Quay trở lên và thăm nút: ${nodeId}.`,
      `Nhánh trái và nhánh phải của nút ${nodeId} đã đi hết. Tiết lộ và thăm gốc theo LRN.`
    );
  };

  traverse(1);

  addStep(0, null, `Duyệt Postorder thành công! Kết quả: ${visitedOrder.join(' -> ')}.`, 'Nhóm duyệt sau thích hợp với bài toán giải phóng bộ nhớ, xóa cây từ dưới lên.');

  return steps;
}
