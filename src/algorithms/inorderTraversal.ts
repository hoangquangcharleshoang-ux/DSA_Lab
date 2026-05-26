import { AlgorithmStep } from '../types';

export const inorderPseudocode = [
  'procedure Inorder(node):',
  '  if node is null: return',
  '  Inorder(node.left)',
  '  print(node.val)           // LNR',
  '  Inorder(node.right)'
];

export function generateInorderTraversalSteps(): AlgorithmStep[] {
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
      id: `inorder_${stepCount++}`,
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
      complexityNote: 'Thời gian: O(N) đi qua hết mọi nút. Không gian: O(H) dung lượng recursion stack.'
    });
  };

  addStep(0, null, 'Bắt đầu duyệt cây nhị phân theo thứ tự giữa (Inorder Traversal: LNR).', 'Thứ tự duyệt: Đi hết nhánh Trái -> Thăm gốc hiện tại -> Đi nhánh Phải.');

  const traverse = (nodeId: number | null) => {
    if (nodeId === null) {
      addStep(1, null, 'Nhánh rỗng (null). Quay ngược dòng đệ quy.', 'Đoạn nhánh lá rỗng, không thể khám phá thêm.');
      return;
    }

    // LNR: Left
    addStep(2, nodeId, `Đi sâu đệ quy xuống nhánh TRÁI của nút ${nodeId}.`, `Ưu tiên cao nhất cho nhánh liên kết trái.`);
    traverse(treeNodes[nodeId as keyof typeof treeNodes].left);

    // LNR: Print Node
    visitedOrder.push(nodeId);
    addStep(
      3,
      nodeId,
      `Quay trở lại và thăm nút: ${nodeId}.`,
      `Nhánh trái đã cạn. Thăm nút gốc ${nodeId} ngay sau đó theo đúng thứ tự LNR.`
    );

    // LNR: Right
    addStep(4, nodeId, `Gọi đệ quy xuống nhánh PHẢI của nút ${nodeId}.`, `Lùi dần sang nhánh con trỏ bên phải để khám phá tiếp.`);
    traverse(treeNodes[nodeId as keyof typeof treeNodes].right);
  };

  traverse(1);

  addStep(0, null, `Duyệt Inorder hoàn tất! Kết quả: ${visitedOrder.join(' -> ')}.`, 'Thuật toán kết thúc. Inoroder hữu dụng phục vụ in tăng dần trong cây Tìm kiếm BST.');

  return steps;
}
