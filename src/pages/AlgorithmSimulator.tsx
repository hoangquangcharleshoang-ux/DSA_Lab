import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import {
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
  primPseudocode,

  // Graphs
  defaultSimulatorGraph,
  defaultComponentGraph,
  SimulatorGraph
} from '../algorithms/simulators';

import { AlgorithmStep } from '../types';
import {
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  Sliders,
  ChevronRight,
  Activity,
  Cpu,
  Layers,
  HelpCircle,
  Hash,
  Share2,
  GitPullRequest,
  CheckCircle,
  FileText,
  AlertCircle,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const nodeLabels = ['A', 'B', 'C', 'D', 'E', 'F'];

type AlgoKey =
  | 'bubble'
  | 'selection'
  | 'insertion'
  | 'merge'
  | 'quick'
  | 'stack'
  | 'queue'
  | 'linkedlist'
  | 'preorder'
  | 'inorder'
  | 'postorder'
  | 'bst'
  | 'heap'
  | 'bfs'
  | 'dfs'
  | 'connected'
  | 'bfs_shortest'
  | 'dijkstra'
  | 'bellman_ford'
  | 'floyd_warshall'
  | 'topo_kahn'
  | 'topo_dfs'
  | 'kruskal'
  | 'prim';

export default function AlgorithmSimulator() {
  const { addStudySession, exercises, updateExercise } = useStore();

  const [selectedAlgo, setSelectedAlgo] = useState<AlgoKey>('bubble');
  const [speed, setSpeed] = useState<number>(1000);
  const [simulatorTab, setSimulatorTab] = useState<'basic' | 'advanced'>('basic');

  // General inputs
  const [inputArrayStr, setInputArrayStr] = useState<string>('12, 5, 20, 8, 14, 3');
  const [graphEdgesStr, setGraphEdgesStr] = useState<string>('A-B, A-C, B-D, B-E, C-F, E-F');
  const [startNode, setStartNode] = useState<number>(0); // Node A
  const [targetNode, setTargetNode] = useState<number>(5); // Node F

  // Graph Advanced States
  const [advEdgesText, setAdvEdgesText] = useState<string>(
    'A B 4\nA C 2\nB C 1\nB D 5\nC D 8\nC E 10\nD E 2\nD F 6\nE F 3'
  );
  const [advDirected, setAdvDirected] = useState<boolean>(true);
  const [advWeighted, setAdvWeighted] = useState<boolean>(true);
  const [advSource, setAdvSource] = useState<string>('A');
  const [advTarget, setAdvTarget] = useState<string>('F');
  const [floydStart, setFloydStart] = useState<string>('A');
  const [floydEnd, setFloydEnd] = useState<string>('F');
  const [reviewToast, setReviewToast] = useState<string | null>(null);

  // Steps state
  const [steps, rawSetSteps] = useState<AlgorithmStep[]>([]);
  const setSteps = (newSteps: AlgorithmStep[]) => {
    rawSetSteps(newSteps.map(s => ({ ...s, algo: selectedAlgo } as any)));
  };
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const timerRef = useRef<any>(null);

  const pseudocodes: Record<AlgoKey, string[]> = {
    bubble: bubbleSortPseudocode,
    selection: selectionSortPseudocode,
    insertion: insertionSortPseudocode,
    merge: mergeSortPseudocode,
    quick: quickSortPseudocode,
    stack: stackPseudocode,
    queue: queuePseudocode,
    linkedlist: linkedListPseudocode,
    preorder: preorderPseudocode,
    inorder: inorderPseudocode,
    postorder: postorderPseudocode,
    bst: bstPseudocode,
    heap: heapPseudocode,
    bfs: bfsPseudocode,
    dfs: dfsPseudocode,
    connected: connectedComponentsPseudocode,
    bfs_shortest: bfsShortestPathPseudocode,
    dijkstra: dijkstraPseudocode,
    bellman_ford: bellmanFordPseudocode,
    floyd_warshall: floydWarshallPseudocode,
    topo_kahn: topoKahnPseudocode,
    topo_dfs: topoDFSPseudocode,
    kruskal: kruskalPseudocode,
    prim: primPseudocode
  };

  // Build temporary custom graph from user edges
  const buildUserGraph = (): SimulatorGraph => {
    const list: Record<number, number[]> = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [] };
    const cleanEdges = graphEdgesStr.split(',').map((e) => e.trim());

    cleanEdges.forEach((edge) => {
      const parts = edge.split('-');
      if (parts.length === 2) {
        const uLabel = parts[0].toUpperCase().trim();
        const vLabel = parts[1].toUpperCase().trim();
        const u = nodeLabels.indexOf(uLabel);
        const v = nodeLabels.indexOf(vLabel);

        if (u !== -1 && v !== -1) {
          if (!list[u].includes(v)) list[u].push(v);
          if (!list[v].includes(u)) list[v].push(u); // Undirected graph
        }
      }
    });

    // Sort adjacencies alphabetically to ensure deterministic simulation results
    for (const key in list) {
      list[key].sort((a, b) => a - b);
    }

    return {
      nodes: [
        { id: 0, label: 'A' },
        { id: 1, label: 'B' },
        { id: 2, label: 'C' },
        { id: 3, label: 'D' },
        { id: 4, label: 'E' },
        { id: 5, label: 'F' }
      ],
      adjacencyList: list
    };
  };

  // Convert custom input string safely
  const parseNumArray = (str: string): number[] => {
    return str
      .split(',')
      .map((x) => parseInt(x.trim(), 10))
      .filter((x) => !isNaN(x));
  };

  // Convert custom graph input (edge list) safely
  const parseAdvGraph = (input: string, isWeighted: boolean) => {
    const lines = input.split('\n').map(l => l.trim()).filter(Boolean);
    const uniqueNodes = new Set<string>();
    const parsedEdges: { u: string; v: string; w: number }[] = [];

    lines.forEach((line, lineIdx) => {
      const parts = line.split(/\s+/).map(p => p.trim());
      
      // If first line is "n m" with integers, we skip it
      if (lineIdx === 0 && parts.length === 2 && !isNaN(Number(parts[0])) && !isNaN(Number(parts[1]))) {
        return;
      }

      if (parts.length >= 2) {
        const u = parts[0].toUpperCase();
        const v = parts[1].toUpperCase();
        let w = 1;
        if (isWeighted && parts.length >= 3) {
          const parsedW = parseFloat(parts[2]);
          if (!isNaN(parsedW)) {
            w = parsedW;
          }
        }
        uniqueNodes.add(u);
        uniqueNodes.add(v);
        parsedEdges.push({ u, v, w });
      }
    });

    const nodesList = Array.from(uniqueNodes).sort();
    return {
      nodes: nodesList.length > 0 ? nodesList : ['A', 'B', 'C', 'D'],
      edges: parsedEdges
    };
  };

  // Re-generate steps when anything changes
  const rebuildSteps = () => {
    setIsPlaying(false);
    setCurrentStepIdx(0);
    setValidationError(null);

    try {
      if (selectedAlgo === 'bubble') {
        const arr = parseNumArray(inputArrayStr);
        if (arr.length === 0) throw new Error('Mảng rỗng hoặc chứa ký tự không hợp lệ!');
        setSteps(generateBubbleSortSteps(arr));
      } else if (selectedAlgo === 'selection') {
        const arr = parseNumArray(inputArrayStr);
        if (arr.length === 0) throw new Error('Mảng rỗng!');
        setSteps(generateSelectionSortSteps(arr));
      } else if (selectedAlgo === 'insertion') {
        const arr = parseNumArray(inputArrayStr);
        if (arr.length === 0) throw new Error('Mảng rỗng!');
        setSteps(generateInsertionSortSteps(arr));
      } else if (selectedAlgo === 'merge') {
        const arr = parseNumArray(inputArrayStr);
        if (arr.length === 0) throw new Error('Mảng rỗng!');
        setSteps(generateMergeSortSteps(arr));
      } else if (selectedAlgo === 'quick') {
        const arr = parseNumArray(inputArrayStr);
        if (arr.length === 0) throw new Error('Mảng rỗng!');
        setSteps(generateQuickSortSteps(arr));
      } else if (selectedAlgo === 'stack') {
        const arr = parseNumArray(inputArrayStr);
        setSteps(generateStackSteps(arr));
      } else if (selectedAlgo === 'queue') {
        const arr = parseNumArray(inputArrayStr);
        setSteps(generateQueueSteps(arr));
      } else if (selectedAlgo === 'linkedlist') {
        const arr = parseNumArray(inputArrayStr);
        setSteps(generateLinkedListSteps(arr));
      } else if (selectedAlgo === 'preorder') {
        setSteps(generatePreorderTraversalSteps());
      } else if (selectedAlgo === 'inorder') {
        setSteps(generateInorderTraversalSteps());
      } else if (selectedAlgo === 'postorder') {
        setSteps(generatePostorderTraversalSteps());
      } else if (selectedAlgo === 'bst') {
        setSteps(generateBSTSteps());
      } else if (selectedAlgo === 'heap') {
        setSteps(generateHeapSteps());
      } else if (selectedAlgo === 'bfs') {
        const customGraph = buildUserGraph();
        setSteps(generateBFSSteps(customGraph, startNode));
      } else if (selectedAlgo === 'dfs') {
        const customGraph = buildUserGraph();
        setSteps(generateDFSSteps(customGraph, startNode));
      } else if (selectedAlgo === 'connected') {
        // Disjoint Graph specifically pre-configured or custom edges derived 
        const customGraph = buildUserGraph();
        setSteps(generateConnectedComponentsSteps(customGraph));
      } else if (selectedAlgo === 'bfs_shortest') {
        const customGraph = buildUserGraph();
        setSteps(generateBFSShortestPathSteps(customGraph, startNode, targetNode));
      } else if (selectedAlgo === 'dijkstra') {
        const { nodes, edges } = parseAdvGraph(advEdgesText, true);
        if (!nodes.includes(advSource)) throw new Error(`Đỉnh nguồn ${advSource} không tồn tại trong danh sách đỉnh!`);
        if (!nodes.includes(advTarget)) throw new Error(`Đỉnh đích ${advTarget} không tồn tại trong danh sách đỉnh!`);
        setSteps(generateDijkstraSteps(nodes, edges, advSource, advTarget, advDirected));
      } else if (selectedAlgo === 'bellman_ford') {
        const { nodes, edges } = parseAdvGraph(advEdgesText, true);
        if (!nodes.includes(advSource)) throw new Error(`Đỉnh nguồn ${advSource} không tồn tại trong danh sách đỉnh!`);
        setSteps(generateBellmanFordSteps(nodes, edges, advSource, advDirected));
      } else if (selectedAlgo === 'floyd_warshall') {
        const { nodes, edges } = parseAdvGraph(advEdgesText, true);
        setSteps(generateFloydWarshallSteps(nodes, edges, advDirected));
      } else if (selectedAlgo === 'topo_kahn') {
        const { nodes, edges } = parseAdvGraph(advEdgesText, false);
        setSteps(generateTopoKahnSteps(nodes, edges));
      } else if (selectedAlgo === 'topo_dfs') {
        const { nodes, edges } = parseAdvGraph(advEdgesText, false);
        setSteps(generateTopoDFSSteps(nodes, edges));
      } else if (selectedAlgo === 'kruskal') {
        const { nodes, edges } = parseAdvGraph(advEdgesText, true);
        setSteps(generateKruskalSteps(nodes, edges));
      } else if (selectedAlgo === 'prim') {
        const { nodes, edges } = parseAdvGraph(advEdgesText, true);
        if (!nodes.includes(advSource)) throw new Error(`Đỉnh gốc ${advSource} không tồn tại trong danh sách đỉnh!`);
        setSteps(generatePrimSteps(nodes, edges, advSource));
      }
    } catch (err: any) {
      setValidationError(err.message || 'Lỗi xử lý dữ liệu đầu vào.');
    }
  };

  // Force Sample Inputs instantly for specific algorithms
  const loadSamplePreset = (algo: AlgoKey) => {
    if (['bubble', 'selection', 'insertion', 'merge', 'quick'].includes(algo)) {
      setInputArrayStr('12, 5, 20, 8, 14, 3');
    } else if (['stack', 'queue'].includes(algo)) {
      setInputArrayStr('10, 20, 30');
    } else if (algo === 'linkedlist') {
      setInputArrayStr('5, 12, 8');
    } else if (['bfs', 'dfs', 'connected', 'bfs_shortest'].includes(algo)) {
      setGraphEdgesStr('A-B, A-C, B-D, B-E, C-F, E-F');
      setStartNode(0);
      setTargetNode(5);
    } else if (['dijkstra', 'bellman_ford', 'floyd_warshall'].includes(algo)) {
      if (algo === 'bellman_ford') {
        setAdvEdgesText('A B 4\nA C 3\nB C -2\nC D 2\nD E 2');
        setAdvDirected(true);
        setAdvWeighted(true);
        setAdvSource('A');
        setAdvTarget('E');
      } else {
        setAdvEdgesText('A B 4\nA C 2\nB C 1\nB D 5\nC D 8\nC E 10\nD E 2\nD F 6\nE F 3');
        setAdvDirected(true);
        setAdvWeighted(true);
        setAdvSource('A');
        setAdvTarget('F');
      }
    } else if (['topo_kahn', 'topo_dfs'].includes(algo)) {
      setAdvEdgesText('A B 1\nA C 1\nB D 1\nC D 1\nD E 1\nD F 1');
      setAdvDirected(true);
      setAdvWeighted(false);
    } else if (['kruskal', 'prim'].includes(algo)) {
      setAdvEdgesText('A B 4\nA C 3\nB C 1\nB D 2\nC D 4\nC E 5\nD E 8\nD F 6\nE F 3');
      setAdvDirected(false);
      setAdvWeighted(true);
      setAdvSource('A');
    }
  };

  useEffect(() => {
    loadSamplePreset(selectedAlgo);
  }, [selectedAlgo]);

  useEffect(() => {
    rebuildSteps();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [
    selectedAlgo,
    startNode,
    targetNode,
    inputArrayStr,
    graphEdgesStr,
    advEdgesText,
    advDirected,
    advWeighted,
    advSource,
    advTarget
  ]);

  // Handle auto-playing logic
  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);

    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setCurrentStepIdx((prevIdx) => {
          if (prevIdx < steps.length - 1) {
            return prevIdx + 1;
          } else {
            setIsPlaying(false);
            addStudySession(1, 'simulator', []);
            return prevIdx;
          }
        });
      }, speed);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, steps, speed]);

  const handleStepForward = () => {
    setIsPlaying(false);
    if (currentStepIdx < steps.length - 1) {
      setCurrentStepIdx((prev) => prev + 1);
    }
  };

  const handleStepBackward = () => {
    setIsPlaying(false);
    if (currentStepIdx > 0) {
      setCurrentStepIdx((prev) => prev - 1);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStepIdx(0);
  };

  const handleAddToReview = () => {
    const matchedEx = exercises.find(e => {
      const normalizedAlgo = selectedAlgo.toLowerCase();
      if (normalizedAlgo === 'dijkstra') {
        return e.id?.includes('dijkstra') || e.tags?.includes('dijkstra') || e.title?.toLowerCase().includes('dijkstra');
      }
      if (normalizedAlgo === 'bellman_ford') {
        return e.id?.includes('bellman') || e.id?.includes('negative_edge') || e.tags?.includes('bellman_ford') || e.title?.toLowerCase().includes('bellman_ford') || e.title?.toLowerCase().includes('bellman');
      }
      if (normalizedAlgo === 'floyd_warshall') {
        return e.id?.includes('floyd') || e.tags?.includes('floyd_warshall') || e.title?.toLowerCase().includes('floyd');
      }
      if (normalizedAlgo === 'topo_kahn') {
        return (e.id?.includes('topo') && e.id?.includes('kahn')) || e.title?.toLowerCase().includes('kahn') || e.title?.toLowerCase().includes('topo kahn');
      }
      if (normalizedAlgo === 'topo_dfs') {
        return (e.id?.includes('topo') && e.id?.includes('dfs')) || e.title?.toLowerCase().includes('topo dfs');
      }
      if (normalizedAlgo === 'kruskal') {
        return e.id?.includes('kruskal') || e.tags?.includes('kruskal') || e.title?.toLowerCase().includes('kruskal');
      }
      if (normalizedAlgo === 'prim') {
        return e.id?.includes('prim') || e.tags?.includes('prim') || e.title?.toLowerCase().includes('prim');
      }
      return e.id?.toLowerCase().includes(normalizedAlgo) || e.title?.toLowerCase().includes(normalizedAlgo);
    });

    if (matchedEx) {
      updateExercise(matchedEx.id, { status: 'review' });
      setReviewToast(`🎉 Đã thêm bài tập "${matchedEx.title}" vào danh sách Ôn tập Exam Mode!`);
      setTimeout(() => setReviewToast(null), 3550);
    } else {
      setReviewToast(`⚠️ Không tìm thấy bài tập tương ứng cho thuật toán này trong seedData.`);
      setTimeout(() => setReviewToast(null), 3550);
    }
  };

  const activeStep: AlgorithmStep | undefined = steps[currentStepIdx];
  const codeLines = pseudocodes[selectedAlgo] || [];

  return (
    <div className="space-y-6" id="simulator-premium-view-root">
      
      {/* Top Heading banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-805 pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold font-display text-zinc-100 flex items-center gap-2">
            <Activity className="w-6 h-6 text-emerald-400" />
            DSA Step-by-Step Simulator 🔬
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Bộ mô phỏng thuật toán từng bước tối tân, trực quan hóa biến số, hàng đợi, ngăn xếp, cây nhị phân, bộ đồ thị ôn thi A+.
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex bg-zinc-950 p-1 border border-zinc-850 rounded-lg shrink-0">
          <button
            onClick={() => {
              setSimulatorTab('basic');
              setSelectedAlgo('bubble');
            }}
            className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              simulatorTab === 'basic'
                ? 'bg-emerald-600 text-zinc-50'
                : 'text-zinc-400 hover:text-zinc-250'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Luyện giải thuật cơ bản
          </button>
          <button
            onClick={() => {
              setSimulatorTab('advanced');
              setSelectedAlgo('dijkstra');
            }}
            className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              simulatorTab === 'advanced'
                ? 'bg-indigo-600 text-zinc-50'
                : 'text-zinc-400 hover:text-zinc-250'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            Đồ thị nâng cao (A+ Exam)
          </button>
        </div>
      </div>

      {/* Review Success Toast Notification */}
      {reviewToast && (
        <div className="p-3.5 bg-indigo-950/80 border border-indigo-500/30 text-indigo-300 font-medium text-xs rounded-xl flex items-center gap-2.5 shadow-lg animate-fade-in">
          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{reviewToast}</span>
        </div>
      )}

      {/* Main categories selector grids */}
      {simulatorTab === 'basic' ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          
          {/* Sorting Group */}
          <div className="bg-zinc-900/80 p-3 rounded-xl border border-zinc-800 space-y-2">
            <span className="text-[10px] font-bold text-zinc-400 tracking-wider uppercase block">Sắp xếp (Sorts)</span>
            <div className="flex flex-wrap gap-1.5">
              {(['bubble', 'selection', 'insertion', 'merge', 'quick'] as AlgoKey[]).map((key) => (
                <button
                  key={key}
                  onClick={() => setSelectedAlgo(key)}
                  className={`px-2.5 py-1 rounded text-xs transition cursor-pointer font-medium ${
                    selectedAlgo === key
                      ? 'bg-emerald-600 text-zinc-50 font-bold'
                      : 'bg-zinc-950 text-zinc-400 hover:text-zinc-200 border border-zinc-805'
                  }`}
                >
                  {key === 'bubble' && 'Bubble'}
                  {key === 'selection' && 'Selection'}
                  {key === 'insertion' && 'Insertion'}
                  {key === 'merge' && 'Merge'}
                  {key === 'quick' && 'Quick'}
                </button>
              ))}
            </div>
          </div>

          {/* Basic Data Structures */}
          <div className="bg-zinc-900/80 p-3 rounded-xl border border-zinc-800 space-y-2">
            <span className="text-[10px] font-bold text-zinc-400 tracking-wider uppercase block">Cấu trúc cơ bản (Base DS)</span>
            <div className="flex flex-wrap gap-1.5">
              {(['stack', 'queue', 'linkedlist'] as AlgoKey[]).map((key) => (
                <button
                  key={key}
                  onClick={() => setSelectedAlgo(key)}
                  className={`px-2.5 py-1 rounded text-xs transition cursor-pointer font-medium ${
                    selectedAlgo === key
                      ? 'bg-emerald-600 text-zinc-50 font-bold'
                      : 'bg-zinc-950 text-zinc-400 hover:text-zinc-200 border border-zinc-805'
                  }`}
                >
                  {key === 'stack' && 'Stack'}
                  {key === 'queue' && 'Queue'}
                  {key === 'linkedlist' && 'Linked List'}
                </button>
              ))}
            </div>
          </div>

          {/* Tree Group */}
          <div className="bg-zinc-900/80 p-3 rounded-xl border border-zinc-800 space-y-2">
            <span className="text-[10px] font-bold text-zinc-400 tracking-wider uppercase block">Hình Cây (Trees)</span>
            <div className="flex flex-wrap gap-1.5">
              {(['preorder', 'inorder', 'postorder', 'bst', 'heap'] as AlgoKey[]).map((key) => (
                <button
                  key={key}
                  onClick={() => setSelectedAlgo(key)}
                  className={`px-2.5 py-1 rounded text-xs transition cursor-pointer font-medium ${
                    selectedAlgo === key
                      ? 'bg-emerald-600 text-zinc-50 font-bold'
                      : 'bg-zinc-955 text-zinc-400 hover:text-zinc-200 border border-zinc-805'
                  }`}
                >
                  {key === 'preorder' && 'Preorder'}
                  {key === 'inorder' && 'Inorder'}
                  {key === 'postorder' && 'Postorder'}
                  {key === 'bst' && 'BST Node'}
                  {key === 'heap' && 'Max Heap'}
                </button>
              ))}
            </div>
          </div>

          {/* Graph Group */}
          <div className="bg-zinc-900/80 p-3 rounded-xl border border-zinc-800 space-y-2">
            <span className="text-[10px] font-bold text-zinc-400 tracking-wider uppercase block">Đồ thị (Graphs)</span>
            <div className="flex flex-wrap gap-1.5">
              {(['bfs', 'dfs', 'connected', 'bfs_shortest'] as AlgoKey[]).map((key) => (
                <button
                  key={key}
                  onClick={() => setSelectedAlgo(key)}
                  className={`px-2.5 py-1 rounded text-xs transition cursor-pointer font-medium ${
                    selectedAlgo === key
                      ? 'bg-emerald-600 text-zinc-50 font-bold'
                      : 'bg-zinc-950 text-zinc-400 hover:text-zinc-200 border border-zinc-805'
                  }`}
                >
                  {key === 'bfs' && 'BFS'}
                  {key === 'dfs' && 'DFS'}
                  {key === 'connected' && 'Component'}
                  {key === 'bfs_shortest' && 'Shortest Edge'}
                </button>
              ))}
            </div>
          </div>

        </div>
      ) : (
        /* Graph Advanced A+ View Tab */
        <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 space-y-3">
          <div className="flex items-center justify-between border-b border-zinc-850 pb-2">
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-indigo-400 animate-pulse" />
              Chuyên mục đồ thị nâng cao (A+ Exam Prep)
            </span>
            <span className="text-[10px] text-zinc-500 italic">Đầy đủ truy vết, bảng trạng thái, kiểm thử chu trình âm/dư</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {(['dijkstra', 'bellman_ford', 'floyd_warshall', 'topo_kahn', 'topo_dfs', 'kruskal', 'prim'] as AlgoKey[]).map((key) => {
              const isActive = selectedAlgo === key;
              return (
                <button
                  key={key}
                  onClick={() => setSelectedAlgo(key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition flex items-center gap-1.5 border ${
                    isActive
                      ? 'bg-indigo-600 border-indigo-500 text-zinc-50 shadow-md transform scale-102 font-bold'
                      : 'bg-zinc-955 border-zinc-805 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                  }`}
                >
                  {key === 'dijkstra' && '1. Dijkstra Shortest Path'}
                  {key === 'bellman_ford' && '2. Bellman-Ford Shortest Path'}
                  {key === 'floyd_warshall' && '3. Floyd-Warshall All-Pairs'}
                  {key === 'topo_kahn' && '4. Topological Kahn (Queue)'}
                  {key === 'topo_dfs' && '5. Topological DFS (Stack)'}
                  {key === 'kruskal' && "6. Kruskal's MST (DSU)"}
                  {key === 'prim' && "7. Prim's MST (PQ)"}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Inputs Deck and Options Config */}
      <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 flex flex-wrap items-center justify-between gap-4">
        
        {/* Dynamic inputs rendering */}
        <div className="flex flex-wrap items-center gap-4 w-full justify-between">
          
          <div className="flex flex-wrap items-center gap-3">
            {/* Numbers Array inputs */}
            {['bubble', 'selection', 'insertion', 'merge', 'quick', 'stack', 'queue', 'linkedlist'].includes(selectedAlgo) && (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-zinc-400 font-sans font-medium shrink-0">Dãy số:</span>
                <input
                  type="text"
                  value={inputArrayStr}
                  onChange={(e) => setInputArrayStr(e.target.value)}
                  placeholder="Ví dụ: 8, 3, 12, 1, 5"
                  className="bg-zinc-950 border border-zinc-800 text-zinc-100 text-xs rounded-lg px-3 py-1.5 w-[200px] outline-none focus:border-emerald-500"
                />
              </div>
            )}

            {/* Graph edges inputs */}
            {['bfs', 'dfs', 'connected', 'bfs_shortest'].includes(selectedAlgo) && (
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-zinc-400 font-sans font-medium shrink-0">Các cạnh kề:</span>
                  <input
                    type="text"
                    value={graphEdgesStr}
                    onChange={(e) => setGraphEdgesStr(e.target.value)}
                    placeholder="Ví dụ: A-B, A-C, B-D"
                    className="bg-zinc-950 border border-zinc-800 text-zinc-100 text-xs rounded-lg px-3 py-1.5 w-[220px] outline-none focus:border-emerald-500"
                  />
                </div>

                {!['connected'].includes(selectedAlgo) && (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-zinc-400 font-sans font-medium shrink-0 font-mono">Bắt đầu:</span>
                    <select
                      value={startNode}
                      onChange={(e) => setStartNode(parseInt(e.target.value))}
                      className="bg-zinc-950 border border-zinc-800 text-zinc-100 text-xs rounded-lg p-1 px-1.5 outline-none font-medium"
                    >
                      {nodeLabels.map((l, i) => (
                        <option key={i} value={i}>{l}</option>
                      ))}
                    </select>
                  </div>
                )}

                {selectedAlgo === 'bfs_shortest' && (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-zinc-400 font-sans font-medium shrink-0 font-mono">Đích đến:</span>
                    <select
                      value={targetNode}
                      onChange={(e) => setTargetNode(parseInt(e.target.value))}
                      className="bg-zinc-950 border border-zinc-800 text-zinc-100 text-xs rounded-lg p-1 px-1.5 outline-none font-medium"
                    >
                      {nodeLabels.map((l, i) => (
                        <option key={i} value={i}>{l}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            )}

            {/* Advanced Graph Inputs */}
            {['dijkstra', 'bellman_ford', 'floyd_warshall', 'topo_kahn', 'topo_dfs', 'kruskal', 'prim'].includes(selectedAlgo) && (
              <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-zinc-400 font-sans font-medium shrink-0">Danh sách Cạnh (u v w):</span>
                    <HelpCircle className="w-3.5 h-3.5 text-zinc-500 hover:text-zinc-350 cursor-help" title="Nhập danh sách cạnh phân tách bằng khoảng trắng. Mỗi dòng là 1 cạnh: u v w. Ví dụ: A B 10" />
                  </div>
                  <textarea
                    rows={2}
                    value={advEdgesText}
                    onChange={(e) => setAdvEdgesText(e.target.value)}
                    placeholder="A B 4&#10;A C 2&#10;B C 1"
                    className="bg-zinc-955 border border-zinc-805 text-zinc-100 font-mono text-xs rounded-lg px-2.5 py-1 w-[240px] h-[55px] outline-none focus:border-indigo-500 resize-none"
                  />
                </div>

                {/* Checkboxes */}
                <div className="flex flex-col gap-1 text-xs">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold">Cấu hình Đồ thị</span>
                  <div className="flex items-center gap-3 py-1">
                    <label className="flex items-center gap-1.5 cursor-pointer text-zinc-300">
                      <input
                        type="checkbox"
                        checked={advDirected}
                        disabled={['kruskal', 'prim'].includes(selectedAlgo)}
                        onChange={(e) => setAdvDirected(e.target.checked)}
                        className="accent-indigo-500"
                      />
                      Có hướng
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer text-zinc-300">
                      <input
                        type="checkbox"
                        checked={advWeighted}
                        disabled={['topo_kahn', 'topo_dfs'].includes(selectedAlgo)}
                        onChange={(e) => setAdvWeighted(e.target.checked)}
                        className="accent-indigo-500"
                      />
                      Có trọng số
                    </label>
                  </div>
                </div>

                {/* Source specify */}
                {['dijkstra', 'bellman_ford', 'prim'].includes(selectedAlgo) && (
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] text-zinc-500 uppercase font-bold">Đỉnh nguờn / gốc</span>
                    <input
                      type="text"
                      value={advSource}
                      onChange={(e) => setAdvSource(e.target.value.toUpperCase())}
                      className="bg-zinc-950 border border-zinc-800 text-zinc-200 text-xs rounded-lg w-12 text-center p-1 outline-none font-bold focus:border-indigo-500"
                    />
                  </div>
                )}

                {/* Target specify */}
                {selectedAlgo === 'dijkstra' && (
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] text-zinc-500 uppercase font-bold">Đỉnh đích</span>
                    <input
                      type="text"
                      value={advTarget}
                      onChange={(e) => setAdvTarget(e.target.value.toUpperCase())}
                      className="bg-zinc-950 border border-zinc-800 text-zinc-200 text-xs rounded-lg w-12 text-center p-1 outline-none font-bold focus:border-indigo-500"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Illustrative preset logic */}
            {['preorder', 'inorder', 'postorder', 'bst', 'heap'].includes(selectedAlgo) && (
              <div className="flex items-center gap-2 text-xs text-zinc-500 italic bg-zinc-950 p-2 rounded-lg border border-zinc-805">
                💡 Cây nhị phân/Heap tối ưu chuẩn được nạp tự động để đạt trực quan tốt nhất.
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 self-end mt-2 md:mt-0">
            <button
              onClick={() => {
                loadSamplePreset(selectedAlgo);
                rebuildSteps();
              }}
              className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-750 text-zinc-200 border border-zinc-700 font-semibold text-xs rounded-lg transition shrink-0 cursor-pointer"
            >
              Nạp mẫu (Load Sample)
            </button>

            {['dijkstra', 'bellman_ford', 'floyd_warshall', 'topo_kahn', 'topo_dfs', 'kruskal', 'prim'].includes(selectedAlgo) && (
              <button
                onClick={handleAddToReview}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-zinc-50 font-bold text-xs rounded-lg transition shadow-md flex items-center gap-1.5 cursor-pointer shrink-0"
                title="Đánh dấu bài tập liên quan tới thuật toán này cần ôn thi trong phòng Lab"
              >
                <CheckCircle className="w-3.5 h-3.5 animate-bounce" />
                Ôn thi A+ (Add to Review)
              </button>
            )}
          </div>
        </div>

        {/* Play controls speed & slider */}
        <div className="flex flex-wrap items-center gap-4">
          
          <div className="flex items-center gap-2 text-xs">
            <Sliders className="w-4 h-4 text-zinc-400" />
            <span className="text-zinc-400 shrink-0 font-medium">Tốc độ:</span>
            <input
              type="range"
              min={300}
              max={2500}
              step={100}
              value={speed}
              onChange={(e) => setSpeed(parseInt(e.target.value))}
              className="accent-emerald-500 w-[100px] cursor-pointer"
            />
            <span className="font-mono text-zinc-500 text-[10px]">{(speed / 1000).toFixed(1)} giây</span>
          </div>

          <div className="flex items-center gap-1.5 bg-zinc-950 p-1 border border-zinc-800 rounded-lg shrink-0">
            <button
              onClick={handleStepBackward}
              disabled={currentStepIdx === 0}
              className="p-1.5 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 disabled:opacity-30 rounded transition cursor-pointer"
              title="Lùi 1 bước"
            >
              <SkipForward className="w-4 h-4 rotate-180" />
            </button>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-1.5 bg-emerald-600 hover:bg-emerald-500 text-zinc-50 rounded transition cursor-pointer"
              title={isPlaying ? 'Tạm dừng (Pause)' : 'Tự động chạy (Run)'}
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
            </button>
            <button
              onClick={handleStepForward}
              disabled={currentStepIdx >= steps.length - 1}
              className="p-1.5 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 disabled:opacity-30 rounded transition cursor-pointer"
              title="Tiếp 1 bước"
            >
              <SkipForward className="w-4 h-4" />
            </button>
            <button
              onClick={handleReset}
              className="p-1.5 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 rounded transition border-l border-zinc-800 cursor-pointer"
              title="Đặt lại (Reset)"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>

      {validationError && (
        <div className="p-3 bg-red-950/40 text-red-400 text-xs border border-red-900 rounded-lg text-left">
          ⚠️ {validationError}
        </div>
      )}

      {/* Visual board grid display */}
      {activeStep && (activeStep as any).algo === selectedAlgo ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-left">
          
          {/* Main Visualization Board Card */}
          <div className="lg:col-span-7 bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between space-y-8 min-h-[440px]">
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10">Trực quan hóa xử lý</span>
                <span className="text-[10px] font-mono text-zinc-500 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-805">Bước {currentStepIdx + 1} / {steps.length}</span>
              </div>
              <p className="text-zinc-100 leading-relaxed text-sm bg-zinc-950 p-4 rounded-xl border border-zinc-800 font-sans">
                {activeStep.description}
              </p>
            </div>

            {/* Visual renders matching algorithm class */}
            <div className="flex-1 flex items-center justify-center p-6 bg-zinc-950/40 rounded-xl border border-zinc-850/40 min-h-[220px]">
              
              {/* SORTING CLASSES BAR CHART */}
              {['bubble', 'selection', 'insertion', 'merge', 'quick'].includes(selectedAlgo) && (
                <div className="flex items-end justify-center gap-3 md:gap-4.5 w-full h-[180px] max-w-sm pt-4">
                  {(activeStep.dataState as number[]).map((val, idx) => {
                    const isHighlighted = activeStep.highlights.includes(idx);
                    
                    // Style determination based on state
                    let barColor = 'bg-gradient-to-t from-zinc-800 to-zinc-600';
                    let textClass = 'text-zinc-400';

                    if (isHighlighted) {
                      barColor = 'bg-gradient-to-t from-amber-600 to-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.25)]';
                      textClass = 'text-amber-300 font-bold';
                    } else if (['bubble', 'selection', 'insertion'].includes(selectedAlgo)) {
                      // Done sections can be highlighted emerald
                      let isDone = false;
                      const iVar = activeStep.variables.i;
                      if (typeof iVar === 'number') {
                        if (selectedAlgo === 'selection' && idx < iVar) isDone = true;
                        if (selectedAlgo === 'bubble' && idx >= (activeStep.dataState.length - iVar)) isDone = true;
                      }
                      if (isDone) {
                        barColor = 'bg-gradient-to-t from-emerald-600 to-emerald-400';
                        textClass = 'text-emerald-300';
                      } else {
                        barColor = 'bg-gradient-to-t from-indigo-700 to-indigo-500';
                        textClass = 'text-indigo-300';
                      }
                    } else {
                      barColor = 'bg-gradient-to-t from-indigo-700 to-indigo-500';
                      textClass = 'text-indigo-300';
                    }

                    const maxVal = Math.max(...(activeStep.dataState as number[]), 1);
                    const heightPercent = Math.min(100, Math.max(20, (val / maxVal) * 100));

                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-2 max-w-[44px]">
                        <div 
                          className={`w-full rounded-t-md transition-all duration-300 relative group flex items-end justify-center ${barColor}`}
                          style={{ height: `${heightPercent}%` }}
                        >
                          <span className="mb-2 text-xs font-mono font-bold text-zinc-100 block">{val}</span>
                        </div>
                        <span className={`text-[10px] font-mono ${textClass}`}>[{idx}]</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* STACK REPRESENTATION */}
              {selectedAlgo === 'stack' && (
                <div className="flex flex-col items-center gap-3 w-full max-w-xs">
                  <div className="w-full text-center text-xs font-mono text-zinc-400 mb-1">
                    Dung lượng: {activeStep.variables.capacity} | Top: {activeStep.variables.top}
                  </div>
                  <div className="border-2 border-dashed border-zinc-700 rounded-lg p-2.5 w-full bg-zinc-950/60 flex flex-col-reverse gap-2 min-h-[160px]">
                    {Array.from({ length: 5 }).map((_, slotIdx) => {
                      const val = (activeStep.dataState as number[])[slotIdx];
                      const isTopSlot = slotIdx === (activeStep.dataState as number[]).length - 1 && val !== undefined;

                      return (
                        <div
                          key={slotIdx}
                          className={`p-2.5 text-center text-xs font-bold rounded-md transition duration-300 border ${
                            val !== undefined
                              ? isTopSlot
                                ? 'bg-amber-600 text-zinc-100 border-amber-400 shadow-md transform scale-102 font-mono'
                                : 'bg-emerald-600/80 text-zinc-100 border-emerald-500 font-mono'
                              : 'bg-zinc-900/40 text-zinc-600 border-zinc-800 border-dashed italic'
                          }`}
                        >
                          {val !== undefined ? `[${slotIdx}] = ${val} ${isTopSlot ? ' 📌 (TOP)' : ''}` : '(rỗng)'}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* QUEUE REPRESENTATION */}
              {selectedAlgo === 'queue' && (
                <div className="flex flex-col gap-4 w-full max-w-sm">
                  <div className="w-full text-center text-xs font-mono text-zinc-400">
                    Front index: {activeStep.variables.front} | Rear index: {activeStep.variables.rear}
                  </div>
                  <div className="flex items-center gap-3 border border-zinc-800 bg-zinc-950 p-4 rounded-xl overflow-x-auto min-h-[100px]">
                    {Array.from({ length: 5 }).map((_, slotIdx) => {
                      const val = activeStep.dataState.queue[slotIdx];
                      const isFrontIdx = slotIdx === activeStep.dataState.front;
                      const isRearIdx = slotIdx === activeStep.dataState.rear - 1;

                      return (
                        <div key={slotIdx} className="flex-1 flex flex-col items-center gap-1.5 min-w-[50px]">
                          <div className={`p-3 w-full text-center text-xs font-mono font-bold rounded-lg border transition ${
                            val !== undefined
                              ? isFrontIdx
                                ? 'bg-amber-500 text-zinc-950 border-amber-300 scale-105 shadow'
                                : isRearIdx
                                ? 'bg-indigo-600 text-zinc-100 border-indigo-400'
                                : 'bg-emerald-600/80 text-zinc-100 border-emerald-500'
                              : 'bg-zinc-900 text-zinc-600 border-zinc-850 border-dashed italic'
                          }`}>
                            {val !== undefined ? val : '-'}
                          </div>
                          <span className="text-[9px] font-mono font-semibold uppercase text-zinc-500 text-center">
                            {isFrontIdx && <span className="text-amber-400">FRONT</span>}
                            {isRearIdx && <span className="text-indigo-400">REAR</span>}
                            {!isFrontIdx && !isRearIdx && `[${slotIdx}]`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* LINKED LIST REPRESENTATION */}
              {selectedAlgo === 'linkedlist' && (
                <div className="flex flex-wrap items-center justify-center gap-4 py-6">
                  {activeStep.dataState.nodes.map((node: any, idx: number) => {
                    const isCurrent = activeStep.variables.currNodeId === node.id || activeStep.highlights.includes(idx);
                    return (
                      <div key={node.id} className="flex items-center gap-3 shrink-0">
                        {/* LL Node box */}
                        <div className={`flex rounded-lg overflow-hidden border transition text-xs font-mono ${
                          isCurrent
                            ? 'border-amber-400 ring-2 ring-amber-500/20 shadow scale-105'
                            : 'border-zinc-800'
                        }`}>
                          <div className={`p-2.5 px-3.5 font-bold ${isCurrent ? 'bg-amber-500 text-zinc-950' : 'bg-zinc-800 text-zinc-200'}`}>
                            {node.val}
                          </div>
                          <div className="p-2.5 bg-zinc-950 text-zinc-400 border-l border-zinc-850 flex items-center text-[10px]">
                            {node.nextId ? 'ptr •' : 'NULL'}
                          </div>
                        </div>
                        {node.nextId && <ChevronRight className="w-4 h-4 text-emerald-500 animate-pulse" />}
                      </div>
                    );
                  })}

                  {activeStep.dataState.tempNode && (
                    <div className="mt-4 p-3 bg-indigo-950/40 border border-indigo-900 rounded-xl flex items-center gap-3 w-full justify-center">
                      <span className="text-xs text-indigo-400 font-bold">Node chèn mới:</span>
                      <div className="flex rounded-lg overflow-hidden border border-indigo-500">
                        <div className="p-2.5 px-3.5 bg-indigo-600 text-zinc-100 font-bold font-mono">
                          {activeStep.dataState.tempNode.val}
                        </div>
                        <div className="p-2.5 bg-zinc-950 text-zinc-400 border-l border-zinc-850 flex items-center text-[10px]">
                          {activeStep.dataState.tempNode.nextId ? 'ptr •' : 'NULL'}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* BINARY TREES / TRAVERSALS / BST */}
              {['preorder', 'inorder', 'postorder', 'bst'].includes(selectedAlgo) && (
                <div className="flex flex-col items-center gap-6 w-full">
                  
                  {/* Visual tree representation using node connections */}
                  <div className="flex justify-center gap-12 relative w-full max-w-xs select-none">
                    {/* Node 1 Root */}
                    <div className="flex flex-col items-center gap-1">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border-2 transition ${
                        activeStep.highlights.includes(1) || activeStep.highlights.includes(20)
                          ? 'bg-amber-500 text-zinc-950 border-amber-300 scale-110 shadow animate-bounce'
                          : 'bg-zinc-800 text-zinc-200 border-zinc-700'
                      }`}>
                        {selectedAlgo === 'bst' ? '20' : '1'}
                      </div>
                      <span className="text-[9px] text-zinc-500">ROOT</span>

                      {/* Connectors to children */}
                      <div className="flex justify-between w-24 border-t border-dashed border-zinc-700 mt-2 h-2 relative">
                        {/* Node 2 Left */}
                        <div className="flex flex-col items-center gap-1 absolute -left-4 top-1">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs border-2 transition ${
                            activeStep.highlights.includes(2) || activeStep.highlights.includes(10)
                              ? 'bg-amber-500 text-zinc-950 border-amber-300 scale-110 shadow animate-bounce'
                              : 'bg-zinc-800 text-zinc-200 border-zinc-700'
                          }`}>
                            {selectedAlgo === 'bst' ? '10' : '2'}
                          </div>
                          
                          {/* Inner level left */}
                          {selectedAlgo !== 'bst' && (
                            <div className="flex justify-between w-16 border-t border-dashed border-zinc-700 mt-2 h-2 relative">
                              <div className="flex flex-col items-center absolute -left-3 top-1">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition ${
                                  activeStep.highlights.includes(4) ? 'bg-amber-500 text-zinc-950 scale-110' : 'bg-zinc-800 text-zinc-200'
                                }`}>
                                  4
                                </div>
                              </div>
                              <div className="flex flex-col items-center absolute -right-3 top-1">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition ${
                                  activeStep.highlights.includes(5) ? 'bg-amber-500 text-zinc-950 scale-110' : 'bg-zinc-800 text-zinc-200'
                                }`}>
                                  5
                                </div>
                              </div>
                            </div>
                          )}

                          {/* BST insert dynamic render for 15 */}
                          {selectedAlgo === 'bst' && activeStep.dataState['15'] && (
                            <div className="flex justify-center w-12 border-t border-dashed border-zinc-700 mt-2 h-2 relative">
                              <div className="flex flex-col items-center absolute -right-2 top-1">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition ${
                                  activeStep.highlights.includes(15) ? 'bg-amber-500 text-zinc-950 scale-110' : 'bg-zinc-800 text-zinc-200'
                                }`}>
                                  15
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Node 3 Right */}
                        {activeStep.dataState['30'] || selectedAlgo !== 'bst' ? (
                          <div className="flex flex-col items-center gap-1 absolute -right-4 top-1">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs border-2 transition ${
                              activeStep.highlights.includes(3) || activeStep.highlights.includes(30)
                                ? 'bg-amber-500 text-zinc-950 border-amber-300 scale-110 shadow animate-bounce'
                                : 'bg-zinc-800 text-zinc-200 border-zinc-700'
                            }`}>
                              {selectedAlgo === 'bst' ? '30' : '3'}
                            </div>
                          </div>
                        ) : (
                          <div className="absolute -right-4 top-2 text-[9px] text-zinc-600 italic">xóa (NULL)</div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Traversal Order Output print */}
                  <div className="w-full bg-zinc-950 p-3 rounded-lg border border-zinc-805 text-center text-xs">
                    <span className="font-semibold text-zinc-400 mr-2 uppercase block md:inline mb-1 md:mb-0">Thứ tự đã duyệt NLR/LNR:</span>
                    <span className="font-mono font-bold text-emerald-400">
                      {activeStep.dataState.order && activeStep.dataState.order.length > 0
                        ? activeStep.dataState.order.join(' → ')
                        : 'Bắt đầu...'}
                    </span>
                  </div>

                </div>
              )}

              {/* HEAP ARRAY AND CONNECTIONS */}
              {selectedAlgo === 'heap' && (
                <div className="flex flex-col items-center gap-6 w-full">
                  <div className="w-full text-center text-xs font-mono text-zinc-400">
                    Max Heap dạng Mảng:
                  </div>
                  <div className="flex items-center gap-2 border border-zinc-800 bg-zinc-950 p-3 rounded-xl overflow-x-auto w-full justify-center">
                    {(activeStep.dataState as number[]).map((val, i) => {
                      const isHighlighted = activeStep.highlights.includes(i);
                      return (
                        <div key={i} className="flex flex-col items-center gap-1">
                          <div className={`p-2.5 w-11 h-11 flex items-center justify-center text-xs font-mono font-bold rounded-lg border transition ${
                            isHighlighted
                              ? 'bg-amber-500 text-zinc-950 border-amber-300 ring-2 ring-amber-500/20'
                              : 'bg-emerald-600/80 text-zinc-50 border-emerald-500'
                          }`}>
                            {val}
                          </div>
                          <span className="text-[9px] text-zinc-500 font-mono">[{i}]</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Simple indices matching: Parent floor((i-1)/2) */}
                  <div className="p-3 bg-zinc-900/40 rounded-lg text-xs w-full text-center text-zinc-400 italic">
                    💡 Phần tử tại chỉ số i có cha tại chỉ số floor((i-1)/2).
                  </div>
                </div>
              )}

              {/* GRAPH VISUALS (BFS / DFS / Connected / Shortest Path) */}
              {['bfs', 'dfs', 'connected', 'bfs_shortest'].includes(selectedAlgo) && (
                <div className="w-full space-y-6">
                  
                  {/* Visual nodes maps */}
                  <div className="flex flex-wrap items-center justify-center gap-3 select-none">
                    {nodeLabels.map((label, idx) => {
                      const queueArr = activeStep.dataState.queue || [];
                      const stackArr = activeStep.dataState.stack || [];
                      const current = activeStep.dataState.current;
                      
                      let isVisited = false;
                      if (activeStep.dataState.visited) {
                        isVisited = activeStep.dataState.visited.includes(idx);
                      }

                      // Check if part of the finalized connected component list
                      let isComponentMember = false;
                      if (selectedAlgo === 'connected' && activeStep.dataState.components) {
                        Object.values(activeStep.dataState.components).forEach((nodesList: any) => {
                          if (nodesList.includes(idx)) isComponentMember = true;
                        });
                      }

                      const isFrontier = selectedAlgo === 'bfs' || selectedAlgo === 'bfs_shortest'
                        ? queueArr.includes(idx)
                        : queueArr.includes(idx) || stackArr.includes(idx);

                      const isCurrent = current === label || activeStep.highlights.includes(idx);

                      return (
                        <div key={idx} className="flex flex-col items-center gap-1 bg-zinc-90 w-[70px] p-1.5 rounded-lg border border-zinc-850">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                            isCurrent
                              ? 'bg-amber-500 text-zinc-950 ring-4 ring-amber-500/20 scale-110 font-bold'
                              : isFrontier
                              ? 'bg-indigo-600 text-zinc-100 border border-indigo-400'
                              : isComponentMember || isVisited
                              ? 'bg-emerald-600 text-zinc-100 border border-emerald-500'
                              : 'bg-zinc-800 text-zinc-400 border border-zinc-700'
                          }`}>
                            {label}
                          </div>
                          <span className="text-[9px] uppercase font-mono font-semibold">
                            {isCurrent && <span className="text-amber-400">Đang xét</span>}
                            {!isCurrent && isFrontier && <span className="text-indigo-400">{selectedAlgo === 'dfs' ? 'Stack' : 'Queue'}</span>}
                            {!isCurrent && !isFrontier && (isVisited || isComponentMember) && <span className="text-emerald-400">Visited</span>}
                            {!isCurrent && !isFrontier && !isVisited && !isComponentMember && <span className="text-zinc-600">Đợi</span>}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Adjacency List rendering */}
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2 bg-zinc-950 p-3 rounded-xl border border-zinc-805 text-xs">
                    <span className="text-[10px] font-bold text-zinc-500 tracking-wider uppercase col-span-full">Danh sách kề (Adjacency List):</span>
                    {nodeLabels.map((lbl, idx) => {
                      const neighbors = buildUserGraph().adjacencyList[idx] || [];
                      return (
                        <div key={idx} className="font-mono text-[10px] bg-zinc-900/60 p-1 px-2 rounded flex justify-between">
                          <span className="text-emerald-400 font-bold">{lbl} →</span>
                          <span className="text-zinc-300">[{neighbors.map(n => nodeLabels[n]).join(', ')}]</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Queue/Stack content tracer */}
                  {['bfs', 'dfs', 'bfs_shortest'].includes(selectedAlgo) && (
                    <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-805 space-y-2">
                      <span className="text-[10px] font-bold uppercase text-zinc-400 block tracking-wider">
                        Trạng thái {selectedAlgo === 'dfs' ? 'Ngăn xếp (Stack - LIFO)' : 'Hàng đợi (Queue - FIFO)'}:
                      </span>
                      <div className="flex items-center gap-1.5 overflow-x-auto font-mono text-xs text-indigo-400 font-bold">
                        {selectedAlgo === 'dfs' 
                          ? (activeStep.dataState.stack && activeStep.dataState.stack.length > 0 
                              ? activeStep.dataState.stack.map(nodeLabels.indexOf).map((idxVal: number, i: number) => (
                                  <span key={i} className="px-2 py-0.5 bg-indigo-600 text-zinc-50 rounded">
                                    {nodeLabels[idxVal]}
                                  </span>
                                ))
                              : <span className="italic text-zinc-650 font-normal">S rỗng</span>
                            )
                          : (activeStep.dataState.queue && activeStep.dataState.queue.length > 0 
                              ? activeStep.dataState.queue.map(nodeLabels.indexOf).map((idxVal: number, i: number) => (
                                  <span key={i} className="px-2 py-0.5 bg-indigo-600 text-zinc-50 rounded">
                                    {nodeLabels[idxVal]}
                                  </span>
                                ))
                              : <span className="italic text-zinc-650 font-normal">Q rỗng</span>
                            )
                        }
                      </div>
                    </div>
                  )}

                  {/* Traversal sequence outputs */}
                  <div className="flex flex-col gap-2 bg-zinc-950 p-3.5 border border-zinc-805 rounded-xl text-xs">
                    {selectedAlgo === 'connected' && (
                      <div className="space-y-1">
                        <span className="font-bold text-zinc-400 block">Thành phần liên thông được tìm thấy ({activeStep.dataState.componentCount}):</span>
                        {activeStep.dataState.components && Object.entries(activeStep.dataState.components).map(([cIdx, members]: any) => (
                          <div key={cIdx} className="font-mono text-emerald-400 text-[11px]">
                            • Phân khu #{cIdx}: <span className="font-bold text-zinc-200">{members.map(nodeLabels.indexOf).map((idxVal: number) => nodeLabels[idxVal]).join(', ')}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedAlgo === 'bfs_shortest' && (
                      <div className="space-y-1">
                        <span className="font-bold text-zinc-400 block">Thông tin khoảng cách ngắn nhất:</span>
                        <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                          <div>Đích: <span className="text-emerald-400 font-bold">{activeStep.dataState.target}</span></div>
                          <div>Khoảng cách từ gốc: <span className="text-emerald-400 font-bold">{activeStep.variables.distance !== undefined ? activeStep.variables.distance : 'đang loang...'}</span></div>
                        </div>
                        {activeStep.variables.path && (
                          <div className="mt-1 font-mono text-[11px] text-amber-400 border-t border-zinc-850 pt-1.5">
                            Hành trình: <span className="font-bold text-zinc-100">{activeStep.variables.path}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {['bfs', 'dfs'].includes(selectedAlgo) && (
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-zinc-400">Kết quả duyệt loang:</span>
                        <span className="font-mono font-bold text-indigo-400">
                          {activeStep.dataState.order && activeStep.dataState.order.length > 0
                            ? activeStep.dataState.order.map((o: number) => nodeLabels[o]).join(' → ')
                            : 'đang duyệt...'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* DIJKSTRA REPRESENTATION */}
              {selectedAlgo === 'dijkstra' && (
                <div className="w-full space-y-4 font-sans font-medium text-zinc-300">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-zinc-350 border-collapse">
                      <thead>
                        <tr className="border-b border-zinc-805 text-[10px] text-zinc-500 uppercase font-bold">
                          <th className="py-1.5 px-2">Đỉnh</th>
                          <th className="py-1.5 px-2 font-mono">dist[] (Đường đi ngắn nhất)</th>
                          <th className="py-1.5 px-2 font-mono">pre[] (Đỉnh tiền nhiệm)</th>
                          <th className="py-1.5 px-2">Trạng thái</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeStep.dataState.nodes.map((n: string) => {
                          const isCurrent = activeStep.dataState.activeNode === n;
                          const isKnown = activeStep.dataState.known[n];
                          const d = activeStep.dataState.dist[n];
                          const p = activeStep.dataState.pre[n];
                          return (
                            <tr key={n} className={`border-b border-zinc-900 ${isCurrent ? 'bg-amber-500/10 text-amber-200' : ''}`}>
                              <td className="py-1.5 px-2 font-bold">{n}</td>
                              <td className="py-1.5 px-2 font-mono">{d === Infinity ? '∞' : d}</td>
                              <td className="py-1.5 px-2 font-mono">{p || 'NULL'}</td>
                              <td className="py-1.5 px-2 text-[10px]">
                                {isKnown ? (
                                  <span className="text-emerald-400 font-bold bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10 inline-block">
                                    ✓ Known (Đã tối ưu)
                                  </span>
                                ) : isCurrent ? (
                                  <span className="text-amber-400 font-bold bg-amber-500/5 px-2 py-0.5 rounded border border-amber-500/15 inline-block animate-pulse">
                                    ➜ Relaxing (Đang xét)
                                  </span>
                                ) : (
                                  <span className="text-zinc-650 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-900 inline-block">
                                    Unknown (Trong Heap)
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Priority Queue (PQ) Live Monitor */}
                  <div className="space-y-3 font-sans">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                        Min-Heap: Hàng đợi ưu tiên Q
                      </span>
                      <span className="text-[10px] text-zinc-500 font-mono">
                        u = Extract-Min()
                      </span>
                    </div>

                    {/* PQ Trace Alerts */}
                    {activeStep.dataState.change && (
                      <div className="text-xs bg-zinc-950 p-3 rounded-xl border border-zinc-800/60 leading-relaxed text-zinc-350 space-y-1">
                        <div className="flex items-center gap-1.5 font-bold text-zinc-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
                          <span>Biến động hàng đợi hiện tại:</span>
                        </div>
                        {activeStep.dataState.change.type === 'init' && (
                          <p className="text-zinc-400">Khởi tạo hàng đợi chứa tất cả đỉnh. Trọng số hành trình ban đầu bằng vô cực (<span className="font-mono text-zinc-550">∞</span>).</p>
                        )}
                        {activeStep.dataState.change.type === 'source-key' && (
                          <p className="text-zinc-300">
                            Khởi lập đỉnh nguồn <span className="font-mono font-bold text-amber-400">{activeStep.dataState.change.vertex}</span>: Đặt <span className="font-mono text-amber-400 font-bold">dist = 0</span> kéo đỉnh nguồn này lên đứng đầu hàng đợi để được chọn trước.
                          </p>
                        )}
                        {activeStep.dataState.change.type === 'pop' && (
                          <p className="text-zinc-300">
                            Rút đỉnh tối thiểu <span className="font-bold text-rose-455 font-mono">Extract-Min ({activeStep.dataState.change.vertex})</span>: Chốt đường đi ngắn nhất đến đỉnh này là <span className="font-semibold text-emerald-400">{activeStep.dataState.change.newDist}</span>.
                          </p>
                        )}
                        {activeStep.dataState.change.type === 'relax-success' && (
                          <p className="text-zinc-300">
                            🔑 <span className="text-emerald-450 font-bold">Cập nhật nới lỏng (Relax)</span> đỉnh kề <span className="font-semibold text-emerald-300 font-mono">{activeStep.dataState.change.vertex}</span>: Có lối đi ngắn hơn đi qua trung gian đỉnh <span className="font-mono font-bold text-indigo-300">{activeStep.dataState.change.newPre}</span> với tổng khoảng cách mới <span className="font-mono font-bold text-emerald-400">{activeStep.dataState.change.newDist}</span> (giá cũ là <span className="font-mono line-through text-zinc-500">{activeStep.dataState.change.oldDist === Infinity ? '∞' : activeStep.dataState.change.oldDist}</span>).
                          </p>
                        )}
                        {activeStep.dataState.change.type === 'relax-fail' && (
                          <p className="text-zinc-400 italic">
                            Xem xét cạnh kề {activeStep.dataState.change.vertex} (đi qua {activeStep.dataState.activeNode}): Không tối ưu hơn khoảng cách cũ ({activeStep.dataState.change.oldDist === Infinity ? '∞' : activeStep.dataState.change.oldDist}), giữ nguyên trạng thái Heap.
                          </p>
                        )}
                        {activeStep.dataState.change.type === 'complete' && (
                          <p className="text-emerald-450 font-bold">✓ Đã tìm được đường đi tối ưu đến đích hoặc đã duyệt hết các đỉnh liên thông!</p>
                        )}
                        {activeStep.dataState.change.type === 'disconnected' && (
                          <p className="text-amber-400 font-bold">⚠️ Không tồn tại đường đi liên thông từ nguồn tới đích được chọn.</p>
                        )}
                      </div>
                    )}

                    {/* Horizontal Priority Queue Cards */}
                    <div className="flex items-center gap-2 p-3 bg-zinc-950/40 rounded-xl border border-zinc-850/60 overflow-x-auto min-h-[72px]">
                      {activeStep.dataState.priorityQueue && activeStep.dataState.priorityQueue.length > 0 ? (
                        activeStep.dataState.priorityQueue.map((item: any, idx: number) => {
                          const isHead = idx === 0;
                          const hasDist = item.dist !== Infinity;
                          const hasChangedThisStep = activeStep.dataState.change && activeStep.dataState.change.vertex === item.vertex;
                          
                          let bgStyle = 'bg-zinc-900/40 border-zinc-850/65 text-zinc-500';
                          if (isHead) {
                            bgStyle = 'bg-amber-500/10 border-amber-500/40 text-amber-300 ring-2 ring-amber-500/10 scale-102';
                          } else if (hasChangedThisStep && activeStep.dataState.change?.type === 'relax-success') {
                            bgStyle = 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300 animate-pulse';
                          } else if (hasDist) {
                            bgStyle = 'bg-indigo-505/5 border-indigo-550/30 text-indigo-200';
                          }

                          return (
                            <div key={item.vertex} className="flex items-center gap-2 shrink-0">
                              <div className={`px-3 py-2 rounded-lg border text-xs flex flex-col justify-center min-w-[76px] transition-all duration-300 ${bgStyle}`}>
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-bold text-sm">{item.vertex}</span>
                                  {isHead && (
                                    <span className="text-[8px] bg-amber-500 text-zinc-950 font-extrabold px-1 rounded uppercase tracking-wide">
                                      Min
                                    </span>
                                  )}
                                </div>
                                <div className="text-[9px] font-mono mt-1 font-semibold">
                                  dist: {item.dist === Infinity ? '∞' : item.dist}
                                </div>
                                <div className="text-[8px] opacity-75 mt-0.5">
                                  {item.parent ? `from ${item.parent}` : 'root'}
                                </div>
                              </div>
                              {idx < activeStep.dataState.priorityQueue.length - 1 && (
                                <ChevronRight className="w-3.5 h-3.5 text-zinc-800 shrink-0" />
                              )}
                            </div>
                          );
                        })
                      ) : (
                        <div className="text-xs text-zinc-650 italic w-full text-center py-2">
                          Hàng đợi ưu tiên trống (Tất cả đỉnh được chốt hạ thành công)
                        </div>
                      )}
                    </div>
                  </div>

                  {activeStep.dataState.path && activeStep.dataState.path.length > 0 && (
                    <div className="bg-emerald-950/20 border border-emerald-950/30 p-3.5 rounded-xl space-y-1">
                      <span className="text-[10px] uppercase font-bold text-zinc-550 tracking-wider block">Hành trình tối ưu:</span>
                      <div className="font-mono text-xs text-zinc-100 font-bold">{activeStep.dataState.path.join(' → ')}</div>
                      <div className="border-t border-zinc-900 pt-1.5 text-xs text-emerald-400 font-bold flex justify-between items-center bg-zinc-900/10 p-2 rounded">
                        <span>Chi phí tối thiểu:</span>
                        <span className="font-mono">{activeStep.dataState.dist[activeStep.dataState.nodes[activeStep.dataState.nodes.length - 1]] || activeStep.variables['Tổng chi phí'] || 0}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* BELLMAN FORD REPRESENTATION */}
              {selectedAlgo === 'bellman_ford' && (
                <div className="w-full space-y-4 font-sans">
                  {activeStep.dataState.hasNegativeCycle && (
                    <div className="p-3 bg-red-950/40 border border-red-805 text-red-400 text-xs rounded-lg font-bold flex flex-col gap-1">
                      <span>🛑 PHÁT HIỆN CHU TRÌNH TRỌNG SỐ ÂM!</span>
                      <span className="font-mono text-[10px] font-normal text-zinc-300">Đồ thị không có lời giải đường đi shortest do chu trình vô hạn.</span>
                    </div>
                  )}

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-zinc-300 font-mono border-collapse">
                      <thead>
                        <tr className="border-b border-zinc-805 text-[10px] text-zinc-500 uppercase">
                          <th className="py-1 px-2">Đỉnh</th>
                          <th className="py-1 px-2">dist[] từ nguồn</th>
                          <th className="py-1 px-2">parent[]</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeStep.dataState.nodes.map((n: string) => {
                          const isEdgeMember = activeStep.dataState.activeEdge && activeStep.dataState.activeEdge.includes(n);
                          const d = activeStep.dataState.dist[n];
                          const p = activeStep.dataState.parent[n];
                          return (
                            <tr key={n} className={`border-b border-zinc-900 ${isEdgeMember ? 'bg-indigo-505/10 text-indigo-200' : ''}`}>
                              <td className="py-1 px-2 font-bold">{n}</td>
                              <td className="py-1 px-2">{d === Infinity ? '∞ (INF)' : d}</td>
                              <td className="py-1 px-2">{p || 'NULL'}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {activeStep.dataState.activeEdge && (
                    <div className="p-2 bg-zinc-950 rounded border border-zinc-850 text-center font-mono text-xs text-zinc-400">
                      ⚡ Cạnh relax hiện tại: <span className="font-bold text-indigo-400">{activeStep.dataState.activeEdge[0]} → {activeStep.dataState.activeEdge[1]} (w={activeStep.dataState.activeEdge[2]})</span>
                    </div>
                  )}
                </div>
              )}

              {/* FLOYD WARSHALL REPRESENTATION */}
              {selectedAlgo === 'floyd_warshall' && (
                <div className="w-full space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* Distance Matrix D */}
                    <div className="space-y-1.5 font-sans">
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Ma Trận Khoảng Cách (D Matrix):</span>
                      <div className="overflow-x-auto bg-zinc-955 p-2 rounded-lg border border-zinc-850">
                        <table className="min-w-full text-center text-[10px] font-mono border-collapse">
                          <thead>
                            <tr className="border-b border-zinc-900">
                              <th className="p-1 text-zinc-650 bg-zinc-900/40 font-bold shrink-0 w-8">/</th>
                              {activeStep.dataState.nodes.map((n: string) => (
                                <th key={n} className={`p-1 font-bold ${activeStep.dataState.kNode === n ? 'text-amber-400 bg-amber-500/5' : 'text-zinc-505'}`}>{n}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {activeStep.dataState.nodes.map((rowLabel: string) => {
                              const isRowK = activeStep.dataState.kNode === rowLabel;
                              const isRowI = activeStep.dataState.iNode === rowLabel;

                              return (
                                <tr key={rowLabel} className="border-b border-zinc-900/60">
                                  <td className={`p-1 font-bold bg-zinc-900/20 text-xs w-8 ${isRowK ? 'text-amber-400' : isRowI ? 'text-indigo-400' : 'text-zinc-500'}`}>{rowLabel}</td>
                                  {activeStep.dataState.nodes.map((colLabel: string) => {
                                    const val = activeStep.dataState.D[rowLabel][colLabel];
                                    const isHighlightedCell = activeStep.dataState.iNode === rowLabel && activeStep.dataState.jNode === colLabel;
                                    const isKRelationCell = (rowLabel === activeStep.dataState.iNode && colLabel === activeStep.dataState.kNode) || (rowLabel === activeStep.dataState.kNode && colLabel === activeStep.dataState.jNode);

                                    return (
                                      <td
                                        key={colLabel}
                                        className={`p-1 text-xs border-r border-zinc-905/40 transition duration-200 ${
                                          isHighlightedCell
                                            ? 'bg-amber-500 text-zinc-950 font-bold scale-102 ring-1 ring-amber-400'
                                            : isKRelationCell
                                            ? 'bg-indigo-600/30 text-indigo-300 font-semibold'
                                            : 'text-zinc-350'
                                        }`}
                                      >
                                        {val === Infinity ? '∞' : val}
                                      </td>
                                    );
                                  })}
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Successor Matrix Next */}
                    <div className="space-y-1.5 font-sans">
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block font-sans font-medium">Ma trận truyền đạt (Next Matrix):</span>
                      <div className="overflow-x-auto bg-zinc-955 p-2 rounded-lg border border-zinc-850">
                        <table className="min-w-full text-center text-[10px] font-mono border-collapse">
                          <thead>
                            <tr className="border-b border-zinc-900">
                              <th className="p-1 text-zinc-650 bg-zinc-900/40 font-bold shrink-0 w-8">/</th>
                              {activeStep.dataState.nodes.map((n: string) => (
                                <th key={n} className="p-1 font-bold text-zinc-500">{n}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {activeStep.dataState.nodes.map((rowLabel: string) => {
                              return (
                                <tr key={rowLabel} className="border-b border-zinc-900/60 font-mono">
                                  <td className="p-1 font-bold bg-zinc-900/20 text-xs w-8 text-zinc-500">{rowLabel}</td>
                                  {activeStep.dataState.nodes.map((colLabel: string) => {
                                    const val = activeStep.dataState.Next[rowLabel][colLabel];
                                    const isTraceCell = activeStep.dataState.iNode === rowLabel && activeStep.dataState.jNode === colLabel;
                                    return (
                                      <td
                                        key={colLabel}
                                        className={`p-1 text-xs border-r border-zinc-900/40 ${
                                          isTraceCell ? 'bg-indigo-500/20 text-indigo-300 font-bold' : 'text-zinc-400'
                                        }`}
                                      >
                                        {val || '-'}
                                      </td>
                                    );
                                  })}
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>

                  </div>

                  {/* Interactive Route tracing from u to v */}
                  <div className="bg-zinc-950 p-3.5 border border-zinc-800 rounded-xl space-y-3 font-sans">
                    <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">🔬 Trạng thái đường truyền tùy biến (Any-Pairs):</span>
                    <div className="flex flex-wrap items-center gap-4 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-500">Đỉnh đi (u):</span>
                        <select
                          value={floydStart}
                          onChange={(e) => setFloydStart(e.target.value)}
                          className="bg-zinc-900 border border-zinc-805 text-zinc-200 p-1 px-1.5 rounded outline-none font-bold cursor-pointer"
                        >
                          {activeStep.dataState.nodes.map((n: string) => (
                            <option key={n} value={n}>{n}</option>
                          ))}
                        </select>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-505">Đỉnh đến (v):</span>
                        <select
                          value={floydEnd}
                          onChange={(e) => setFloydEnd(e.target.value)}
                          className="bg-zinc-900 border border-zinc-805 text-zinc-200 p-1 px-1.5 rounded outline-none font-bold cursor-pointer"
                        >
                          {activeStep.dataState.nodes.map((n: string) => (
                            <option key={n} value={n}>{n}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="border-t border-zinc-900 pt-2 text-xs">
                      {(() => {
                        const matchedPath = reconstructFloydPath(
                          activeStep.dataState.nodes,
                          activeStep.dataState.Next,
                          floydStart,
                          floydEnd,
                          activeStep.dataState.D
                        );
                        const totalDistance = activeStep.dataState.D[floydStart]?.[floydEnd];

                        if (totalDistance === Infinity || matchedPath.length === 0) {
                          return <div className="text-xs text-red-400 font-semibold">❌ Không có đường liên lạc từ {floydStart} đến {floydEnd}</div>;
                        }
                        return (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-sans">
                            <div className="font-mono text-zinc-350">
                              • Đường đi tìm thấy: <span className="text-amber-400 font-bold">{matchedPath.join(' → ')}</span>
                            </div>
                            <div className="font-mono text-zinc-350 text-left md:text-right">
                              • Chi phí: <span className="text-emerald-400 font-bold">{totalDistance}</span>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              )}

              {/* TOPO KAHN REPRESENTATION */}
              {selectedAlgo === 'topo_kahn' && (
                <div className="w-full space-y-4">
                  <div className="overflow-x-auto font-sans">
                    <span className="text-[10px] uppercase font-bold text-zinc-450 block mb-1.5">Bán bậc vào (In-degrees):</span>
                    <div className="flex flex-wrap gap-2">
                      {activeStep.dataState.nodes.map((n: string) => {
                        const isCurrentActive = activeStep.dataState.activeNode === n;
                        const isNeighborActive = activeStep.dataState.activeNeighbor === n;
                        const deg = activeStep.dataState.inDegree[n];

                        return (
                          <div
                            key={n}
                            className={`p-2 rounded-lg border flex flex-col items-center gap-0.5 min-w-[50px] font-mono ${
                              isCurrentActive
                                ? 'bg-amber-500/10 border-amber-400 text-amber-200'
                                : isNeighborActive
                                ? 'bg-indigo-500/10 border-indigo-400 text-indigo-400'
                                : 'bg-zinc-950 border-zinc-850 text-zinc-350'
                            }`}
                          >
                            <span className="font-bold text-xs">{n}</span>
                            <span className={`text-[10px] font-extrabold ${deg === 0 ? 'text-emerald-400' : 'text-zinc-600'}`}>in={deg}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-3 bg-zinc-955 border border-zinc-805 rounded-lg space-y-1 font-sans">
                    <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Hàng đợi Q (bậc vào = 0):</span>
                    <div className="flex items-center gap-1.5 font-mono text-xs text-indigo-400 font-bold min-h-[22px]">
                      {activeStep.dataState.queue.length > 0 ? (
                        activeStep.dataState.queue.map((item: string) => (
                          <span key={item} className="px-2 py-0.5 bg-indigo-600 text-zinc-50 rounded">{item}</span>
                        ))
                      ) : (
                        <span className="text-zinc-650 italic font-normal">Q rỗng</span>
                      )}
                    </div>
                  </div>

                  <div className="bg-zinc-950 p-3.5 border border-zinc-805 rounded-xl text-xs flex flex-col gap-1 font-sans">
                    <span className="font-semibold text-zinc-400 uppercase text-[10px]">Thứ tự tô-pô kết quả:</span>
                    <span className="font-mono font-bold text-emerald-400 text-sm">
                      {activeStep.dataState.order.length > 0 ? activeStep.dataState.order.join(' → ') : 'Đang duyệt tìm...'}
                    </span>
                  </div>
                </div>
              )}

              {/* TOPO DFS REPRESENTATION */}
              {selectedAlgo === 'topo_dfs' && (
                <div className="w-full space-y-4">
                  <div className="overflow-x-auto space-y-1.5 font-sans">
                    <span className="text-[10px] uppercase font-bold text-zinc-400 block">Trạng thái đỉnh (Three-Color Status):</span>
                    <div className="flex flex-wrap gap-2">
                      {activeStep.dataState.nodes.map((n: string) => {
                        const code = activeStep.dataState.visited[n];
                        const isCurrent = activeStep.dataState.activeNode === n;
                        
                        let statusText = 'UNVISITED';
                        let styleClass = 'bg-zinc-955 border-zinc-850 text-zinc-500';

                        if (code === 1) {
                          statusText = 'VISITING (Xám)';
                          styleClass = 'bg-amber-500/10 border-amber-400 text-amber-300 ring-2 ring-amber-500/15 font-bold';
                        } else if (code === 2) {
                          statusText = 'VISITED (Đen)';
                          styleClass = 'bg-emerald-600/10 border-emerald-500 text-emerald-400 font-bold';
                        }

                        return (
                          <div key={n} className={`p-1.5 px-2.5 rounded-lg border text-[10px] font-mono flex items-center gap-1.5 ${styleClass}`}>
                            <span className="font-bold text-xs">{n}</span>
                            <span className="opacity-85">[{statusText}]</span>
                            {isCurrent && <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-sans">
                    <div className="bg-zinc-950 p-3 border border-zinc-850 rounded-lg space-y-1">
                      <span className="text-[10px] uppercase font-bold text-zinc-500 block">DFS Recursion Stack:</span>
                      <div className="flex items-center gap-1 font-mono text-xs text-amber-400 font-bold min-h-[22px]">
                        {activeStep.dataState.recursionStack.length > 0 ? (
                          activeStep.dataState.recursionStack.join(' → ')
                        ) : (
                          <span className="text-zinc-650 italic font-normal">Rỗng</span>
                        )}
                      </div>
                    </div>

                    <div className="bg-zinc-950 p-3 border border-zinc-850 rounded-lg space-y-1">
                      <span className="text-[10px] uppercase font-bold text-zinc-500 block">Đầu ra Tô-pô (Ngăn xếp ngược):</span>
                      <div className="flex items-center gap-1 font-mono text-xs text-emerald-400 font-bold min-h-[22px]">
                        {activeStep.dataState.topologicalStack.length > 0 ? (
                          activeStep.dataState.topologicalStack.join(', ')
                        ) : (
                          <span className="text-zinc-650 italic font-normal">Rỗng</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* KRUSKAL MST REPRESENTATION */}
              {selectedAlgo === 'kruskal' && (
                <div className="w-full space-y-5">
                  
                  {/* DSU Components Map representation */}
                  <div className="space-y-1.5 font-sans">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Các tập hợp rời rạc (Connected DSU sets):</span>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {Object.entries(activeStep.dataState.components).map(([root, members]: any) => (
                        <div key={root} className="bg-zinc-950 p-2 rounded-lg border border-zinc-900 font-mono text-xs text-zinc-300">
                          <span className="text-[10px] text-zinc-500 block">Root {root} →</span>
                          <span className="font-bold text-emerald-400">{members.join(', ')}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Sorted edges timeline with marker */}
                  <div className="space-y-1.5 font-sans">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Thứ tự cạnh sắp xếp tăng dần:</span>
                    <div className="flex items-center gap-1.5 bg-zinc-950 p-2.5 rounded-xl border border-zinc-900 overflow-x-auto font-mono">
                      {activeStep.dataState.sortedEdges.map((e: any, idx: number) => {
                        const isCurrent = activeStep.dataState.activeEdge && activeStep.dataState.activeEdge.u === e.u && activeStep.dataState.activeEdge.v === e.v && activeStep.dataState.activeEdge.w === e.w;
                        const isCollected = activeStep.dataState.mstEdges.some((item: any) => item.u === e.u && item.v === e.v && item.w === e.w);
                        
                        let styleClass = 'bg-zinc-900/40 text-zinc-500 border-zinc-850';
                        if (isCurrent) {
                          styleClass = activeStep.dataState.status === 'ACCEPTED' 
                            ? 'bg-emerald-600 text-zinc-50 border-emerald-400 font-extrabold scale-105 shadow ring-4 ring-emerald-500/10'
                            : 'bg-red-900/80 text-zinc-100 border-red-500 font-extrabold scale-105';
                        } else if (isCollected) {
                          styleClass = 'bg-emerald-950/40 text-emerald-400 border-emerald-900/60 font-semibold';
                        }

                        return (
                          <div key={idx} className={`p-1.5 px-2 border text-[10px] shrink-0 rounded-md ${styleClass}`}>
                            {e.u}-{e.v}:{e.w}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Collected MST cost summary card */}
                  <div className="p-3.5 bg-zinc-950 rounded-xl border border-zinc-855 flex flex-col gap-1.5 text-xs text-zinc-300 font-sans">
                    <div className="flex justify-between items-center text-[10px] text-zinc-500 uppercase font-bold tracking-wider">
                      <span>Cạnh đã nhặt vào Cây khung:</span>
                      <span className="text-emerald-400">{activeStep.dataState.mstEdges.length} cạnh</span>
                    </div>
                    <div className="font-mono text-[11px] font-bold text-zinc-150">
                      MST edges = {activeStep.dataState.mstEdges.length > 0 ? activeStep.dataState.mstEdges.map((e: any) => `${e.u}-${e.v}(${e.w})`).join(' + ') : 'chờ kết nạp...'}
                    </div>
                    <div className="border-t border-zinc-900 pt-1.5 font-bold text-emerald-400 flex justify-between items-center">
                      <span>Tổng chi phí Kruskal MST:</span>
                      <span className="text-sm font-mono">{activeStep.dataState.totalCost}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* PRIM MST REPRESENTATION */}
              {selectedAlgo === 'prim' && (
                <div className="w-full space-y-4 font-sans font-medium text-zinc-300">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-zinc-300 font-mono border-collapse">
                      <thead>
                        <tr className="border-b border-zinc-805 text-[10px] text-zinc-500 uppercase font-bold">
                          <th className="py-1.5 px-2">Đỉnh</th>
                          <th className="py-1.5 px-2">key[] (phí nạp cực tiểu kề MST)</th>
                          <th className="py-1.5 px-2">parent[] (liên kết qua cha)</th>
                          <th className="py-1.5 px-2">Trạng thái</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeStep.dataState.nodes.map((n: string) => {
                          const isCurrent = activeStep.dataState.activeNode === n;
                          const isKnown = activeStep.dataState.known[n];
                          const k = activeStep.dataState.key[n];
                          const p = activeStep.dataState.parent[n];
                          return (
                            <tr key={n} className={`border-b border-zinc-900 ${isCurrent ? 'bg-amber-500/10 text-amber-200' : ''}`}>
                              <td className="py-1.5 px-2 font-bold">{n}</td>
                              <td className="py-1.5 px-2">{k === Infinity ? '∞' : k}</td>
                              <td className="py-1.5 px-2">{p || 'NULL'}</td>
                              <td className="py-1.5 px-2 text-[10px]">
                                {isKnown ? (
                                  <span className="text-emerald-400 font-bold bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10 inline-block">
                                    ✓ Known (Trong MST)
                                  </span>
                                ) : (
                                  <span className="text-zinc-600 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-900 inline-block">
                                    Unknown (Trong Heap)
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Priority Queue (PQ) Live Monitor */}
                  <div className="space-y-3 font-sans">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block flex items-center gap-1.5">
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                        Hàng đợi ưu tiên (Min Priority Queue - Heap):
                      </span>
                      {activeStep.dataState.priorityQueue && activeStep.dataState.priorityQueue.length > 0 && (
                        <span className="text-[10px] text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                          Min-Key Đỉnh: {activeStep.dataState.priorityQueue[0].vertex} (key={activeStep.dataState.priorityQueue[0].key === Infinity ? '∞' : activeStep.dataState.priorityQueue[0].key})
                        </span>
                      )}
                    </div>

                    {/* PQ Trace Alerts */}
                    {activeStep.dataState.change && (
                      <div className="text-xs bg-zinc-950 p-3 rounded-xl border border-zinc-800/60 leading-relaxed text-zinc-350 space-y-1">
                        <div className="flex items-center gap-1.5 font-bold text-zinc-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
                          <span>Biến động hàng đợi hiện tại:</span>
                        </div>
                        {activeStep.dataState.change.type === 'init' && (
                          <p className="text-zinc-400">Khởi tạo hàng đợi chứa tất cả đỉnh. Trọng số nạp ban đầu bằng vô cực (<span className="font-mono text-zinc-550">∞</span>).</p>
                        )}
                        {activeStep.dataState.change.type === 'root-key' && (
                          <p className="text-zinc-300">
                            Khởi lập đỉnh gốc <span className="font-mono font-bold text-amber-400">{activeStep.dataState.change.vertex}</span>: Đặt <span className="font-mono text-amber-400 font-bold">key = 0</span> kéo đỉnh nguồn này lên đứng đầu hàng đợi để được chọn trước.
                          </p>
                        )}
                        {activeStep.dataState.change.type === 'pop' && (
                          <p className="text-zinc-300">
                            Rút đỉnh tối thiểu <span className="font-bold text-rose-400 font-mono">Extract-Min ({activeStep.dataState.change.vertex})</span>: Chốt nạp vào MST với chi phí tối ưu là <span className="font-semibold text-emerald-400">{activeStep.dataState.change.newKey}</span>.
                          </p>
                        )}
                        {activeStep.dataState.change.type === 'relax-success' && (
                          <p className="text-zinc-300">
                            🔑 <span className="text-emerald-450 font-bold">Cập nhật giảm giá (Decrease Key)</span> tựa đỉnh <span className="font-semibold text-emerald-300 font-mono">{activeStep.dataState.change.vertex}</span>: Có dây nối ngắn hơn từ đầu cầu <span className="font-mono font-bold text-indigo-300">{activeStep.dataState.change.newParent}</span> với trọng số <span className="font-mono font-bold text-emerald-400">{activeStep.dataState.change.targetWeight}</span> (giá cũ là <span className="font-mono line-through text-zinc-500">{activeStep.dataState.change.oldKey === Infinity ? '∞' : activeStep.dataState.change.oldKey}</span>).
                          </p>
                        )}
                        {activeStep.dataState.change.type === 'relax-fail' && (
                          <p className="text-zinc-400 italic">
                            Xem xét cạnh kề {activeStep.dataState.change.vertex} (trọng số {activeStep.dataState.change.targetWeight}): Không tối ưu hơn chi phí key cũ ({activeStep.dataState.change.oldKey === Infinity ? '∞' : activeStep.dataState.change.oldKey}), giữ nguyên trạng thái Heap.
                          </p>
                        )}
                        {activeStep.dataState.change.type === 'complete' && (
                          <p className="text-emerald-400 font-bold">✓ Thuật toán đã kết thúc xuất sắc! Cây khung cực tiểu đã được xây dựng trọn vẹn.</p>
                        )}
                        {activeStep.dataState.change.type === 'disconnected' && (
                          <p className="text-amber-400 font-bold">⚠️ Một số đỉnh còn lại không thể liên thông tới đỉnh gốc mầm.</p>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {/* COT TRAI: MANG HEAP */}
                      <div className="space-y-3 bg-zinc-950 p-4 rounded-xl border border-zinc-900 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Mảng Heap (Min-Heap Array)</span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-900 text-zinc-400 font-mono">Contiguous Memory</span>
                          </div>
                          
                          <div className="flex items-stretch gap-2 overflow-x-auto py-2">
                            {activeStep.dataState.priorityQueue && activeStep.dataState.priorityQueue.length > 0 ? (
                              activeStep.dataState.priorityQueue.map((item: any, idx: number) => {
                                const isHead = idx === 0;
                                const hasKey = item.key !== Infinity;
                                const hasChangedThisStep = activeStep.dataState.change && activeStep.dataState.change.vertex === item.vertex;
                                
                                let isSiftUp = false;
                                let isSiftDown = false;
                                if (hasChangedThisStep) {
                                  if (activeStep.dataState.change?.type === 'relax-success' || activeStep.dataState.change?.type === 'root-key') {
                                    isSiftUp = true;
                                  }
                                }
                                if (isHead && activeStep.dataState.change?.type === 'pop') {
                                  isSiftDown = true;
                                }

                                let borderStyle = 'border-zinc-800 bg-zinc-900/40 text-zinc-400';
                                if (isSiftUp) {
                                  borderStyle = 'border-emerald-500 bg-emerald-500/10 text-emerald-300 ring-2 ring-emerald-500/20';
                                } else if (isSiftDown) {
                                  borderStyle = 'border-rose-500 bg-rose-500/10 text-rose-300 ring-2 ring-rose-500/20';
                                } else if (isHead) {
                                  borderStyle = 'border-amber-500 bg-amber-500/5 text-amber-200';
                                } else if (hasKey) {
                                  borderStyle = 'border-indigo-500/30 bg-indigo-950/20 text-indigo-300';
                                }

                                return (
                                  <motion.div 
                                    key={item.vertex} 
                                    layoutId={`heap-arr-${item.vertex}`}
                                    className={`rounded-lg border p-2 flex flex-col items-center justify-between min-w-[85px] relative overflow-hidden ${borderStyle}`}
                                    initial={{ scale: 0.95, opacity: 0.8 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                  >
                                    {/* Array Index Label */}
                                    <div className="absolute top-0.5 left-1 text-[8px] font-mono text-zinc-500 font-bold uppercase">
                                      [{idx}]
                                    </div>

                                    {/* Animation Badge overlays */}
                                    {isSiftUp && (
                                      <div className="absolute top-0 right-0 p-0.5 bg-emerald-500 text-zinc-950 rounded-bl flex items-center justify-center animate-bounce">
                                        <ArrowUp className="w-2.5 h-2.5" />
                                      </div>
                                    )}
                                    {isSiftDown && (
                                      <div className="absolute top-0 right-0 p-0.5 bg-rose-500 text-zinc-950 rounded-bl flex items-center justify-center animate-bounce">
                                        <ArrowDown className="w-2.5 h-2.5" />
                                      </div>
                                    )}

                                    <div className="mt-2 text-sm font-bold font-mono">
                                      {item.vertex}
                                    </div>

                                    <div className="text-[10px] font-mono mt-1">
                                      key: {item.key === Infinity ? '∞' : item.key}
                                    </div>

                                    <div className="text-[8px] text-zinc-500 mt-1 block">
                                      {item.parent ? `cha: ${item.parent}` : 'root'}
                                    </div>

                                    {isSiftUp && (
                                      <span className="text-[7px] text-emerald-400 font-bold uppercase tracking-tighter mt-1 animate-pulse">
                                        Sift-Up ▲
                                      </span>
                                    )}
                                    {isSiftDown && (
                                      <span className="text-[7px] text-rose-455 font-bold uppercase tracking-tighter mt-1 animate-pulse">
                                        Sift-Down ▼
                                      </span>
                                    )}
                                  </motion.div>
                                );
                              })
                            ) : (
                              <div className="text-xs text-zinc-650 italic w-full text-center py-4">
                                Hàng đợi trống (Tất cả đã nạp MST)
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Interactive parent-child index guidelines */}
                        <div className="mt-2 border-t border-zinc-900/60 pt-2 text-[10px] text-zinc-550 font-mono space-y-1">
                          <p>💡 <span className="text-zinc-400 font-bold">Quan hệ chỉ số Heap (Zero-indexed):</span></p>
                          <ul className="list-disc list-inside space-y-0.5 pl-1 text-zinc-500">
                            <li>Nút cha tại chỉ số: <span className="text-zinc-400 font-bold">i_cha = ⌊(i-1)/2⌋</span></li>
                            <li>Con trái tại chỉ số: <span className="text-zinc-400 font-bold">i_trái = 2i + 1</span></li>
                            <li>Con phải tại chỉ số: <span className="text-zinc-400 font-bold">i_phải = 2i + 2</span></li>
                          </ul>
                        </div>
                      </div>

                      {/* COT PHAI: CAY HEAP HIERARCHY */}
                      <div className="space-y-3 bg-zinc-950 p-4 rounded-xl border border-zinc-900 flex flex-col justify-between relative min-h-[220px]">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">Cấu trúc Heap (Min-Heap Tree)</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-900 text-zinc-400 font-mono">Visual Tree</span>
                        </div>

                        <div className="relative w-full h-[190px] mx-auto overflow-hidden">
                          {/* BACKDROP SVG FOR CONNECTIONS */}
                          <svg className="absolute inset-0 w-full h-full text-zinc-800" pointerEvents="none">
                            {activeStep.dataState.priorityQueue && activeStep.dataState.priorityQueue.length > 0 && 
                              Array.from({ length: Math.min(7, activeStep.dataState.priorityQueue.length) }).map((_, childIdx) => {
                                if (childIdx === 0) return null;
                                const parentIdx = Math.floor((childIdx - 1) / 2);
                                
                                const x1 = parentIdx === 0 ? "50%" : parentIdx === 1 ? "25%" : parentIdx === 2 ? "75%" : "0%";
                                const y1 = parentIdx === 0 ? "15%" : "48%";
                                const x2 = childIdx === 1 ? "25%" : childIdx === 2 ? "75%" : childIdx === 3 ? "12.5%" : childIdx === 4 ? "37.5%" : childIdx === 5 ? "62.5%" : "87.5%";
                                const y2 = (childIdx === 1 || childIdx === 2) ? "48%" : "82%";

                                const childVertex = activeStep.dataState.priorityQueue[childIdx]?.vertex;
                                const isTargetChild = activeStep.dataState.change && activeStep.dataState.change.vertex === childVertex;
                                const isSiftUp = isTargetChild && (activeStep.dataState.change?.type === 'relax-success' || activeStep.dataState.change?.type === 'root-key');
                                const isSiftDown = (parentIdx === 0) && (activeStep.dataState.change?.type === 'pop');

                                return (
                                  <line
                                    key={`line-${parentIdx}-${childIdx}`}
                                    x1={x1}
                                    y1={y1}
                                    x2={x2}
                                    y2={y2}
                                    stroke={isSiftUp ? "rgb(16, 185, 129)" : isSiftDown ? "rgb(245, 158, 11)" : "rgb(63, 63, 70)"}
                                    strokeWidth={isSiftUp || isSiftDown ? "3" : "1.5"}
                                    strokeDasharray={isSiftUp || isSiftDown ? "4 2" : "none"}
                                    className={`${isSiftUp || isSiftDown ? 'opacity-100' : 'opacity-40'}`}
                                  />
                                );
                              })
                            }
                          </svg>

                          {/* RENDERING THE HEAP NODES AT PERCENTAGE POSITIONS */}
                          {activeStep.dataState.priorityQueue && activeStep.dataState.priorityQueue.length > 0 ? (
                            activeStep.dataState.priorityQueue.map((item: any, idx: number) => {
                              if (idx >= 7) return null; // Render max 3-levels in visual schema
                              
                              const isHead = idx === 0;
                              const hasKey = item.key !== Infinity;
                              const hasChangedThisStep = activeStep.dataState.change && activeStep.dataState.change.vertex === item.vertex;
                              
                              let isSiftUp = false;
                              let isSiftDown = false;
                              if (hasChangedThisStep) {
                                if (activeStep.dataState.change?.type === 'relax-success' || activeStep.dataState.change?.type === 'root-key') {
                                  isSiftUp = true;
                                }
                              }
                              if (isHead && activeStep.dataState.change?.type === 'pop') {
                                isSiftDown = true;
                              }

                              let borderStyle = 'border-zinc-850 bg-zinc-950 text-zinc-500 shadow-xl';
                              if (isSiftUp) {
                                borderStyle = 'border-emerald-500 bg-emerald-950/80 text-emerald-300 ring-4 ring-emerald-500/20 scale-105';
                              } else if (isSiftDown) {
                                borderStyle = 'border-rose-500 bg-rose-950/80 text-rose-300 ring-4 ring-rose-500/20 scale-105';
                              } else if (isHead) {
                                borderStyle = 'border-amber-500 bg-amber-950/70 text-amber-200 ring-2 ring-amber-500/10';
                              } else if (hasKey) {
                                borderStyle = 'border-indigo-500/40 bg-indigo-950/30 text-indigo-300';
                              }

                              const positions = [
                                { left: "50%", top: "15%" }, // index 0 (root)
                                { left: "25%", top: "48%" }, // index 1
                                { left: "75%", top: "48%" }, // index 2
                                { left: "12.5%", top: "82%" }, // index 3
                                { left: "37.5%", top: "82%" }, // index 4
                                { left: "62.5%", top: "82%" }, // index 5
                                { left: "87.5%", top: "82%" }  // index 6
                              ];

                              const pos = positions[idx];

                              return (
                                <motion.div
                                  key={`tree-node-${item.vertex}`}
                                  className={`absolute rounded-full border w-11 h-11 flex flex-col items-center justify-center text-center select-none z-10 ${borderStyle}`}
                                  style={{ 
                                    left: pos.left, 
                                    top: pos.top, 
                                    transform: "translate(-50%, -50%)" 
                                  }}
                                  initial={{ scale: 0.8, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  transition={{ 
                                    type: "spring", 
                                    stiffness: 400, 
                                    damping: 20
                                  }}
                                >
                                  {/* Small Array Index Identifier */}
                                  <span className="absolute -top-3 text-[7px] font-mono text-zinc-500 font-bold bg-zinc-950 px-1 rounded border border-zinc-900 leading-none">
                                    i={idx}
                                  </span>

                                  <span className="text-xs font-bold font-mono leading-tight">{item.vertex}</span>
                                  <span className="text-[8px] font-mono opacity-80 leading-none">
                                    {item.key === Infinity ? '∞' : item.key}
                                  </span>
                                </motion.div>
                              );
                            })
                          ) : (
                            <div className="text-xs text-zinc-650 italic absolute inset-0 flex items-center justify-center">
                              No Tree structure available
                            </div>
                          )}

                          {activeStep.dataState.priorityQueue && activeStep.dataState.priorityQueue.length > 7 && (
                            <div className="absolute bottom-1 right-2 text-[8px] text-zinc-500 font-mono bg-zinc-900 border border-zinc-800 px-1.5 py-0.5 rounded">
                              + {activeStep.dataState.priorityQueue.length - 7} dạt kề tiếp
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {activeStep.dataState.mstEdges && activeStep.dataState.mstEdges.length > 0 && (
                    <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-805 space-y-1 col-span-full">
                      <span className="text-[10px] uppercase font-bold text-zinc-550 tracking-wider">Mạng tuyển chọn Prim MST:</span>
                      <div className="font-mono text-xs text-zinc-100 font-bold">
                        {activeStep.dataState.mstEdges.map((e: any) => `${e.u}-${e.v}(${e.w})`).join(' + ')}
                      </div>
                      <div className="border-t border-zinc-900 pt-1.5 text-xs text-emerald-450 font-bold flex justify-between items-center bg-zinc-900/10 p-2.5 rounded">
                        <span>Trọng lượng Prim MST:</span>
                        <span className="font-mono">{activeStep.dataState.totalCost}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>

          {/* Variables and Highlighting Trace pane */}
          <div className="lg:col-span-5 space-y-5 flex flex-col justify-between">
            
            {/* Memory / variable tracker table */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4.5 space-y-3 flex-1 text-left">
              <h2 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-zinc-800 pb-2">
                <Cpu className="w-4 h-4 text-emerald-400 animate-pulse" />
                Giám sát biến số (Variables Monitor)
              </h2>

              <div className="space-y-1.5 font-mono text-xs">
                {Object.entries(activeStep.variables).map(([key, val]) => (
                  <div key={key} className="flex items-center justify-between p-2 bg-zinc-950 rounded border border-zinc-855">
                    <span className="font-semibold text-emerald-400">{key}</span>
                    <span className="font-bold text-zinc-200">{val?.toString() || '-'}</span>
                  </div>
                ))}
                {Object.keys(activeStep.variables).length === 0 && (
                  <div className="text-xs text-zinc-500 italic p-2 text-center">Không khả dụng ở bước này</div>
                )}
              </div>
            </div>

            {/* Pseudocode highlighters code panel */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4.5 space-y-3 justify-between text-left">
              <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5 border-b border-zinc-800 pb-2">
                <FileText className="w-4 h-4 text-indigo-400" />
                Mã giả tương ứng (Pseudocode Tracker)
              </h3>

              <div className="font-mono text-[11px] leading-relaxed space-y-1 max-h-[180px] overflow-y-auto max-w-full">
                {codeLines.map((line, idx) => {
                  const isCurrent = idx === activeStep.pseudocodeLine;
                  return (
                    <div
                      key={idx}
                      className={`p-1 px-2.5 rounded transition ${
                        isCurrent
                          ? 'bg-amber-500/20 border-l-4 border-amber-500 font-bold text-amber-200'
                          : 'text-zinc-500'
                      }`}
                    >
                      <span className="text-zinc-600 select-none inline-block w-4">{idx + 1}</span>
                      <span className="whitespace-pre">{line}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Explanation card section */}
            <div className="bg-zinc-900/60 p-4 border border-zinc-800 rounded-xl space-y-1 text-left">
              <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">Giải nghĩa tiếng Việt:</span>
              <p className="text-xs text-zinc-300 leading-relaxed font-sans select-text">
                {activeStep.explanation}
              </p>
              {activeStep.complexityNote && (
                <div className="border-t border-zinc-805 pt-2 mt-2 text-[10px] text-zinc-500 font-mono">
                  💡 {activeStep.complexityNote}
                </div>
              )}
            </div>

          </div>

        </div>
      ) : (
        <div className="bg-zinc-900 border border-zinc-805 rounded-xl p-16 text-center text-zinc-500">
          <HelpCircle className="w-12 h-12 mx-auto mb-3 text-zinc-600 animate-pulse" />
          <p className="text-sm">Đang nạp cấu hình bộ mô phỏng cho thuật toán này...</p>
        </div>
      )}

    </div>
  );
}
