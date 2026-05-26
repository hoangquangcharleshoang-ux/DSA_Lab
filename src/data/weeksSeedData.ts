import { WeekPlan, StudyDay } from '../types';

export const initialWeeks: WeekPlan[] = [
  {
    id: 'week_1',
    title: 'Tuần 1: Giới thiệu chung & Tổng quan DSA',
    topics: ['Introduction to DSA', 'Algorithm vs Program', 'Data Structure', 'Abstract Data Type (ADT)', 'Problem description'],
    theorySummary: 'Mở đầu kiến thức cấu trúc dữ liệu và giải thuật. Định nghĩa Giải thuật (bản chất các bước giải toán) và Cấu trúc dữ liệu (cách lưu trữ, tổ chức dữ liệu tối ưu). Tìm hiểu đặc tả bài toán và Kiểu dữ liệu trừu tượng (ADT) - định nghĩa giao diện (interface) các thao tác mà không phụ thuộc vào chi tiết cài đặt vật lý cụ thể.',
    pseudocodeList: [
      {
        title: 'Định nghĩa ADT List cơ bản (giao diện)',
        code: 'interface ADTList {\n    insert(index, element)\n    remove(index)\n    get(index)\n    size()\n    isEmpty()\n}'
      }
    ],
    exerciseList: [
      {
        id: 'w1_ex1',
        title: 'Đặc tả bài toán tìm kiếm số lớn nhất trong mảng',
        difficulty: 'Dễ',
        statement: 'Cho mảng A có n số nguyên. Hãy đặc tả bài toán chính xác và phác thảo giải thuật bằng ngôn ngữ tự nhiên.',
        sampleInput: 'A = [3, 8, 2, 9, 5]',
        sampleOutput: '9',
        idea: 'Dùng một biến max gán bằng phần tử đầu, sau đó tuần tự so sánh với các phần tử còn lại, cập nhật max nếu gặp phần tử lớn hơn.',
        code: 'int findMax(int A[], int n) {\n    int maxVal = A[0];\n    for(int i = 1; i < n; i++) {\n        if(A[i] > maxVal) maxVal = A[i];\n    }\n    return maxVal;\n}'
      }
    ],
    mustKnowChecklist: [
      { id: 'w1_mk1', task: 'Phân biệt được cấu trúc dữ liệu vật lý và kiểu dữ liệu trừu tượng (ADT)', done: false },
      { id: 'w1_mk2', task: 'Hiểu các thành phần cấu thành nên một thuật toán', done: false }
    ],
    aPlusChecklist: [
      { id: 'w1_ap1', task: 'Viết được đặc tả bài toán chuẩn hóa (Input, Output, Pre-conditions, Post-conditions)', done: false }
    ],
    status: 'not-started',
    confidenceScore: 0,
    estimatedMinutes: 60,
    needReview: false,
    notes: '',
    mistakes: ''
  },
  {
    id: 'week_2',
    title: 'Tuần 2: Cấu trúc lưu trữ tuyến tính cơ bản',
    topics: ['Array (Mảng tĩnh & động)', 'Linked List (Đơn, Đôi, Vòng)', 'Queue (Hàng đợi)', 'Stack (Ngăn xếp)'],
    theorySummary: 'Nghiên cứu sâu các cấu trúc dữ liệu tuyến tính. Array lưu trữ liên tiếp, truy xuất O(1) nhưng kích thước cố định hoặc dịch chuyển tốn kém. Linked List cấp phát động, chèn xóa đầu/cuối O(1) bằng con trỏ nhưng truy cập ngẫu nhiên tốn O(n). Stack tuân thủ LIFO (Last In First Out), Queue tuân thủ FIFO (First In First Out) là hai ADT tuyến tính quan trọng nhất.',
    pseudocodeList: [
      {
        title: 'Chèn nút mới vào Danh sách liên kết đơn',
        code: 'Node temp = new Node(data)\ntemp.next = current.next\ncurrent.next = temp'
      },
      {
        title: 'Thao tác Push trên Stack dùng Mảng',
        code: 'if top >= size: return "Stack Overflow"\narray[top] = value\ntop = top + 1'
      }
    ],
    exerciseList: [
      {
        id: 'w2_ex1',
        title: 'Đảo ngược danh sách liên kết đơn (Reverse Linked List)',
        difficulty: 'Trung bình',
        statement: 'Cho đầu (head) của một danh sách liên kết đơn, hãy viết thuật toán đảo ngược danh sách và trả về head mới.',
        sampleInput: '1 -> 2 -> 3 -> null',
        sampleOutput: '3 -> 2 -> 1 -> null',
        idea: 'Sử dụng 3 con trỏ: prev = NULL, curr = head, nextNode = NULL. Chạy qua danh sách, bẻ hướng con trỏ từng bước một.',
        code: 'Node* reverseList(Node* head) {\n    Node* prev = nullptr;\n    Node* curr = head;\n    while(curr != nullptr) {\n        Node* nextNode = curr->next;\n        curr->next = prev;\n        prev = curr;\n        curr = nextNode;\n    }\n    return prev;\n}'
      }
    ],
    mustKnowChecklist: [
      { id: 'w2_mk1', task: 'Nắm chắc cơ chế bẻ con trỏ khi chèn/xoá nút danh sách liên kết', done: false },
      { id: 'w2_mk2', task: 'Thuộc lòng nguyên lý hoạt động LIFO của Stack và FIFO của Queue', done: false }
    ],
    aPlusChecklist: [
      { id: 'w2_ap1', task: 'Cài đặt thành thạo Stack & Queue bằng cả hai cách: dùng Mảng xoay vòng và dùng Danh sách liên kết', done: false }
    ],
    status: 'not-started',
    confidenceScore: 0,
    estimatedMinutes: 120,
    needReview: false,
    notes: '',
    mistakes: ''
  },
  {
    id: 'week_3',
    title: 'Tuần 3: Phân tích độ phức tạp thuật toán',
    topics: ['Complexity analysis', 'Big-O notation', 'Primitive operations', 'Loop complexity analysis'],
    theorySummary: 'Cách định lượng hiệu năng thuật toán một cách khoa học. Sử dụng Big-O để đánh giá tiệm cận trần trên của tài nguyên (thời gian chạy / bộ nhớ) khi kích thước đầu vào n tiến tới vô cùng. Đếm số phép toán nguyên thủy (phép gán, so sánh, số học). Phân tích các hàm điều kiện, vòng lặp đơn, lồng nhau, và đệ quy.',
    pseudocodeList: [
      {
        title: 'Thuật toán tìm kiếm nhị phân (Binary Search) O(log N)',
        code: 'binary_search(A, n, target):\n    low = 0, high = n - 1\n    while low <= high:\n        mid = (low + high) / 2\n        if A[mid] == target: return mid\n        else if A[mid] < target: low = mid + 1\n        else: high = mid - 1\n    return -1'
      }
    ],
    exerciseList: [
      {
        id: 'w3_ex1',
        title: 'Tính toán Big-O của hai vòng lặp lồng phức tạp',
        difficulty: 'Dễ',
        statement: 'Hãy tìm độ phức tạp thời gian tốt nhất và tệ nhất của thuật toán sau:\nFor i = 1 to n:\n  For j = i to n:\n    if (A[i] == A[j]) count++',
        sampleInput: 'Một mảng A kích cỡ n',
        sampleOutput: 'O(n^2)',
        idea: 'Số lần lặp trong vòng lặp trong là n, n-1, n-2, ..., 1. Đây là cấp số cộng tổng bằng (n*(n+1))/2, tương đương bậc cao nhất là O(n^2).',
        code: '// Time complexity: O(n^2)'
      }
    ],
    mustKnowChecklist: [
      { id: 'w3_mk1', task: 'Hiển thị được các bậc phức tạp thông dụng: O(1), O(log N), O(N), O(N log N), O(N^2), O(2^N)', done: false },
      { id: 'w3_mk2', task: 'Biết cách đếm phép toán cơ bản để tính hàm toán học f(n)', done: false }
    ],
    aPlusChecklist: [
      { id: 'w3_ap1', task: 'Phân tích được độ phức tạp thời gian trung bình bằng mô hình xác suất và giải phương trình truy hồi đệ quy nâng cao', done: false }
    ],
    status: 'not-started',
    confidenceScore: 0,
    estimatedMinutes: 90,
    needReview: false,
    notes: '',
    mistakes: ''
  },
  {
    id: 'week_4',
    title: 'Tuần 4: Tập hợp, Ánh xạ & Bảng băm',
    topics: ['Set ADT', 'Map ADT', 'Hash table', 'Hash functions', 'Collision resolution (Chaining, Linear Probing)'],
    theorySummary: 'Tìm hiểu cách biểu diễn tập hợp (Set) và ánh xạ (Map). Đi sâu vào Bảng băm (Hash Table) - một cấu trúc dữ liệu cho phép tìm kiếm, chèn, xoá với chi phí trung bình lý tưởng O(1). Khám phá các hàm băm thông dụng và các cơ chế xử lý đụng độ chính: Chaining (dùng danh sách liên kết ngoài) và Open Addressing (như Linear Probing - dò số tuyến tính).',
    pseudocodeList: [
      {
        title: 'Dò tuyến tính khi chèn (Linear Probing Insert)',
        code: 'index = hash(key) % capacity\nwhile table[index] is occupied:\n    index = (index + 1) % capacity\ntable[index] = {key, value}'
      }
    ],
    exerciseList: [
      {
        id: 'w4_ex1',
        title: 'Thiết kế Hash Table đơn giản xử lý đụng độ bằng Chaining',
        difficulty: 'Khó',
        statement: 'Cài đặt một lớp MyHashMap gồm phương thức put (lưu khóa-giá trị), get (lấy giá trị của khóa) và remove (xóa khóa). Giải quyết đụng độ bằng Chaining với Linked List.',
        sampleInput: 'put(1, 10); put(2, 20); get(1); put(1, 15); get(1);',
        sampleOutput: '10, 15',
        idea: 'Tạo mảng vector các danh sách liên kết đơn. Chỉ số tính bằng key % TableSize. Duyệt danh sách tại chỉ số đó để tìm kiếm/cập nhật.',
        code: 'class MyHashMap {\nprivate:\n    vector<list<pair<int, int>>> table;\n    int size = 1000;\npublic:\n    MyHashMap() { table.resize(size); }\n    void put(int key, int value) {\n        int idx = key % size;\n        for (auto& p : table[idx]) {\n            if (p.first == key) { p.second = value; return; }\n        }\n        table[idx].push_back({key, value});\n    }\n}'
      }
    ],
    mustKnowChecklist: [
      { id: 'w4_mk1', task: 'Giải thích được ưu nhược điểm của Chaining và Dò tìm tuyến tính (Linear Probing)', done: false },
      { id: 'w4_mk2', task: 'Tính toán được Hệ số tải (Load Factor) alpha = n / m', done: false }
    ],
    aPlusChecklist: [
      { id: 'w4_ap1', task: 'Mô phỏng chính xác thuật toán băm kép (Double Hashing) và thiết kế hàm xóa lười (lazy deletion / tombstone) để không làm đứt chuỗi dò tìm', done: false }
    ],
    status: 'not-started',
    confidenceScore: 0,
    estimatedMinutes: 100,
    needReview: false,
    notes: '',
    mistakes: ''
  },
  {
    id: 'week_5',
    title: 'Tuần 5: Cấu trúc Cây & Phép Duyệt Cây',
    topics: ['General Tree', 'Binary Tree structure', 'Height of a tree', 'Preorder Traversal', 'Postorder Traversal', 'Inorder Traversal'],
    theorySummary: 'Học về cấu trúc phi tuyến dạng Cây hệ thống phân cấp. Đi từ cây tổng quát tới cây nhị phân (mỗi nút có tối đa 2 con). Chiều cao cây quyết định chi phí thao tác của hầu hết giải thuật. Thuần thục ba thứ tự traversal đệ quy sâu rộng: Tiền thứ tự (Preorder: Gốc - Trái - Phải), Trung thứ tự (Inorder: Trái - Gốc - Phải), và Hậu thứ tự (Postorder: Trái - Phải - Gốc).',
    pseudocodeList: [
      {
        title: 'Duyệt Inorder đệ quy (Inorder Traversal)',
        code: 'inorder(node):\n    if node == null: return\n    inorder(node.left)\n    print(node.val)\n    inorder(node.right)'
      },
      {
        title: 'Tính chiều cao của Cây (Tree Height)',
        code: 'height(node):\n    if node == null: return -1\n    return 1 + max(height(node.left), height(node.right))'
      }
    ],
    exerciseList: [
      {
        id: 'w5_ex1',
        title: 'Dựng lại Cây nhị phân từ chuỗi Preorder và Inorder',
        difficulty: 'Khó',
        statement: 'Cho mảng Preorder và Inorder của một cây nhị phân, hãy khôi phục lại cấu trúc cây ban đầu.',
        sampleInput: 'Preorder = [3,9,20,15,7], Inorder = [9,3,15,20,7]',
        sampleOutput: 'Cây nhị phân gốc là 3, con trái là 9, con phải là 20...',
        idea: 'Phần tử đầu của Preorder luôn là gốc. Tìm vị trí gốc này trong Inorder để chia cây thành hai nửa con trái và con phải, đệ quy dựng tiếp.',
        code: 'TreeNode* buildTree(vector<int>& preorder, vector<int>& inorder) {\n    // Đọc mã nguồn chuẩn tại trang bài tập cụ thể\n    return nullptr;\n}'
      }
    ],
    mustKnowChecklist: [
      { id: 'w5_mk1', task: 'Phân biệt chính xác 3 kiểu duyệt cây (Pre-order, In-order, Post-order) và làm bài tập vẽ tay', done: false },
      { id: 'w5_mk2', task: 'Hiểu định nghĩa chiều cao (Height) và bậc của cây', done: false }
    ],
    aPlusChecklist: [
      { id: 'w5_ap1', task: 'Viết thuật toán duyệt cây không dùng đệ quy (Iterative traversal) bằng Stack hoặc thuật toán Morris', done: false }
    ],
    status: 'not-started',
    confidenceScore: 0,
    estimatedMinutes: 120,
    needReview: false,
    notes: '',
    mistakes: ''
  },
  {
    id: 'week_6',
    title: 'Tuần 6: Cây tìm kiếm nhị phân & Hàng đợi ưu tiên',
    topics: ['Binary Search Tree (BST)', 'Insert, Delete, Search on BST', 'Binary Heap (Max-Heap/Min-Heap)'],
    theorySummary: 'Phân tích Cây tìm kiếm nhị phân (BST) - có đặc điểm con trái luôn nhỏ hơn gốc, con phải luôn lớn hơn gốc, truy xuất trong O(log n) nếu cây cân bằng. Thao tác xoá nút có 2 con là phức tạp nhất (phải thế mạng bằng nút trái nhất cây con phải hoặc phải nhất cây con trái). Khảo sát cấu trúc Heap (Min/Max Heap) phân cấp bán tuần tự, nền tảng cho Hàng đợi ưu tiên (Priority Queue).',
    pseudocodeList: [
      {
        title: 'Tìm kiếm nút trên BST (BST Search)',
        code: 'search(root, key):\n    if root == null or root.key == key: return root\n    if key < root.key: return search(root.left, key)\n    return search(root.right, key)'
      },
      {
        title: 'Heapify Down (Vun đống xuống dưới)',
        code: 'heapify_down(i):\n    left = 2*i, right = 2*i + 1, largest = i\n    if left <= size and heap[left] > heap[largest]: largest = left\n    if right <= size and heap[right] > heap[largest]: largest = right\n    if largest != i:\n        swap(heap[i], heap[largest])\n        heapify_down(largest)'
      }
    ],
    exerciseList: [
      {
        id: 'w6_ex1',
        title: 'Xóa nút trên Cây tìm kiếm nhị phân',
        difficulty: 'Khó',
        statement: 'Cho một cây BST và một giá trị x. Hãy viết thuật toán xóa nút có giá trị x ra khỏi cây sao cho cấu trúc BST không bị phá vỡ.',
        sampleInput: 'Cây gốc 5, có các con 3, 6. Lệnh: Delete 3',
        sampleOutput: 'Cây gốc 5, con phải là 6, con trái rỗng.',
        idea: 'Nếu nút là lá: giải phóng trực tiếp. Nếu có 1 con: gán liên kết gốc tới con của nó và giải phóng nút. Nếu có 2 con: tìm nút nhỏ nhất bên cây con phải (Inorder Successor), sao chép giá trị sang nút hiện tại, rồi đệ quy xóa nút kế thừa đó.',
        code: 'Node* deleteNode(Node* root, int key) {\n    if (root == nullptr) return root;\n    if (key < root->key) root->left = deleteNode(root->left, key);\n    else if (key > root->key) root->right = deleteNode(root->right, key);\n    else {\n        if (root->left == nullptr) {\n            Node* temp = root->right; delete root; return temp;\n        } else if (root->right == nullptr) {\n            Node* temp = root->left; delete root; return temp;\n        }\n        Node* temp = minValueNode(root->right);\n        root->key = temp->key;\n        root->right = deleteNode(root->right, temp->key);\n    }\n    return root;\n}'
      }
    ],
    mustKnowChecklist: [
      { id: 'w6_mk1', task: 'Thấu hiểu logic xóa một nút có 2 con trong cây BST chuẩn', done: false },
      { id: 'w6_mk2', task: 'Mô tả được cơ chế vun đống lên (Up-heapify) và xuống (Down-heapify) của đống nhị phân', done: false }
    ],
    aPlusChecklist: [
      { id: 'w6_ap1', task: 'Sáng tạo thuật toán kiểm tra một cây nhị phân cấu trúc bất kỳ có phải là BST hợp lệ không (chú ý chặn biên Min Val/Max Val)', done: false }
    ],
    status: 'not-started',
    confidenceScore: 0,
    estimatedMinutes: 120,
    needReview: false,
    notes: '',
    mistakes: ''
  },
  {
    id: 'week_7',
    title: 'Tuần 7: Định lý Thuật toán, Đệ quy & Quay lui',
    topics: ['Recursion mechanics', 'Greatest Common Divisor (GCD)', 'Binary Generation', 'Permutation generation', 'Backtracking'],
    theorySummary: 'Phương pháp đệ quy - hàm gọi lại chính nó với bài toán quy mô thu nhỏ. Hiểu cách Hệ điều hành dùng ngăn xếp hệ thống (Call Stack) lưu ngữ cảnh. Học thiết kế cấu trúc Quay lui (Backtracking) để duyệt không gian trạng thái, sinh các cấu hình tổ hợp: chuỗi nhị phân, tập con, hoán vị, bài toán N quân hậu.',
    pseudocodeList: [
      {
        title: 'Thuật toán sinh chuỗi nhị phân độ dài N bằng đệ quy',
        code: 'try_binary(i):\n    for val = 0 to 1:\n        x[i] = val\n        if i == N:\n            print(x)\n        else:\n            try_binary(i + 1)'
      }
    ],
    exerciseList: [
      {
        id: 'w7_ex1',
        title: 'Giải thuật sinh hoán vị của dãy N phần tử',
        difficulty: 'Trung bình',
        statement: 'Cho số nguyên N (N <= 8). Hãy sinh ra tất cả các hoán vị của tập hợp {1, 2, ..., N} theo thứ tự từ điển.',
        sampleInput: 'N = 3',
        sampleOutput: '123, 132, 213, 231, 312, 321',
        idea: 'Dùng mảng đánh dấu x[1..N] để lưu cấu hình hiện tại và mảng boolean used[1..N] đánh dấu các phần tử đã cấu trúc vào hoán vị.',
        code: 'void try_perm(int i, int n, vector<int>& x, vector<bool>& used) {\n    for (int j = 1; j <= n; j++) {\n        if (!used[j]) {\n            x[i] = j;\n            used[j] = true;\n            if (i == n) { printArray(x); }\n            else { try_perm(i + 1, n, x, used); }\n            used[j] = false;\n        }\n    }\n}'
      }
    ],
    mustKnowChecklist: [
      { id: 'w7_mk1', task: 'Viết được chương trình tìm UCLN (GCD) bằng Euclid đệ quy chỉ bằng 1 dòng', done: false },
      { id: 'w7_mk2', task: 'Nắm được 3 phần cốt lõi của đệ quy quay lui: chọn nhánh thử, đánh dấu/bỏ đánh dấu, điều kiện dừng', done: false }
    ],
    aPlusChecklist: [
      { id: 'w7_ap1', task: 'Tối ưu hoá quay lui bằng kĩ thuật cắt tỉa nhánh cận (Branch and Bound) cho bài toán người du lịch TSP', done: false }
    ],
    status: 'not-started',
    confidenceScore: 0,
    estimatedMinutes: 90,
    needReview: false,
    notes: '',
    mistakes: ''
  },
  {
    id: 'week_8',
    title: 'Tuần 8: Thuật toán Sắp xếp cơ bản và nâng cao',
    topics: ['Insertion Sort', 'Selection Sort', 'Bubble Sort', 'Merge Sort', 'Quick Sort', 'Sorting complexity limits'],
    theorySummary: 'Tổng hợp từ cơ bản đến nâng cao của các thuật toán sắp xếp mảng. Nhóm cơ bản O(n^2): Insertion (chèn), Selection (lựa chọn), Bubble (nổi bọt) đơn giản nhưng chậm. Nhóm tối ưu O(n log n): Merge Sort (chia để trị, dùng mảng phụ tốn O(n) bộ nhớ), Quick Sort (phân hoạch nhanh tại chỗ, tốn ít bộ nhớ nhưng tệ nhất có thể sập về O(n^2)). Giới hạn dưới toán học của sắp xếp so sánh là Omega(n log n).',
    pseudocodeList: [
      {
        title: 'Merge Sort - Trộn hai nửa đã sắp xếp',
        code: 'merge(A, left, mid, right):\n    // Khởi tạo mảng phụ tốn bộ nhớ O(N)\n    // Chạy đồng thời hai con trỏ so sánh chèn vào mảng phụ\n    // Sao chép ngược lại mảng gốc A'
      }
    ],
    exerciseList: [
      {
        id: 'w8_ex1',
        title: 'Cài đặt thuật toán Quick Sort lấy chốt ngẫu nhiên (Randomized QuickSort)',
        difficulty: 'Trung bình',
        statement: 'Sử dụng Quick Sort sắp mảng tăng dần. Để bảo vệ thuật toán khỏi trường hợp xấu nhất O(N^2), hãy chọn pivot một cách ngẫu nhiên.',
        sampleInput: '5\n5 2 9 1 3',
        sampleOutput: '1 2 3 5 9',
        idea: 'Hàm partition chọn ngẫu nhiên một index r thuộc [low, high], swap A[r] với A[high], rồi chạy phân hoạch Lomuto như bình thường.',
        code: 'int partition(int A[], int low, int high) {\n    int r = low + rand() % (high - low + 1);\n    swap(A[r], A[high]);\n    int pivot = A[high];\n    int i = low - 1;\n    for(int j = low; j < high; j++) {\n        if(A[j] < pivot) { i++; swap(A[i], A[j]); }\n    }\n    swap(A[i+1], A[high]);\n    return i + 1;\n}'
      }
    ],
    mustKnowChecklist: [
      { id: 'w8_mk1', task: 'Phân tích được sơ đồ cuộc phân chia và hợp nhất (Merge) của Merge Sort', done: false },
      { id: 'w8_mk2', task: 'So sánh chi tiết tính ổn định (Stability) và tiêu hao bộ nhớ của Quick Sort vs Merge Sort', done: false }
    ],
    aPlusChecklist: [
      { id: 'w8_ap1', task: 'Vận dụng thành thạo hoán đổi và logic để phát triển thuật toán QuickSelect tìm thống kê thứ tự k (phần tử lớn thứ k) trong thời gian tuyến tính O(N)', done: false }
    ],
    status: 'not-started',
    confidenceScore: 0,
    estimatedMinutes: 120,
    needReview: false,
    notes: '',
    mistakes: ''
  },
  {
    id: 'week_9',
    title: 'Tuần 9: Chia để trị & Quy hoạch động',
    topics: ['Divide and conquer strategy', 'Dynamic programming concepts', 'Subset Sum problem', '0/1 Knapsack problem'],
    theorySummary: 'Hai chiến lược thiết kế giải thuật mạnh nhất. Chia để trị (Divide & Conquer) bẻ đôi bài toán không trùng nhau rồi gộp lại (như Merge Sort). Quy hoạch động (Dynamic Programming) chia bài toán có các bài toán con chồng lặp liên tục, giải quyết bằng cách lưu bảng kết quả (Memoization / Tabulation) để tối ưu hóa thời gian. Nghiên cứu bài toán kinh điển: Balo 0/1 (Knapsack) và Tổng tập con (Subset Sum).',
    pseudocodeList: [
      {
        title: 'Dynamic Programming - 0/1 Knapsack',
        code: 'for i = 1 to n:\n    for w = 1 to W:\n        if weights[i-1] <= w:\n            dp[i][w] = max(val[i-1] + dp[i-1][w-weights[i-1]], dp[i-1][w])\n        else:\n            dp[i][w] = dp[i-1][w]'
      }
    ],
    exerciseList: [
      {
        id: 'w9_ex1',
        title: 'Bài toán chiếc balo 0/1 (0/1 Knapsack)',
        difficulty: 'Khó',
        statement: 'Có N đồ vật, vật thứ i có khối lượng w_i và giá trị v_i. Chiếc balo có sức chứa W. Chọn các vật sao cho khối lượng không vượt quá W và tổng giá trị thu được lớn nhất.',
        sampleInput: 'N = 3, W = 4\n vật: (1, 30), (2, 20), (3, 40) - kiểu: (khối lượng, giá trị)',
        sampleOutput: '70',
        idea: 'Tạo bảng dp[N+1][W+1]. dp[i][w] là giá trị lớn nhất khi dùng i vật đầu và sức nặng w. Dùng công thức truy hồi quyết định lấy hay bỏ vật i.',
        code: '// Đã thuộc thư viện C++ mẫu trong app'
      }
    ],
    mustKnowChecklist: [
      { id: 'w9_mk1', task: 'Phân biệt sự khác nhau giữa Đệ quy có nhớ (Top-down) và Quy hoạch động lấp bảng (Bottom-up)', done: false },
      { id: 'w9_mk2', task: 'Nắm vững trạng thái và công thức truy hồi của bài toán Balo', done: false }
    ],
    aPlusChecklist: [
      { id: 'w9_ap1', task: 'Tối ưu không gian bảng Quy hoạch động bài Balo xuống mảng một chiều O(W) và truy vết chính xác danh sách các vật được chọn', done: false }
    ],
    status: 'not-started',
    confidenceScore: 0,
    estimatedMinutes: 120,
    needReview: false,
    notes: '',
    mistakes: ''
  },
  {
    id: 'week_10',
    title: 'Tuần 10: Nhập môn Đồ thị & Các thuật toán duyệt đồ thị',
    topics: ['Graph representation (Matrix, Adj List)', 'BFS on Graphs', 'DFS on Graphs', 'Connected Components computation', 'Shortest path on unweighted graphs'],
    theorySummary: 'Đồ thị là một cấu trúc mạnh biểu diễn mạng lưới gồm các đỉnh (Vertices) và các cạnh (Edges). Tìm hiểu cách biểu diễn vật lý: Ma trận kề (O(1) duyệt nhanh nhưng tốn bộ nhớ O(V^2)) và Danh sách kề (tiết kiệm chứa O(V+E)). Học 2 thuật toán duyệt: DFS đi sâu nhất dùng đệ quy/Stack hữu ích tìm chu trình, BFS đi rộng nhất dùng hàng đợi Queue giúp tìm đường đi ngắn nhất không trọng số.',
    pseudocodeList: [
      {
        title: 'Duyệt đồ thị bằng DFS đệ quy',
        code: 'DFS(u):\n    visited[u] = true\n    for each neighbor v of u:\n        if not visited[v]:\n            DFS(v)'
      }
    ],
    exerciseList: [
      {
        id: 'w10_ex1',
        title: 'Tìm số thành phần liên thông của đồ thị vô hướng',
        difficulty: 'Trung bình',
        statement: 'Cho đồ thị vô hướng gồm V đỉnh và E cạnh. Hãy đếm số lượng thành phần liên thông của đồ thị.',
        sampleInput: 'V = 5, E = 3\n1 2\n2 3\n4 5',
        sampleOutput: '2',
        idea: 'Khởi tạo count = 0. Duyệt qua tất cả các đỉnh từ 1 đến V. Nếu đỉnh i chưa được viếng thăm, tăng count và gọi DFS/BFS để viếng thăm toàn bộ các đỉnh trong cùng thành phần liên thông.',
        code: 'int countComponents(int v, vector<vector<int>>& adj) {\n    vector<bool> visited(v + 1, false);\n    int count = 0;\n    for(int i = 1; i <= v; i++) {\n        if(!visited[i]) {\n            count++;\n            dfs(i, adj, visited);\n        }\n    }\n    return count;\n}'
      }
    ],
    mustKnowChecklist: [
      { id: 'w10_mk1', task: 'Chữ viết tay biểu diễn đồ thị từ ma trận sang danh sách kề và ngược lại', done: false },
      { id: 'w10_mk2', task: 'Hiểu tại sao BFS tìm được đường đi ngắn nhất cho đồ thị KHÔNG TRỌNG SỐ', done: false }
    ],
    aPlusChecklist: [
      { id: 'w10_ap1', task: 'Cài đặt thuật toán tìm các khớp (Articulation points) và cầu (Bridges) của đồ thị bằng kỹ thuật đếm Tarjan khép kín', done: false }
    ],
    status: 'not-started',
    confidenceScore: 0,
    estimatedMinutes: 100,
    needReview: false,
    notes: '',
    mistakes: ''
  },
  {
    id: 'week_11',
    title: 'Tuần 11: Thuật toán Đường đi ngắn nhất đồ thị trọng số',
    topics: ['Dijkstra single source shortest path', 'Bellman-Ford algorithm with negative weights', 'Floyd-Warshall all-pairs shortest path'],
    theorySummary: 'Đường đi ngắn nhất trên đồ thị có trọng số. Thuật toán Dijkstra (tham lam, dùng Min-Heap chạy cực nhanh O(E log V), cấm cạnh âm). Thuật toán Bellman-Ford (duyệt rải rác lân cận V-1 lần, chấp nhận cạnh âm, phát hiện chu trình âm O(V*E)). Thuật toán Floyd-Warshall (quy hoạch động 3 vòng lặp O(V^3), giải bài toán đường đi giữa mọi cặp đỉnh trên ma trận kề).',
    pseudocodeList: [
      {
        title: 'Floyd-Warshall All-Pairs Shortest Path O(V^3)',
        code: 'for k = 1 to V:\n    for i = 1 to V:\n        for j = 1 to V:\n            dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])'
      }
    ],
    exerciseList: [
      {
        id: 'w11_ex1',
        title: 'Phát hiện Chu trình âm trên Đồ thị (Bellman-Ford)',
        difficulty: 'Khó',
        statement: 'Cho đồ thị có hướng gồm V đỉnh và E cạnh, có thể có trọng số âm. Hãy kiểm tra đồ thị có tồn tại chu trình âm kết nối từ đỉnh 1 không.',
        sampleInput: '3 3\n1 2 2\n2 3 -5\n3 1 1',
        sampleOutput: 'Tồn tại chu trình âm',
        idea: 'Chạy nới lỏng toàn bộ cạnh V-1 lần. Chạy thêm lần thứ V, nếu khoảng cách bất kì đỉnh nào tiếp tục giảm, đồ thị chắc chắn chứa chu trình âm.',
        code: 'bool hasNegativeCycle(int V, int E, vector<Edge>& edges, int src) {\n    vector<int> dist(V + 1, INF);\n    dist[src] = 0;\n    for (int i = 1; i <= V - 1; i++) {\n        for (auto e : edges) {\n            if (dist[e.u] != INF && dist[e.u] + e.w < dist[e.v])\n                dist[e.v] = dist[e.u] + e.w;\n        }\n    }\n    for (auto e : edges) {\n        if (dist[e.u] != INF && dist[e.u] + e.w < dist[e.v]) return true;\n    }\n    return false;\n}'
      }
    ],
    mustKnowChecklist: [
      { id: 'w11_mk1', task: 'Biết cách áp dụng phù hợp 3 thuật toán ngắn nhất tùy cấu trúc và trọng số đồ thị', done: false },
      { id: 'w11_mk2', task: 'Mô tả được hoạt động phát hiện chu trình âm của Bellman-Ford', done: false }
    ],
    aPlusChecklist: [
      { id: 'w11_ap1', task: 'Giải thích và cải tiến Dijkstra bằng cách nới lỏng trạng thái và thêm truy vết vết đường quay về chi tiết', done: false }
    ],
    status: 'not-started',
    confidenceScore: 0,
    estimatedMinutes: 120,
    needReview: false,
    notes: '',
    mistakes: ''
  },
  {
    id: 'week_12',
    title: 'Tuần 12: Đồ thị nâng cao: Tìm thứ tự & Cây khung nhỏ nhất',
    topics: ['Topological sort (Kahn & DFS)', 'Minimum Spanning Tree (MST)', 'Kruskal with Disjoint Set Union (DSU)', 'Prim MST algorithm'],
    theorySummary: 'Các ứng dụng đồ thị quan trọng. Sắp xếp tô pô dành riêng cho đồ thị có hướng không chu trình (DAG) bằng giải thuật loại đầu vào bán bậc 0 (Kahn) hoặc DFS vét cạn chiều nghịch. Tìm Cây khung nhỏ nhất (MST) trên đồ thị vô hướng có trọng số: Kruskal tham lam ghép cạnh nhỏ nhất sử dụng cấu trúc DSU chống tạo chu trình cực mạnh, Prim phát triển loang từ một khối cây.',
    pseudocodeList: [
      {
        title: 'Kruskal MST Algorithm với DSU',
        code: 'sort(edges_by_weight)\nfor edge(u, v) in edges:\n    if find(u) != find(v):\n        union(u, v)\n        mst.add(edge)\n        total_cost += weight'
      }
    ],
    exerciseList: [
      {
        id: 'w12_ex1',
        title: 'Cài đặt thuật toán Kruskal tìm trọng số cây khung nhỏ nhất',
        difficulty: 'Khó',
        statement: 'Cho đồ thị vô hướng trọng số gồm V đỉnh, E cạnh. Hãy tìm tổng cân nặng các cạnh thuộc MST của đồ thị bằng Kruskal.',
        sampleInput: '4 5\n1 2 1\n1 3 4\n2 3 2\n2 4 3\n3 4 5',
        sampleOutput: '6 # (cạnh 1-2(1), 2-3(2), 2-4(3) được chọn)',
        idea: 'Đắp cấu trúc Disjoint Set Union (DSU) gồm hai hàm findSet và unionSet. Sắp xếp danh sách cạnh tăng dần, duyệt cạnh nhét đỉnh chưa kề vào cây.',
        code: '// Đã được tích hợp trong thư viện mẫu code'
      }
    ],
    mustKnowChecklist: [
      { id: 'w12_mk1', task: 'Hiểu bản chất cấu trúc tô pô chỉ hoạt động trên đồ thị DAG không chu trình', done: false },
      { id: 'w12_mk2', task: 'Mô phỏng chính xác thuật toán nén đường dẫn (path compression) của Disjoint Set Union (DSU)', done: false }
    ],
    aPlusChecklist: [
      { id: 'w12_ap1', task: 'Chứng minh tính đúng đắn toán học của nguyên lý cắt tham lam (cut property) trong thuật toán Prim và Kruskal', done: false }
    ],
    status: 'not-started',
    confidenceScore: 0,
    estimatedMinutes: 120,
    needReview: false,
    notes: '',
    mistakes: ''
  },
  {
    id: 'week_13',
    title: 'Tuần 13: Xử lý chuỗi ký tự & Thuật toán Khớp mẫu',
    topics: ['String processing models', 'Regular Expressions (Regex) in Depth', 'String matching algorithms'],
    theorySummary: 'Nghiên cứu xử lý dữ liệu phi cấu trúc văn bản. Ôn tập Biểu thức chính quy (Regex) làm chủ các quy tắc tìm kiếm thông minh dập khuôn bảo mật. Tìm hiểu các giải thuật so khớp chuỗi (String pattern matching) kinh điển: Thuật toán ngây thơ (Naive search O(N*M)), thuật toán KMP (Knuth-Morris-Pratt O(N+M) dùng mảng tiền tố pi để nhảy bước thông minh và tránh quay lui con trỏ văn bản).',
    pseudocodeList: [
      {
        title: 'Cơ chế nhảy KMP khi khớp sai',
        code: 'KMP_search(text, pattern):\n    pi = compute_lps_table(pattern)\n    q = 0\n    for i = 0 to N-1:\n        while q > 0 and pattern[q] != text[i]: q = pi[q-1]\n        if pattern[q] == text[i]: q++\n        if q == M: print "Pattern found at i-M+1"; q = pi[q-1]'
      }
    ],
    exerciseList: [
      {
        id: 'w13_ex1',
        title: 'So khớp mẫu chuỗi KMP (Knuth-Morris-Pratt)',
        difficulty: 'Khó',
        statement: 'Cho chuỗi văn bản T và chuỗi mẫu P. In ra toàn bộ vị trí xuất hiện của P trong T sử dụng thuật toán KMP.',
        sampleInput: 'T = "ABABDABACDABABC", P = "ABABC"',
        sampleOutput: '10',
        idea: 'Xây dựng hàm tiền tố LPS (Longest Prefix which is also Suffix). Chạy so khớp tuyến tính lướt qua chuỗi T.',
        code: '// Cài đặt chi tiết KMP dùng LPS'
      }
    ],
    mustKnowChecklist: [
      { id: 'w13_mk1', task: 'Giải thích được nguyên lý KMP không bao giờ nhảy lùi con trỏ của văn bản T', done: false },
      { id: 'w13_mk2', task: 'Viết được các thẻ lọc Regex căn bản: kiểm tra email, mật khẩu mạnh, số điện thoại', done: false }
    ],
    aPlusChecklist: [
      { id: 'w13_ap1', task: 'Xây dựng đầy đủ mảng LPS của thuật toán KMP bằng tay trong 3 phút không sai một vị trí', done: false }
    ],
    status: 'not-started',
    confidenceScore: 0,
    estimatedMinutes: 90,
    needReview: false,
    notes: '',
    mistakes: ''
  },
  {
    id: 'week_14',
    title: 'Tuần 14: Ôn tập Đại cương Cấu trúc dữ liệu',
    topics: ['Comprehensive DS Review', 'Underground structures comparison', 'Memory management', 'Practical choices of DS'],
    theorySummary: 'Tuần hệ thống hoá toàn bộ nền móng cấu trúc dữ liệu đã thu thập. So sánh chi tiết ưu và nhược điểm trên mọi khía cạnh (Time, Space, Cache Locality) giữa mảng tĩnh, danh sách liên kết, bảng băm, đống nhị phân, cây BST và cây AVL/Đỏ-Đen. Tập trung phân tích khi nào nên dùng cấu trúc nào cho các bài toán công nghiệp thực tiễn.',
    pseudocodeList: [
      {
        title: 'Bảng quy chuẩn so sánh tốc độ thao tác của cấu trúc',
        code: '// Mảng tĩnh: Truy xuất O(1), Chèn/Xóa O(N)\n// Danh sách liên kết: Truy xuất O(N), Chèn/Xóa O(1) khi biết con trỏ\n// Hash Map: Tìm kiếm O(1) trung bình, tệ nhất O(N)\n// BST cân bằng: Tìm kiếm/Chèn O(log N)'
      }
    ],
    exerciseList: [
      {
        id: 'w14_ex1',
        title: 'Thiết kế hệ tuần hoàn lưu lịch sử duyệt Web cực nhanh',
        difficulty: 'Trung bình',
        statement: 'Thiết kế cấu trúc dữ liệu hỗ trợ duyệt lịch sử: visit(url), back(steps), forward(steps) trong tối ưu tốc độ.',
        sampleInput: 'visit("gg.com"), visit("fb.com"), back(1), forward(1)',
        sampleOutput: '"fb.com"',
        idea: 'Sử dụng hai stack (một để lùi, một để tiến) hoặc dùng Danh sách liên kết đôi có một con trỏ định hướng nút hiện tại.',
        code: 'class BrowserHistory {\n    // Cài đặt sử dụng 2 Stack hoặc LL đôi'
      }
    ],
    mustKnowChecklist: [
      { id: 'w14_mk1', task: 'Hệ thống hóa toàn bộ bảng so sánh độ phức tạp của các cấu trúc chính', done: false },
      { id: 'w14_mk2', task: 'Giải thích được Cache Locality của Array vượt trội thế nào so với Linked List', done: false }
    ],
    aPlusChecklist: [
      { id: 'w14_ap1', task: 'Phân tích được chi phí khấu hao (amortized analysis) tịnh tiến nhân đôi kích thước của cấu trúc std::vector', done: false }
    ],
    status: 'not-started',
    confidenceScore: 0,
    estimatedMinutes: 120,
    needReview: false,
    notes: '',
    mistakes: ''
  },
  {
    id: 'week_15',
    title: 'Tuần 15: Ôn tập Giải thuật nâng cao & Tổng kết thi A+',
    topics: ['Comprehensive Algorithm Review', 'Divide and conquer vs DP vs Greedy', 'Graph algorithms blueprint', 'Ultimate exam tips'],
    theorySummary: 'Tuần dồn tổng lực tinh hoa. Ôn tập phân tích sự khác nhau rõ rệt giữa 3 tư duy chủ đạo: Tham lam (Greedy / quyết định không hối hận), Quy hoạch động (DP / giải bài toán con chồng chập có tổ chức) và Chia để trị. Sắp xếp lại bản đồ giải thuật đồ thị, giải quyết các bài toán tổng hợp chuỗi và kết thúc bằng việc giải đề thi thử giả lập A+ dưới áp lực thời gian.',
    pseudocodeList: [
      {
        title: 'Bản đồ lựa chọn thuật giải Đồ thị nhanh',
        code: '// Đồ thị không trọng số -> BFS tìm ngắn nhất\n// Có trọng số dương -> Dijkstra single-source\n// Trọng số âm -> Bellman-Ford\n// Mọi cặp đỉnh -> Floyd-Warshall\n// Cây khung -> Prim & Kruskal'
      }
    ],
    exerciseList: [
      {
        id: 'w15_ex1',
        title: 'Giải đề thi thử mẫu cấu trúc A+ DSA Personal Lab',
        difficulty: 'Khó',
        statement: 'Giải quyết đề thi tổng hợp 3 phần: 1 bài đệ quy quay lui sinh tổ hợp, 1 bài Quy hoạch động Balo biến thể, 1 bài Quy hoạch đường đi đồ thị.',
        sampleInput: 'Dữ liệu tổng hợp phức tạp',
        sampleOutput: 'Chạy thông suốt tất cả các bài',
        idea: 'Vận dụng tư duy bình tĩnh phân tích từng bước, bẻ tách các lớp toán học để quy về cấu trúc dữ liệu nền tảng đã nhuần nhuyễn.',
        code: '// Đề thi thử được mô phỏng tại phần Exam'
      }
    ],
    mustKnowChecklist: [
      { id: 'w15_mk1', task: 'Nắm vững sơ đồ phân chia các dòng thuật toán đồ thị trong đầu không cần tài liệu', done: false },
      { id: 'w15_mk2', task: 'Thuộc lòng cách tính chi phí thời gian của đồ thị BFS, DFS, Dijkstra, Prim, Kruskal', done: false }
    ],
    aPlusChecklist: [
      { id: 'w15_ap1', task: 'Sẵn sàng tâm lý tự tin, phân bổ thời gian làm bài chính xác khi bước vào phòng thi chính thức để giành điểm A+', done: false }
    ],
    status: 'not-started',
    confidenceScore: 0,
    estimatedMinutes: 120,
    needReview: false,
    notes: '',
    mistakes: ''
  }
];

export const initialStudyDays: StudyDay[] = [
  {
    id: 'day_1',
    dayNumber: 1,
    title: 'Ngày 1: Nhập môn & Cấu trúc tuyến tính',
    focusWeeks: ['week_1', 'week_2'],
    tasks: [
      { id: 'day1_t1', taskText: 'Đọc lý thuyết Tuần 1: Khái niệm ADT và Đặc tả bài toán', type: 'theory', done: false, weekId: 'week_1' },
      { id: 'day1_t2', taskText: 'Xem Code chuẩn bẻ con trỏ của Danh sách liên kết', type: 'pseudocode', done: false, weekId: 'week_2' },
      { id: 'day1_t3', taskText: 'Hoàn thành bài tập Đảo ngược danh sách liên kết đơn (Reverse LL)', type: 'practice', done: false, weekId: 'week_2' },
      { id: 'day1_t4', taskText: 'Mô phỏng đính từ mảng Stack / Queue trên Tool mô phỏng', type: 'practice', done: false, weekId: 'week_2' }
    ]
  },
  {
    id: 'day_2',
    dayNumber: 2,
    title: 'Ngày 2: Phân tích độ phức tạp thuật toán',
    focusWeeks: ['week_3'],
    tasks: [
      { id: 'day2_t1', taskText: 'Đọc kỹ lý thuyết Big-O, phép toán nguyên thủy, trường hợp tốt/xấu', type: 'theory', done: false, weekId: 'week_3' },
      { id: 'day2_t2', taskText: 'Thực hành tính Big-O của các đoạn code vòng lặp nén', type: 'practice', done: false, weekId: 'week_3' },
      { id: 'day2_t3', taskText: 'Đọc mẩu mẫu Binary Search và phân tích vì sao nó chỉ tốn O(log N)', type: 'pseudocode', done: false, weekId: 'week_3' }
    ]
  },
  {
    id: 'day_3',
    dayNumber: 3,
    title: 'Ngày 3: Tập hợp & Bảng băm',
    focusWeeks: ['week_4'],
    tasks: [
      { id: 'day3_t1', taskText: 'Nghiên cứu hàm băm và cơ chế đụng độ Chaining, Linear Probing', type: 'theory', done: false, weekId: 'week_4' },
      { id: 'day3_t2', taskText: 'Đọc code cơ chế Linear Probing chèn/xóa phần tử', type: 'pseudocode', done: false, weekId: 'week_4' },
      { id: 'day3_t3', taskText: 'Làm bài tập thiết kế HashMap đơn giản', type: 'practice', done: false, weekId: 'week_4' }
    ]
  },
  {
    id: 'day_4',
    dayNumber: 4,
    title: 'Ngày 4: Khám phá Cấu trúc Cây & Phép duyệt cây',
    focusWeeks: ['week_5'],
    tasks: [
      { id: 'day4_t1', taskText: 'Khảo sát cấu trúc cây nhị phân và chiều cao cây', type: 'theory', done: false, weekId: 'week_5' },
      { id: 'day4_t2', taskText: 'Học thuộc lòng 3 thuật toán duyệt: Preorder, Inorder, Postorder', type: 'pseudocode', done: false, weekId: 'week_5' },
      { id: 'day4_t3', taskText: 'Thao tác tay duyệt cây nhị phân phức tạp để chống nhầm', type: 'practice', done: false, weekId: 'week_5' }
    ]
  },
  {
    id: 'day_5',
    dayNumber: 5,
    title: 'Ngày 5: Cây BST & Ma trận vun đống (Heap)',
    focusWeeks: ['week_6'],
    tasks: [
      { id: 'day5_t1', taskText: 'Đọc lý thuyết BST và hoạt động Priority Queue bằng Heap', type: 'theory', done: false, weekId: 'week_6' },
      { id: 'day5_t2', taskText: 'Xem mã nguồn xóa nút đặc trưng 2 con của BST', type: 'pseudocode', done: false, weekId: 'week_6' },
      { id: 'day5_t3', taskText: 'Thử cài đặt thao tác Heapify Up/Down bằng mảng', type: 'practice', done: false, weekId: 'week_6' }
    ]
  },
  {
    id: 'day_6',
    dayNumber: 6,
    title: 'Ngày 6: Đệ quy quay lui (Backtracking)',
    focusWeeks: ['week_7'],
    tasks: [
      { id: 'day6_t1', taskText: 'Thuần thục đệ quy cơ bản, thuật Euclid lấy UCLN', type: 'theory', done: false, weekId: 'week_7' },
      { id: 'day6_t2', taskText: 'Học mẫu đệ quy sinh dãy nhị phân độ dài N', type: 'pseudocode', done: false, weekId: 'week_7' },
      { id: 'day6_t3', taskText: 'Tự gõ code sinh hoán vị và kiểm thử kết quả mảng', type: 'practice', done: false, weekId: 'week_7' }
    ]
  },
  {
    id: 'day_7',
    dayNumber: 7,
    title: 'Ngày 7: Rèn luyện giải thuật Sắp xếp',
    focusWeeks: ['week_8'],
    tasks: [
      { id: 'day7_t1', taskText: 'So sánh tính ổn định và ưu nhược điểm mộc của tối đa 6 thuật toán sort', type: 'theory', done: false, weekId: 'week_8' },
      { id: 'day7_t2', taskText: 'Viết tay code thuật phân hoạch Lomuto của QuickSort', type: 'pseudocode', done: false, weekId: 'week_8' },
      { id: 'day7_t3', taskText: 'Mô phỏng QuickSort và MergeSort trên sơ đồ động', type: 'practice', done: false, weekId: 'week_8' }
    ]
  },
  {
    id: 'day_8',
    dayNumber: 8,
    title: 'Ngày 8: Đột phá Quy hoạch động & Balo',
    focusWeeks: ['week_9'],
    tasks: [
      { id: 'day8_t1', taskText: 'Học tư duy DP lấp bảng (Tabulation) so với các bài toán con trùng', type: 'theory', done: false, weekId: 'week_9' },
      { id: 'day8_t2', taskText: 'Thuộc cơ cấu chuyển trạng thái toán Balo Knapsack 0/1', type: 'pseudocode', done: false, weekId: 'week_9' },
      { id: 'day8_t3', taskText: 'Cài đặt bài toán balo 0/1, in ra tổng của của các vật mang đi', type: 'practice', done: false, weekId: 'week_9' }
    ]
  },
  {
    id: 'day_9',
    dayNumber: 9,
    title: 'Ngày 9: Nhập môn Đồ thị, duyệt DFS & BFS',
    focusWeeks: ['week_10'],
    tasks: [
      { id: 'day9_t1', taskText: 'Đọc cách lưu đồ thị bằng Danh sách kề và Ma trận kề', type: 'theory', done: false, weekId: 'week_10' },
      { id: 'day9_t2', taskText: 'Nắm vững Queue trong BFS và Stack/Đệ quy trong DFS', type: 'pseudocode', done: false, weekId: 'week_10' },
      { id: 'day9_t3', taskText: 'Giải bài toán đếm thành phần liên thông của đồ thị vô hướng', type: 'practice', done: false, weekId: 'week_10' }
    ]
  },
  {
    id: 'day_10',
    dayNumber: 10,
    title: 'Ngày 10: Thiết lập thuật toán Đường đi ngắn nhất',
    focusWeeks: ['week_11'],
    tasks: [
      { id: 'day10_t1', taskText: 'Nắm điều kiện chạy của Dijkstra (không âm), Bellman-Ford (âm) và Floyd', type: 'theory', done: false, weekId: 'week_11' },
      { id: 'day10_t2', taskText: 'Đọc thuật Dijkstra dùng priority_queue C++', type: 'pseudocode', done: false, weekId: 'week_11' },
      { id: 'day10_t3', taskText: 'Làm bài tập phát hiện chu trình âm bằng Bellman-Ford', type: 'practice', done: false, weekId: 'week_11' }
    ]
  },
  {
    id: 'day_11',
    dayNumber: 11,
    title: 'Ngày 11: Tô pô & Cây khung nhỏ nhất (MST)',
    focusWeeks: ['week_12'],
    tasks: [
      { id: 'day11_t1', taskText: 'Học định nghĩa Cây khung nhỏ nhất, loang Prim loang Kruskal', type: 'theory', done: false, weekId: 'week_12' },
      { id: 'day11_t2', taskText: 'Hiểu cấu trúc và lệnh của Disjoint Set Union (DSU) nén đường dẫn', type: 'pseudocode', done: false, weekId: 'week_12' },
      { id: 'day11_t3', taskText: 'Giải bài toán MST bằng Kruskal', type: 'practice', done: false, weekId: 'week_12' }
    ]
  },
  {
    id: 'day_12',
    dayNumber: 12,
    title: 'Ngày 12: Xử lý chuỗi nâng cao, mẫu khớp KMP',
    focusWeeks: ['week_13'],
    tasks: [
      { id: 'day12_t1', taskText: 'Xem cách viết Regex kiểm lỗi form và chống Catastrophic Backtracking', type: 'theory', done: false, weekId: 'week_13' },
      { id: 'day12_t2', taskText: 'Học logic dựng mảng LPS tiền tố của thuật toán khớp nhanh KMP', type: 'pseudocode', done: false, weekId: 'week_13' },
      { id: 'day12_t3', taskText: 'Làm bài tập khớp chuỗi nhanh mẫu KMP', type: 'practice', done: false, weekId: 'week_13' }
    ]
  },
  {
    id: 'day_13',
    dayNumber: 13,
    title: 'Ngày 13: Xâu chuỗi Cấu trúc dữ liệu đại cương',
    focusWeeks: ['week_14'],
    tasks: [
      { id: 'day13_t1', taskText: 'Review so sánh lý thuyết Cache, bộ nhớ, khả năng nới rộng các cấu trúc dữ liệu', type: 'theory', done: false, weekId: 'week_14' },
      { id: 'day13_t2', taskText: 'Lọc lại tất cả lỗi sai (mistakes) cá nhân ghi trong sổ tay để ghi nhớ', type: 'review', done: false, weekId: 'week_14' },
      { id: 'day13_t3', taskText: 'Thiết kế hệ thống Browser History hoặc đụng độ tương ứng', type: 'practice', done: false, weekId: 'week_14' }
    ]
  },
  {
    id: 'day_14',
    dayNumber: 14,
    title: 'Ngày 14: Tổng duyệt Giải thuật & Thi thử A+ DSA',
    focusWeeks: ['week_15'],
    tasks: [
      { id: 'day14_t1', taskText: 'Ôn sơ đồ chọn thuật giải tối ưu trong phòng thi viết chữ', type: 'theory', done: false, weekId: 'week_15' },
      { id: 'day14_t2', taskText: 'Thử thách kích hoạt chế độ thi thử áp lực thời gian tại tab Exam Mode', type: 'exam', done: false, weekId: 'week_15' },
      { id: 'day14_t3', taskText: 'Rà soát hoàn thành tất cả các Checklist còn đỏ của Weeks 1-15', type: 'review', done: false, weekId: 'week_15' }
    ]
  }
];
