// Multiple-choice questions written from the course slides; none comes from a real exam.
// The question, then the options: the first is the right one (they are shuffled when shown).
export const QUESTIONS = [
	['Worst case of searching a key in an AVL tree with n nodes?', 'O(log n)', 'O(1)', 'O(n)', 'O(n log n)'],
	['Worst case of searching a key in a plain binary search tree?', 'O(n)', 'O(log n)', 'O(1)', 'O(n²)'],
	['In the course, the balance factor of an AVL node is…', 'height of the right subtree minus height of the left one', 'height of the left subtree minus height of the right one', 'number of nodes on the right minus number on the left', 'depth of the node minus its height'],
	['When deleting from a BST a node with two children, its key is replaced by…', 'the largest key of its left subtree', 'the root key', 'the largest key of its right subtree', 'the smallest key of its left subtree'],
	['After deleting a key from an AVL tree, rebalancing…', 'may be needed again further up, as far as the root', 'is needed at most once', 'is never needed', 'only affects the parent of the deleted node'],
	['In a B-tree of order n, a page that is not the root holds…', 'between n and 2n keys', 'between 1 and n keys', 'exactly 2n keys', 'between 0 and n − 1 keys'],
	['The only way a B-tree grows in height is…', 'splitting the root', 'splitting any leaf', 'inserting a key larger than all the others', 'rotating the root'],
	['All the leaf pages of a B-tree…', 'are at the same level', 'differ by at most one level', 'hold the same number of keys', 'hold exactly n keys'],
	['In a heap stored in an array from position 0, the children of position i are at…', '2i + 1 and 2i + 2', '2i and 2i + 1', 'i + 1 and i + 2', 'i/2 and i/2 + 1'],
	['Cost of finding the largest element of a min-heap?', 'O(n)', 'O(1)', 'O(log n)', 'O(n log n)'],
	['Worst case of inserting into a binary heap?', 'O(log n)', 'O(1)', 'O(n)', 'O(n log n)'],
	['After replacing the root of a min-heap with the last element you apply…', 'a descending filtering, swapping with the smaller child', 'an ascending filtering, swapping with the parent', 'a descending filtering, swapping with the larger child', 'a full sort of the array'],
	['A closed hash table is resized when its load factor reaches…', '0.5', '0.9', '1', '2'],
	['An open hash table (chaining) is resized when its load factor reaches…', '1', '0.16', '0.5', '0.75'],
	['When resizing a hash table upwards, the new size is…', 'the first prime above twice the old size', 'twice the old size', 'the old size plus one', 'the first power of two above the old size'],
	['Lazy deletion in a closed hash table is needed because…', 'emptying the cell would break the search of keys that collided past it', 'it frees memory sooner', 'it avoids computing h(x)', 'open tables cannot delete'],
	['Which closed hashing strategy suffers most from primary clustering?', 'linear probing', 'double hashing', 'quadratic probing', 'none of them'],
	['Dijkstra’s algorithm gives wrong results with…', 'negative edge costs', 'directed graphs', 'cycles', 'disconnected nodes'],
	['Floyd–Warshall on a graph with n nodes costs…', 'O(n³)', 'O(n²)', 'O(n log n)', 'O(2ⁿ)'],
	['Prim’s algorithm builds…', 'a minimum-cost spanning tree of an undirected graph', 'the cheapest path between two nodes', 'a topological order', 'the strongly connected components'],
	['An adjacency matrix for a graph with n nodes needs space of order…', 'n²', 'n', 'number of edges', 'n log n']
];
