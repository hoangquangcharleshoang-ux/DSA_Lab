import { AlgorithmStep } from '../types';

export const preorderPseudocode = [
  'procedure Preorder(node):',
  '  if node is null: return',
  '  print(node.val)           // NLR',
  '  Preorder(node.left)',
  '  Preorder(node.right)'
];

export function generatePreorderTraversalSteps(): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  let stepCount = 0;
  const visitedOrder: number[] = [];

  // Tree nodes definition for rendering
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
      id: `preorder_${stepCount++}`,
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
      complexityNote: 'Thời gian: O(N) đi qua tất cả N nút. Không gian: O(H) đệ quy bộ nhớ ngăn xếp.'
    });
  };

  addStep(0, null, 'Bắt đầu duyệt cây nhị phân theo thứ tự trước (Preorder Traversal: NLR).', 'Độ ưu tiên duyệt: Xử lý nút hiện tại -> Đệ quy thăm nhánh Trái -> Nhánh Phải.');

  const traverse = (nodeId: number | null) => {
    if (nodeId === null) {
      addStep(1, null, 'Nhánh rỗng (null). Thụt lùi đệ quy.', 'Khi gặp nút lá rỗng, nhánh đệ quy kết thúc và trả quyền điều khiển.');
      return;
    }

    // NLR: Print Node
    visitedOrder.push(nodeId);
    addStep(
      2,
      nodeId,
      `Thăm nút hiện tại: ${nodeId}. Ghi nhận vào tập kết quả.`,
      `Theo nguyên tắc NLR, ta truy cập và xử lý gốc (Node) ${nodeId} trước tiên.`
    );

    // NLR: Left
    addStep(3, nodeId, `Gọi đệ quy Preorder xuống nhánh TRÁI của nút ${nodeId}.`, `Đi theo nhánh liên kết trái để khám phá.`);
    traverse(treeNodes[nodeId as keyof typeof treeNodes].left);

    // NLR: Right
    addStep(4, nodeId, `Gọi đệ quy Preorder xuống nhánh PHẢI của nút ${nodeId}.`, `Sau khi xong nhánh trái, rẽ sang con trỏ bên phải để khám phá tiếp.`);
    traverse(treeNodes[nodeId as keyof typeof treeNodes].right);
  };

  traverse(1);

  addStep(0, null, `Duyệt Preorder kết thúc! Kết quả duyệt: ${visitedOrder.join(' -> ')}.`, 'Tất cả các nút của đồ thị hình cây nhị phân đã được duyệt qua tuần tự NLR.');

  return steps;
}
