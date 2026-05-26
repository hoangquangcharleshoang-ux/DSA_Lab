import { AlgorithmStep } from '../types';

export const insertionSortPseudocode = [
  'for i = 1 to n - 1:',
  '  key = arr[i]',
  '  j = i - 1',
  '  while j >= 0 and arr[j] > key:',
  '    arr[j + 1] = arr[j]',
  '    j = j - 1',
  '  arr[j + 1] = key'
];

export function generateInsertionSortSteps(arr: number[]): AlgorithmStep[] {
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
      id: `insertion_${stepCount++}`,
      pseudocodeLine: line,
      variables: vars,
      dataState: [...list],
      highlights: hl,
      description: desc,
      explanation: exp,
      complexityNote: 'Thời gian: O(N²) tệ nhất (mảng ngược), O(N) tốt nhất (mảng đã sắp xếp sẵn). Không gian: O(1).'
    });
  };

  addStep(
    0,
    { i: '-', key: '-', j: '-' },
    [],
    `Bắt đầu Insertion Sort cho mảng ban đầu [${list.join(', ')}].`,
    `Chuẩn bị tiến hành Sắp xếp chèn (Insertion Sort). Thuật toán xây dựng mảng tăng dần từng bước một bằng cách "chèn" phần tử mới vào đúng vị trí của nó.`
  );

  for (let i = 1; i < n; i++) {
    const key = list[i];
    let j = i - 1;

    addStep(
      1,
      { i, key, j },
      [i],
      `Lấy phần tử gốc key = ${key} tại vị trí i = ${i} để chuẩn bị chèn ngược.`,
      `Giá trị key = ${key} sẽ được so sánh lùi dần sang bên trái để tìm vị trí chèn thích hợp.`
    );

    // Track internal swaps/shifts
    while (j >= 0 && list[j] > key) {
      addStep(
        3,
        { i, key, j },
        [j, j + 1],
        `Vì arr[j] = ${list[j]} > key = ${key}. Ta dịch chuyển ${list[j]} sang phải sang chỉ số ${j + 1}.`,
        `Giá trị ${list[j]} lớn hơn key, vì thế ta đẩy ${list[j]} sang phải 1 đơn vị, nhường khoảng trống bên trái.`
      );

      list[j + 1] = list[j];
      j = j - 1;

      addStep(
        4,
        { i, key, j },
        [j + 2],
        `Đã dịch chuyển xong. Giảm j xuống còn ${j}.`,
        `Chỉ số j giảm xuống để tiếp tục rà soát phần tử bên trái tiếp theo.`
      );
    }

    // Now, insert key
    list[j + 1] = key;
    addStep(
      6,
      { i, key, j },
      [j + 1],
      `Chèn giá trị key = ${key} vào vị trí phù hợp tại chỉ số j + 1 = ${j + 1}.`,
      `Không còn giá trị nào lớn hơn key ở bên trái hoặc đã chạm viền mảng. Đặt key vào khoảng trống chỉ số ${j + 1}.`
    );
  }

  addStep(
    0,
    { i: 'N-1', key: '-', j: '-' },
    [],
    `Sắp xếp chèn hoàn tất! Mảng kết quả: [${list.join(', ')}].`,
    `Toàn bộ các chu kỳ chèn lùi đã hoàn thành xuất sắc.`
  );

  return steps;
}
