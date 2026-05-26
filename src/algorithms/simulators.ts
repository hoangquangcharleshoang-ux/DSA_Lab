import { SimulatorGraph } from './bfs';
export type { SimulatorGraph };
import { bubbleSortPseudocode, generateBubbleSortSteps } from './bubbleSort';
import { selectionSortPseudocode, generateSelectionSortSteps } from './selectionSort';
import { insertionSortPseudocode, generateInsertionSortSteps } from './insertionSort';
import { mergeSortPseudocode, generateMergeSortSteps } from './mergeSort';
import { quickSortPseudocode, generateQuickSortSteps } from './quickSort';
import { stackPseudocode, generateStackSteps } from './stack';
import { queuePseudocode, generateQueueSteps } from './queue';
import { linkedListPseudocode, generateLinkedListSteps } from './linkedList';
import { preorderPseudocode, generatePreorderTraversalSteps } from './preorderTraversal';
import { postorderPseudocode, generatePostorderTraversalSteps } from './postorderTraversal';
import { inorderPseudocode, generateInorderTraversalSteps } from './inorderTraversal';
import { bstPseudocode, generateBSTSteps } from './bst';
import { heapPseudocode, generateHeapSteps } from './heap';
import { bfsPseudocode, generateBFSSteps } from './bfs';
import { dfsPseudocode, generateDFSSteps } from './dfs';
import { connectedComponentsPseudocode, generateConnectedComponentsSteps } from './connectedComponents';
import { bfsShortestPathPseudocode, generateBFSShortestPathSteps } from './bfsShortestPath';
import { dijkstraPseudocode, generateDijkstraSteps } from './advDijkstra';
import { bellmanFordPseudocode, generateBellmanFordSteps } from './advBellmanFord';
import { floydWarshallPseudocode, generateFloydWarshallSteps, reconstructFloydPath } from './advFloydWarshall';
import { topoKahnPseudocode, generateTopoKahnSteps } from './advTopoKahn';
import { topoDFSPseudocode, generateTopoDFSSteps } from './advTopoDFS';
import { kruskalPseudocode, generateKruskalSteps } from './advKruskal';
import { primPseudocode, generatePrimSteps } from './advPrim';

export {
  generateBubbleSortSteps,
  generateSelectionSortSteps,
  generateInsertionSortSteps,
  generateMergeSortSteps,
  generateQuickSortSteps,
  generateStackSteps,
  generateQueueSteps,
  generateLinkedListSteps,
  generatePreorderTraversalSteps,
  generatePostorderTraversalSteps,
  generateInorderTraversalSteps,
  generateBSTSteps,
  generateHeapSteps,
  generateBFSSteps,
  generateDFSSteps,
  generateConnectedComponentsSteps,
  generateBFSShortestPathSteps,
  generateDijkstraSteps,
  generateBellmanFordSteps,
  generateFloydWarshallSteps,
  reconstructFloydPath,
  generateTopoKahnSteps,
  generateTopoDFSSteps,
  generateKruskalSteps,
  generatePrimSteps,

  // Pseudocodes
  bubbleSortPseudocode,
  selectionSortPseudocode,
  insertionSortPseudocode,
  mergeSortPseudocode,
  quickSortPseudocode,
  stackPseudocode,
  queuePseudocode,
  linkedListPseudocode,
  preorderPseudocode,
  postorderPseudocode,
  inorderPseudocode,
  bstPseudocode,
  heapPseudocode,
  bfsPseudocode,
  dfsPseudocode,
  connectedComponentsPseudocode,
  bfsShortestPathPseudocode,
  dijkstraPseudocode,
  bellmanFordPseudocode,
  floydWarshallPseudocode,
  topoKahnPseudocode,
  topoDFSPseudocode,
  kruskalPseudocode,
  primPseudocode
};

export const defaultSimulatorGraph: SimulatorGraph = {
  nodes: [
    { id: 0, label: 'A' },
    { id: 1, label: 'B' },
    { id: 2, label: 'C' },
    { id: 3, label: 'D' },
    { id: 4, label: 'E' },
    { id: 5, label: 'F' }
  ],
  adjacencyList: {
    0: [1, 2],
    1: [0, 3, 4],
    2: [0, 5],
    3: [1],
    4: [1, 5],
    5: [2, 4]
  }
};

export const defaultComponentGraph: SimulatorGraph = {
  nodes: [
    { id: 0, label: 'A' },
    { id: 1, label: 'B' },
    { id: 2, label: 'C' },
    { id: 3, label: 'D' },
    { id: 4, label: 'E' },
    { id: 5, label: 'F' }
  ],
  adjacencyList: {
    0: [1],
    1: [0, 2],
    2: [1],
    3: [4],
    4: [3],
    5: []
  }
};
