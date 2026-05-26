import { AlgorithmStep } from '../types';

export const selectionSortPseudocode = [
  'for i = 0 to n - 1:',
  '  min_idx = i',
  '  for j = i + 1 to n - 1:',
  '    if arr[j] < arr[min_idx]:',
  '      min_idx = j',
  '  if min_idx != i:',
  '    swap(arr[i], arr[min_idx])'
];

export function generateSelectionSortSteps(arr: number[]): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  const list = [...arr];
  const n = list.length;
  let stepCount = 0;

  const addStep = (
    line: number,
    vars: Record<string, string | number | boolean>,
    hl: number[],
    desc: string,
    exp: string
  ) => {
    steps.push({
      id: `selection_${stepCount++}`,
      pseudocodeLine: line,
      variables: vars,
      dataState: [...list],
      highlights: hl,
      description: desc,
      explanation: exp,
      complexityNote: 'Thời gian: O(N²) với mọi trường hợp (vì luôn so sánh hai vòng lặp lồng). Không gian: O(1).'
    });
  };

  addStep(
    0,
    { i: '-', min_idx: '-', j: '-' },
    [],
    `Bắt đầu Selection Sort cho mảng ban đầu [${list.join(', ')}].`,
    `Chuẩn bị thực hiện Sắp xếp chọn (Selection Sort). Thuật toán hoạt động bằng cách tìm phần tử nhỏ nhất từ đoạn chưa sắp xếp đưa lên đầu.`
  );

  for (let i = 0; i < n; i++) {
    let min_idx = i;
    addStep(
      1,
      { i, min_idx, j: '-' },
      [i],
      `Lượt i = ${i}: Khởi tạo min_idx = ${min_idx} (giá trị ${list[i]}).`,
      `Giả định ban đầu rằng phần tử tại chỉ số i (${i}) là nhỏ nhất trong phân đoạn còn lại.`
    );

    for (let j = i + 1; j < n; j++) {
      addStep(
        3,
        { i, min_idx, j },
        [min_idx, j],
        `So sánh giá trị tại j = ${j} (${list[j]}) với min_idx = ${min_idx} (${list[min_idx]}).`,
        `Nếu phần tử tại j nhỏ hơn phần tử nhỏ nhất hiện tại, ta sẽ ghi nhận vị trí mới này vào min_idx.`
      );

      if (list[j] < list[min_idx]) {
        const old_min = min_idx;
        min_idx = j;
        addStep(
          4,
          { i, min_idx, j },
          [min_idx],
          `Cập nhật min_idx từ ${old_min} thành ${min_idx} (${list[min_idx]} < ${list[old_min]}).`,
          `Phát hiện thấy giá trị nhỏ hơn mới là ${list[j]} tại chỉ số j=${j}. Gập nhật địa chỉ min_idx.`
        );
      }
    }

    if (min_idx !== i) {
      const temp = list[i];
      list[i] = list[min_idx];
      list[min_idx] = temp;
      addStep(
        6,
        { i, min_idx, j: '-' },
        [i, min_idx],
        `Đổi chỗ phần tử nhỏ nhất tại vị trí min_idx = ${min_idx} (${list[i]}) cứu cánh vị trí i = ${i} (${list[min_idx]}).`,
        `Thực hiện tráo đổi (swap) để đưa giá trị nhỏ nhất tìm thấy trong lượt quét này về đúng vị trí đầu phân đoạn.`
      );
    } else {
      addStep(
        5,
        { i, min_idx, j: '-' },
        [i],
        `Giá trị nhỏ nhất đã ở đúng vị trí i = ${i}. Không cần đổi chỗ.`,
        `Không có hoán dị nào vì phần tử nhỏ nhất trùng khớp với mốc xuất phát ban đầu.`
      );
    }
  }

  addStep(
    0,
    { i: 'N-1', min_idx: '-', j: '-' },
    [],
    `Sắp xếp chọn hoàn tất! Mảng kết quả: [${list.join(', ')}].`,
    `Mảng hiện đã hoàn toàn có thứ tự tăng dần chuẩn xác.`
  );

  return steps;
}
