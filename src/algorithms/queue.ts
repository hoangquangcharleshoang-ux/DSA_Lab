import { AlgorithmStep } from '../types';

export const queuePseudocode = [
  'class Queue:',
  '  function enqueue(x):',
  '    if size == capacity: return overflow',
  '    queue[rear++] = x',
  '  function dequeue():',
  '    if size == 0: return underflow',
  '    return queue[front++]'
];

export function generateQueueSteps(arr: number[]): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  const queueList: number[] = [];
  const capacity = 5;
  let stepCount = 0;
  let front = 0;
  let rear = 0;

  const addStep = (
    line: number,
    vars: Record<string, string | number | boolean>,
    hl: number[],
    desc: string,
    exp: string
  ) => {
    steps.push({
      id: `queue_${stepCount++}`,
      pseudocodeLine: line,
      variables: vars,
      dataState: { queue: [...queueList], front, rear },
      highlights: hl,
      description: desc,
      explanation: exp,
      complexityNote: 'Độ phức tạp: Enqueue: O(1), Dequeue: O(1). Không gian: O(N) theo kích thước mảng.'
    });
  };

  addStep(
    1,
    { action: 'Khởi tạo', front, rear, size: 0, capacity },
    [],
    `Khởi tạo hàng đợi Rỗng (Queue) với dung lượng cực đại là ${capacity}.`,
    `Hàng đợi (Queue) hoạt động theo nguyên tắc Vào trước Ra trước (FIFO). front và rear ban đầu ở mốc 0.`
  );

  const valsToPush = arr.length > 0 ? arr.slice(0, 4) : [10, 20, 30];

  for (const val of valsToPush) {
    if (queueList.length >= capacity) {
      addStep(
        2,
        { action: 'ENQUEUE_ERROR', front, rear, size: queueList.length, value: val },
        [],
        `Không thể Enqueue thêm ${val} do hàng đợi đầy (Overflow).`,
        `Hàng đợi đã chạm mốc dung lượng tối đa là ${capacity}.`
      );
      break;
    }

    queueList.push(val);
    rear++;
    addStep(
      3,
      { action: 'ENQUEUE', front, rear, size: queueList.length, value: val },
      [queueList.length - 1],
      `Bổ sung (Enqueue) phần tử ${val} vào cuối hàng đợi (rear).`,
      `Giá trị ${val} được ghi nhận tại vị trí rear. Chỉ số rear tăng lên thành ${rear}.`
    );
  }

  // Dequeue operations
  const deqs = Math.max(1, Math.min(queueList.length, 2));
  for (let d = 0; d < deqs; d++) {
    const dequeuedVal = queueList[front];
    if (dequeuedVal === undefined || front >= rear) {
      addStep(
        5,
        { action: 'DEQUEUE_ERROR', front, rear, size: 0, value: 'underflow' },
        [],
        `Không thể Dequeue (Underflow) do hàng đợi trống trơn.`,
        `Hàng đợi đã rỗng, không thể xuất xưởng thêm phần tử nào.`
      );
      break;
    }

    front++;
    addStep(
      6,
      { action: 'DEQUEUE', front, rear, size: rear - front, value: dequeuedVal },
      [],
      `Lấy (Dequeue) phần tử đầu tiên là ${dequeuedVal} ra khỏi hàng đợi (front).`,
      `Theo nguyên lý FIFO, phần tử lâu đời nhất (${dequeuedVal}) sẽ rời hàng đợi trước. front tiến lên ${front}.`
    );
  }

  return steps;
}
