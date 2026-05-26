import { AlgorithmStep } from '../types';

export const bubbleSortPseudocode = [
  'for i = 0 to n - 1:',
  '  swapped = false',
  '  for j = 0 to n - i - 2:',
  '    if arr[j] > arr[j+1]:',
  '      swap(arr[j], arr[j+1])',
  '      swapped = true',
  '  if not swapped: break'
];

export function generateBubbleSortSteps(arr: number[]): AlgorithmStep[] {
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
      id: `bubble_${stepCount++}`,
      pseudocodeLine: line,
      variables: vars,
      dataState: [...list],
      highlights: hl,
      description: desc,
      explanation: exp,
      complexityNote: 'Thời gian: O(N²) trung bình và tệ nhất, O(N) khi mảng đã sắp xếp. Không gian: O(1).'
    });
  };

  addStep(
    0,
    { i: '-', j: '-', swapped: '-', temp: '-' },
    [],
    `Bắt đầu Bubble Sort cho mảng ban đầu [${list.join(', ')}].`,
    `Chuẩn bị tiến hành thuật toán Sắp xếp nổi bọt (Bubble Sort) trên mảng có kích thước N = ${n}.`
  );

  for (let i = 0; i < n; i++) {
    let swapped = false;
    addStep(
      0,
      { i, j: '-', swapped: 'false', temp: '-' },
      [],
      `Bắt đầu lượt quét thứ i = ${i}.`,
      `Ở lượt quét này, các phần tử lớn nhất sẽ được đẩy ("nổi") dần về cuối mảng từ phải qua trái.`
    );

    for (let j = 0; j < n - i - 1; j++) {
      addStep(
        2,
        { i, j, swapped: swapped ? 'true' : 'false', temp: '-' },
        [j, j + 1],
        `So sánh cặp phần tử tại chỉ số j = ${j} (${list[j]}) và j + 1 = ${j + 1} (${list[j + 1]}).`,
        `Nếu phần tử đứng trước (${list[j]}) lớn hơn phần tử đứng sau (${list[j + 1]}), chúng ta sẽ đổi chỗ chúng để duy trì thứ tự tăng dần.`
      );

      if (list[j] > list[j + 1]) {
        const temp = list[j];
        list[j] = list[j + 1];
        list[j + 1] = temp;
        swapped = true;

        addStep(
          4,
          { i, j, swapped: 'true', temp },
          [j, j + 1],
          `Phát hiện hoán đổi tại j = ${j}. Đổi chỗ ${temp} và ${list[j]}.`,
          `Vì ${temp} lớn hơn ${list[j]}, ta đổi chỗ chúng. Biến swapped được cập nhật thành true.`
        );
      } else {
        addStep(
          3,
          { i, j, swapped: swapped ? 'true' : 'false', temp: '-' },
          [j, j + 1],
          `Không cần đổi chỗ ${list[j]} và ${list[j + 1]}.`,
          `Phần tử bên trái đã nhỏ hơn hoặc bằng phần tử bên phải (${list[j]} <= ${list[j + 1]}), thỏa mãn thứ tự tăng dần.`
        );
      }
    }

    if (!swapped) {
      addStep(
        6,
        { i, j: '-', swapped: 'false', temp: '-' },
        [],
        `Lượt quét i = ${i} không có hoán đổi nào. Thuật toán dừng sớm.`,
        `Hệ thống tối ưu phát hiện không có cặp nào bị đổi chỗ ở lượt quét này, chứng tỏ mảng đã hoàn toàn được sắp xếp ổn thỏa!`
      );
      break;
    }
  }

  addStep(
    0,
    { i: 'N-1', j: '-', swapped: '-', temp: '-' },
    [],
    `Sắp xếp hoàn tất! Mảng kết quả: [${list.join(', ')}].`,
    `Thuật toán kết thúc thắng lợi. Tất cả các phần tử đã được đưa về đúng vị trí thứ tự sắp xếp mong muốn.`
  );

  return steps;
}
