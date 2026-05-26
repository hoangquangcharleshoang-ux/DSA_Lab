import { AlgorithmStep } from '../types';

export const heapPseudocode = [
  'Max-Heap Operations:',
  '  Insert(x):',
  '    Add x to bottom-right of tree (end of array)',
  '    Heapify-Up: swap with parent if node > parent',
  '  RemoveMax():',
  '    Replace root with last element, shrink size',
  '    Heapify-Down: swap with larger child if root < child'
];

export function generateHeapSteps(): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  let stepCount = 0;

  // Let's model a max-heap as an array
  let heap = [100, 50, 80, 10, 20];

  const addStep = (
    line: number,
    vars: Record<string, string | number | boolean>,
    hl: number[],
    desc: string,
    exp: string
  ) => {
    steps.push({
      id: `heap_${stepCount++}`,
      pseudocodeLine: line,
      variables: vars,
      dataState: [...heap],
      highlights: hl,
      description: desc,
      explanation: exp,
      complexityNote: 'Thời gian: Thêm/Xóa cực đại: O(log N). Không gian: O(1) sắp đặt trong mảng.'
    });
  };

  // 1. Initial State
  addStep(
    0,
    { action: 'Khởi tạo', size: heap.length },
    [],
    `Khởi tạo Max-Heap hiện có mảng: [${heap.join(', ')}].`,
    `Tất cả các nút đã thỏa mãn định lý Max-Heap (Nút cha luôn lớn hơn hoặc bằng nút con).`
  );

  // 2. Insert 90
  const insertedVal = 90;
  heap.push(insertedVal);
  addStep(
    2,
    { action: 'INSERT_ADD', val: insertedVal, index: heap.length - 1 },
    [heap.length - 1],
    `Thêm giá trị mới ${insertedVal} vào cuối mảng (Vị trí lá cuối của cây binary).`,
    `Để giữ tính đầy đủ của cây nhị phân, ta thêm ${insertedVal} vào cuối mảng (chỉ số ${heap.length - 1}). Đang chuẩn bị vun đống ngược lên (Heapify-Up).`
  );

  // Heapify up: parent of 5 is floor((5-1)/2) = 2.
  let curIdx = heap.length - 1;
  let parentIdx = Math.floor((curIdx - 1) / 2);

  addStep(
    3,
    { action: 'HEAPIFY_UP_COMPARE', child_idx: curIdx, parent_idx: parentIdx, child_val: heap[curIdx], parent_val: heap[parentIdx] },
    [curIdx, parentIdx],
    `So sánh nút con mới chèn ${heap[curIdx]} với nút cha của nó là ${heap[parentIdx]} (chỉ số ${parentIdx}).`,
    `Vì ${heap[curIdx]} > ${heap[parentIdx]}, vi phạm thuộc tính Max-Heap, chúng ta buộc phải tráo đổi hai nút này.`
  );

  // Swap
  const temp = heap[curIdx];
  heap[curIdx] = heap[parentIdx];
  heap[parentIdx] = temp;

  addStep(
    3,
    { action: 'HEAPIFY_UP_SWAP', child_idx: curIdx, parent_idx: parentIdx },
    [curIdx, parentIdx],
    `Đổi chỗ nút mới ${insertedVal} đem thế chỗ nút cha cũ ${heap[curIdx]}.`,
    `Thực hiện hoán đổi kéo gốc ${insertedVal} đi lên một bực bồi dưỡng tính chất đống.`
  );

  curIdx = parentIdx;
  parentIdx = Math.floor((curIdx - 1) / 2); // parent of 2 is 0 -> 100

  addStep(
    3,
    { action: 'HEAPIFY_UP_COMPARE', child_idx: curIdx, parent_idx: parentIdx, child_val: heap[curIdx], parent_val: heap[parentIdx] },
    [curIdx, parentIdx],
    `So sánh tiếp ${heap[curIdx]} với nút cha tối cao là ${heap[parentIdx]} (mốc gốc, chỉ số 0).`,
    `Do ${heap[curIdx]} <= ${heap[parentIdx]} (90 <= 100), thuộc tính Max-Heap được khôi phục viên mãn. Dừng Heapify-Up.`
  );

  // 3. Remove Max
  addStep(
    4,
    { action: 'REMOVE_MAX_START', max_val: heap[0] },
    [0],
    `Yêu cầu lấy ra giá trị lớn nhất (Remove Max). Giá trị đỉnh đống sẽ bị loại bỏ: ${heap[0]}.`,
    `Để xóa mốc gốc mà không làm đứt đoạn cây nhị phân, ta hoán đổi nút gốc với nút lá cuối cùng rồi hạ quy mô mảng.`
  );

  const lastVal = heap.pop()!;
  const oldMax = heap[0];
  heap[0] = lastVal;

  addStep(
    5,
    { action: 'REMOVE_MAX_SWAP', replaced_val: lastVal, old_max: oldMax },
    [0],
    `Thay thế nút gốc bằng phần tử cuối đống là ${lastVal}. Thu nhỏ kích thước đống xuống còn ${heap.length}.`,
    `Chuẩn bị vun đống xuôi xuống (Heapify-Down) để duy trì kỷ luật nút cha lớn nhất ở đỉnh.`
  );

  // Heapify Down: element 0
  let idx = 0;
  let largestIdx = idx;

  const leftChild = 2 * idx + 1;
  const rightChild = 2 * idx + 2;

  if (leftChild < heap.length && heap[leftChild] > heap[largestIdx]) {
    largestIdx = leftChild;
  }
  if (rightChild < heap.length && heap[rightChild] > heap[largestIdx]) {
    largestIdx = rightChild;
  }

  addStep(
    6,
    { action: 'HEAPIFY_DOWN_COMPARE', idx, left_child_idx: leftChild, right_child_idx: rightChild, max_choice: largestIdx },
    [idx, leftChild, rightChild].filter(i => i < heap.length),
    `So sánh nút gốc hiện tại là ${heap[idx]} với con trái ${heap[leftChild]} và con phải ${heap[rightChild]}. Con lớn nhất là ${heap[largestIdx]} (chỉ số ${largestIdx}).`,
    `Nhận thấy con bên phải (${heap[largestIdx]}) lớn hơn gốc hiện tại, ta sẽ tráo đổi chúng để hạ vị bớt phần tử gốc chưa phù hợp.`
  );

  const temp2 = heap[idx];
  heap[idx] = heap[largestIdx];
  heap[largestIdx] = temp2;

  addStep(
    6,
    { action: 'HEAPIFY_DOWN_SWAP', idx, swapped_with: largestIdx },
    [idx, largestIdx],
    `Đổi chỗ nút ${temp2} xuống chỉ số ${largestIdx}.`,
    `Quá trình Heapify-Down dứt điểm đưa phần tử lớn thứ nhì lên cứu vãn ngôi vị đỉnh đống cao quý.`
  );

  addStep(
    0,
    { action: 'HEAPIFY_COMPLETE' },
    [],
    `Vun đống hoàn tất! Mảng đống đợt cuối: [${heap.join(', ')}].`,
    `Hệ thống hoàn tất chuỗi thao tác đống tối ưu bảo đảm cấu trúc trọn vẹn.`
  );

  return steps;
}
