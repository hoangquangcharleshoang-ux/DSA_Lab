import { AlgorithmStep } from '../types';

export const quickSortPseudocode = [
  'quickSort(arr, low, high):',
  '  if low < high:',
  '    pi = partition(arr, low, high)',
  '    quickSort(arr, low, pi - 1)',
  '    quickSort(arr, pi + 1, high)'
];

export function generateQuickSortSteps(arr: number[]): AlgorithmStep[] {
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
      id: `quick_${stepCount++}`,
      pseudocodeLine: line,
      variables: vars,
      dataState: [...list],
      highlights: hl,
      description: desc,
      explanation: exp,
      complexityNote: 'Thời gian: O(N log N) trung bình, O(N²) tệ nhất (khi chọn pivot tồi trên mảng có thứ tự). Không gian: O(log N) do đệ quy.'
    });
  };

  addStep(
    0,
    { low: 0, high: list.length - 1, pivot: '-', i: '-', j: '-' },
    [],
    `Bắt đầu Quick Sort trên mảng ban đầu [${list.join(', ')}].`,
    `Chuẩn bị tiến hành Sắp xếp nhanh (Quick Sort). Thuật toán sử dụng phân hoạch Lomuto chọn pivot làm mốc so sánh.`
  );

  const qSort = (low: number, high: number) => {
    if (low >= high) return;

    // Find partition index using Lomuto partitioning
    const pivot = list[high];
    addStep(
      2,
      { low, high, pivot, i: '-', j: '-' },
      [high],
      `Chọn pivot = ${pivot} (phần tử cuối mảng con [${low}...${high}]).`,
      `Các phần tử nhỏ hơn pivot sẽ được gom sang trái, các phần tử lớn hơn được gom sang phải.`
    );

    let i = low - 1;
    for (let j = low; j < high; j++) {
      addStep(
        2,
        { low, high, pivot, i, j },
        [j, high],
        `So sánh phần tử j = ${j} (${list[j]}) với pivot = ${pivot}.`,
        `Nếu giá trị nhỏ hơn hoặc bằng pivot, ta tăng chỉ số i và đổi chỗ phần tử tại i với phần tử tại j.`
      );

      if (list[j] < pivot) {
        i++;
        const temp = list[i];
        list[i] = list[j];
        list[j] = temp;
        addStep(
          2,
          { low, high, pivot, i, j },
          [i, j],
          `Đổi chỗ phần tử tại i = ${i} (${list[i]}) và j = ${j} (${list[j]}).`,
          `Dịch chuyển các phần tử nhỏ hơn pivot về khu vực bên trái mảng.`
        );
      }
    }

    // Place pivot in correct spot
    const temp = list[i + 1];
    list[i + 1] = list[high];
    list[high] = temp;
    const pi = i + 1;

    addStep(
      2,
      { low, high, pivot, pi, i: pi, j: high },
      [pi, high],
      `Đưa pivot vê đúng vị trí phân hoạch pi = ${pi} (đổi chỗ giá trị ${temp} với pivot ${pivot}).`,
      `Pivot đã ở vị trí tối hậu, đảm bảo mọi phần tử bên trái đều nhỏ hơn và bên phải đều lớn hơn pivot.`
    );

    qSort(low, pi - 1);
    qSort(pi + 1, high);
  };

  qSort(0, list.length - 1);

  addStep(
    0,
    { low: 0, high: list.length - 1, pivot: '-', i: '-', j: '-' },
    [],
    `Quick Sort hoàn chỉnh! Mảng ổn định: [${list.join(', ')}].`,
    `Tất cả các mốc phân hoạch đã ổn định vị trí thứ tự sắp xếp.`
  );

  return steps;
}
