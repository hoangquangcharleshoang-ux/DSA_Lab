import { AlgorithmStep } from '../types';

export const mergeSortPseudocode = [
  'MergeSort(arr, l, r):',
  '  if l < r:',
  '    mid = (l + r) / 2',
  '    MergeSort(arr, l, mid)',
  '    MergeSort(arr, mid + 1, r)',
  '    Merge(arr, l, mid, r)'
];

export function generateMergeSortSteps(arr: number[]): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  const list = [...arr];
  let stepCount = 0;

  const addStep = (
    line: number,
    vars: Record<string, string | number | boolean>,
    hl: number[],
    desc: string,
    exp: string
  ) => {
    steps.push({
      id: `merge_${stepCount++}`,
      pseudocodeLine: line,
      variables: vars,
      dataState: [...list],
      highlights: hl,
      description: desc,
      explanation: exp,
      complexityNote: 'Thời gian: O(N log N) trong mọi trường hợp (tốt nhất, trung bình, tệ nhất). Không gian: O(N) do cần mảng phụ.'
    });
  };

  addStep(
    0,
    { l: 0, r: list.length - 1, mid: '-' },
    [],
    `Bắt đầu Merge Sort trên mảng ban đầu [${list.join(', ')}].`,
    `Chuẩn bị tiến hành Sắp xếp trộn (Merge Sort). Đây là thuật toán Divide and Conquer (Chia để trị).`
  );

  const mergeSort = (l: number, r: number) => {
    if (l >= r) return;

    const mid = Math.floor((l + r) / 2);
    addStep(
      2,
      { l, r, mid },
      Array.from({ length: r - l + 1 }, (_, i) => l + i),
      `Chia mảng con [${l}...${r}] tại vị trí giữa mid = ${mid}.`,
      `Chia đôi mảng con thành 2 nhánh: Nhánh trái [${l}...${mid}] và Nhánh phải [${mid + 1}...${r}].`
    );

    mergeSort(l, mid);
    mergeSort(mid + 1, r);

    // Merge process
    addStep(
      5,
      { l, r, mid },
      Array.from({ length: r - l + 1 }, (_, i) => l + i),
      `Trộn (Merge) mảng con [${l}...${mid}] và [${mid + 1}...${r}] trở lại có thứ tự.`,
      `Trộn hai phân đoạn đã sắp xếp [${list.slice(l, mid + 1).join(', ')}] và [${list.slice(mid + 1, r + 1).join(', ')}].`
    );

    // Actual merge sorting
    const leftArr = list.slice(l, mid + 1);
    const rightArr = list.slice(mid + 1, r + 1);
    let i = 0, j = 0, k = l;

    while (i < leftArr.length && j < rightArr.length) {
      if (leftArr[i] <= rightArr[j]) {
        list[k] = leftArr[i];
        addStep(
          5,
          { l, r, mid, idx_left: i, idx_right: j, k },
          [k],
          `Lấy ${leftArr[i]} từ mảng con bên trái đưa vào mảng chung vị thế [${k}].`,
          `So sánh thấy ${leftArr[i]} <= ${rightArr[j]}, ta đưa phần tử mảng trái lên trước.`
        );
        i++;
      } else {
        list[k] = rightArr[j];
        addStep(
          5,
          { l, r, mid, idx_left: i, idx_right: j, k },
          [k],
          `Lấy ${rightArr[j]} từ mảng con bên phải đưa vào mảng chung vị thế [${k}].`,
          `So sánh thấy ${rightArr[j]} < ${leftArr[i]}, ta đưa phần tử mảng phải lên trước.`
        );
        j++;
      }
      k++;
    }

    while (i < leftArr.length) {
      list[k] = leftArr[i];
      addStep(
        5,
        { l, r, mid, idx_left: i, k },
        [k],
        `Đưa phần còn lại của mảng trái: ${leftArr[i]} vào mảng [${k}].`,
        `Thêm phần tử mảng trái còn lại sau khi mảng phải đã cạn.`
      );
      i++;
      k++;
    }

    while (j < rightArr.length) {
      list[k] = rightArr[j];
      addStep(
        5,
        { l, r, mid, idx_right: j, k },
        [k],
        `Đưa phần còn lại của mảng phải: ${rightArr[j]} vào mảng [${k}].`,
        `Thêm phần tử mảng phải còn lại sau khi mảng trái đã cạn.`
      );
      j++;
      k++;
    }

    addStep(
      5,
      { l, r, mid },
      Array.from({ length: r - l + 1 }, (_, idx) => l + idx),
      `Hoàn tất trộn mảng con [${l}...${r}] thành: [${list.slice(l, r + 1).join(', ')}].`,
      `Hai phân đoạn đã kết hợp mượt mà và sắp đúng thứ tự tương đối.`
    );
  };

  mergeSort(0, list.length - 1);

  addStep(
    0,
    { l: 0, r: list.length - 1, mid: '-' },
    [],
    `Trộn hoàn tất toàn bộ mảng: [${list.join(', ')}].`,
    `Tất cả các mảng mảng con đã quy tụ thành mảng lớn có thứ tự tuyệt diệu.`
  );

  return steps;
}
