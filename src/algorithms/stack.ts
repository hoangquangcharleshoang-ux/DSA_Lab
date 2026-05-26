import { AlgorithmStep } from '../types';

export const stackPseudocode = [
  'class Stack:',
  '  function push(x):',
  '    if top == capacity: return overflow',
  '    stackNode[top++] = x',
  '  function pop():',
  '    if top == 0: return underflow',
  '    return stackNode[--top]'
];

export function generateStackSteps(arr: number[]): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  const stack: number[] = [];
  const capacity = 5;
  let stepCount = 0;

  const addStep = (
    line: number,
    vars: Record<string, string | number | boolean>,
    hl: number[],
    desc: string,
    exp: string
  ) => {
    steps.push({
      id: `stack_${stepCount++}`,
      pseudocodeLine: line,
      variables: vars,
      dataState: [...stack], // The state is the current list in the stack
      highlights: hl,
      description: desc,
      explanation: exp,
      complexityNote: 'Độ phức tạp: Push: O(1), Pop: O(1). Không gian: O(N) giới hạn bởi dung lượng chứa.'
    });
  };

  addStep(
    1,
    { action: 'Khởi tạo', top: 0, capacity, value: '-' },
    [],
    `Khởi tạo ngăn xếp Rỗng (Stack) với dung lượng cực đại là ${capacity}.`,
    `Để chuẩn bị thí nghiệm LIFO, hệ thống thiết kế ngăn xếp rỗng. Đầu sỏ (top) chỉ định chỉ số 0.`
  );

  const valsToPush = arr.length > 0 ? arr.slice(0, 4) : [10, 20, 30];

  // Perform pushing
  for (const val of valsToPush) {
    if (stack.length >= capacity) {
      addStep(
        2,
        { action: 'PUSH_ERROR', top: stack.length, capacity, value: val },
        [],
        `Không thể Push thêm ${val} do tràn ngăn xếp (Overflow).`,
        `Ngăn xếp đã đạt dung lượng cực đại giới hạn ${capacity}. Đừng bồi nhét thêm!`
      );
      break;
    }

    stack.push(val);
    addStep(
      3,
      { action: 'PUSH', top: stack.length, capacity, value: val },
      [stack.length - 1],
      `Đẩy (Push) thành công phần tử ${val} vào đỉnh Stack.`,
      `Giá trị ${val} được đặt lên đỉnh ngăn xếp. Chỉ số top nâng lên thành ${stack.length}.`
    );
  }

  // Perform popping 1 or 2 times
  const pops = Math.max(1, Math.min(stack.length, 2));
  for (let p = 0; p < pops; p++) {
    const poppedVal = stack.pop();
    if (poppedVal === undefined) {
      addStep(
        5,
        { action: 'POP_ERROR', top: 0, capacity, value: 'underflow' },
        [],
        `Ủ bưu! Không thể Pop tiếp (Underflow) do Stack rỗng.`,
        `Không còn gì để lấy ra khỏi ngăn xếp.`
      );
      break;
    }

    addStep(
      6,
      { action: 'POP', top: stack.length, capacity, value: poppedVal },
      [],
      `Bốc (Pop) thành công phần tử ${poppedVal} ra khỏi đỉnh ngăn xếp.`,
      `Phần tử trên cùng ${poppedVal} đã bị lấy ra khỏi ngăn xếp (LIFO). Chỉ số top hạ xuống còn ${stack.length}.`
    );
  }

  return steps;
}
