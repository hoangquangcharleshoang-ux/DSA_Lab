import { AlgorithmStep } from '../types';

export const bstPseudocode = [
  'BST Search / Insert / Delete:',
  '  if x == node.val: Found / Modify',
  '  else if x < node.val: go Left',
  '  else: go Right',
  '  if Leaf empty: insert new node',
  '  if Node has 1 child: bypass links',
  '  if Node has 2 children: replace with successor'
];

export interface BSTNode {
  val: number;
  left: number | null;
  right: number | null;
}

export function generateBSTSteps(): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  let stepCount = 0;

  // Initial BST State
  const tree: Record<number, BSTNode> = {
    20: { val: 20, left: 10, right: 30 },
    10: { val: 10, left: null, right: null },
    30: { val: 30, left: null, right: null }
  };

  const addStep = (
    line: number,
    vars: Record<string, string | number | boolean>,
    hl: number[],
    desc: string,
    exp: string
  ) => {
    steps.push({
      id: `bst_${stepCount++}`,
      pseudocodeLine: line,
      variables: vars,
      dataState: JSON.parse(JSON.stringify(tree)),
      highlights: hl,
      description: desc,
      explanation: exp,
      complexityNote: 'Độ phức tạp: Tìm kiếm/Chèn/Xóa: O(log N) trung bình, O(N) tệ nhất khi cây lệch.'
    });
  };

  // --- STEP 1: Search for 15 ---
  addStep(
    0,
    { action: 'SEARCH', target: 15, current: '-' },
    [],
    'Bắt đầu tìm kiếm giá trị 15 trong cây BST.',
    'Chúng ta bắt đầu so sánh từ gốc của cây (Gốc = 20).'
  );

  addStep(
    1,
    { action: 'SEARCH', target: 15, current: 20 },
    [20],
    'So sánh target=15 với gốc 20. Vì 15 < 20, ta rẽ trái.',
    'Theo định nghĩa BST, mọi dữ liệu nhỏ hơn nút hiện tại đều phải nằm ở nhánh con bên trái.'
  );

  addStep(
    2,
    { action: 'SEARCH', target: 15, current: 10 },
    [10],
    'So sánh target=15 với nút 10. Vì 15 > 10, ta rẽ phải.',
    'Giá trị 15 lớn hơn 10, vì vậy nếu tồn tại, nó phải nằm ở nhánh con bên phải của 10.'
  );

  addStep(
    3,
    { action: 'SEARCH', target: 15, current: 'null' },
    [],
    'Nhánh con bên phải của 10 trống rỗng (null). Không tìm thấy 15.',
    'Tìm kiếm không thành công do chạm mốc trống. Sẵn sàng chèn 15 vào điểm rỗng này.'
  );

  // --- STEP 2: Insert 15 ---
  tree[10].right = 15;
  tree[15] = { val: 15, left: null, right: null };

  addStep(
    4,
    { action: 'INSERT', target: 15, parent: 10 },
    [10, 15],
    'Tiến hành chèn (Insert) 15 làm con phải của 10.',
    'Cấp phát một nút mới trị giá 15, sửa liên kết của 10 dẫn tới nút mới này.'
  );

  // --- STEP 3: Delete 30 (Leaf Node) ---
  addStep(
    0,
    { action: 'DELETE', target: 30, current: '-' },
    [],
    'Tiến hành xóa (Delete) giá trị 30 ra khỏi cây BST.',
    'Cần định vị nút 30 từ gốc.'
  );

  addStep(
    2,
    { action: 'DELETE', target: 30, current: 20 },
    [20],
    'Tìm 30 từ 20: Vì 30 > 20, di chuyển sang nhánh bên phải.',
    'Định tuyến sang con bên phải tìm kiếm.'
  );

  addStep(
    5,
    { action: 'DELETE', target: 30, current: 30 },
    [30],
    'Đã tìm thấy nút 30. Vì 30 là nút lá (không con), tiến hành giải phóng trực tiếp.',
    'Vì 30 không có con, cha của nó (20) sẽ quay sang trỏ con phải của mình vào NULL.'
  );

  delete tree[30];
  tree[20].right = null;

  addStep(
    0,
    { action: 'COMPLETE', status: 'Cây BST cân bằng mới' },
    [],
    'Hoàn tất loạt thao tác BST! Cây mới: { 20 -> trái: 10 -> phải: 15 ; phải: null }.',
    'Cấu trúc BST đã được hiệu chỉnh hoàn tất, bảo toàn tính chất phân cấp tìm kiếm nhị phân.'
  );

  return steps;
}
