import type { Challenge } from '@/types'

// ============================================================================
// CODING CHALLENGE BANK — executed safely in the browser:
// JavaScript -> isolated Web Worker, Python -> Pyodide (WASM), SQL -> AlaSQL.
// Java -> optional FastAPI sandbox runner (never runs in the browser).
// ============================================================================

export const CHALLENGES: Challenge[] = [
  // ---------------- PYTHON ----------------
  {
    id: 'py-even', title: 'Check Even Number', language: 'python', difficulty: 'Easy', category: 'Python Basics',
    description: 'Write a function `is_even(n)` that returns `True` when `n` is even and `False` otherwise.',
    starterCode: `def is_even(n):\n    # Write your code here\n    pass\n`,
    solution: `def is_even(n):\n    return n % 2 == 0\n`,
    hints: ['Use the modulo operator %.', 'An even number has remainder 0 when divided by 2.'],
    cases: [
      { call: 'is_even(2)', expected: true },
      { call: 'is_even(7)', expected: false },
      { call: 'is_even(0)', expected: true },
      { call: 'is_even(-4)', expected: true },
    ],
    tags: ['python', 'basics', 'modulo'], xp: 10,
  },
  {
    id: 'py-vowels', title: 'Count Vowels', language: 'python', difficulty: 'Easy', category: 'Strings',
    description: 'Write `count_vowels(s)` returning the number of vowels (a, e, i, o, u) in the string, case-insensitive.',
    starterCode: `def count_vowels(s):\n    # Hint: convert to lower case and loop\n    pass\n`,
    solution: `def count_vowels(s):\n    return sum(1 for ch in s.lower() if ch in "aeiou")\n`,
    hints: ['Convert the string to lowercase.', 'Check each character against "aeiou".'],
    cases: [
      { call: 'count_vowels("hello")', expected: 2 },
      { call: 'count_vowels("AEIOU")', expected: 5 },
      { call: 'count_vowels("xyz")', expected: 0 },
      { call: 'count_vowels("Data Science")', expected: 5 },
    ],
    tags: ['python', 'strings'], xp: 15,
  },
  {
    id: 'py-palindrome', title: 'Palindrome Checker', language: 'python', difficulty: 'Easy', category: 'Strings',
    description: 'Write `is_palindrome(s)` that ignores spaces and letter case and returns True if the string reads the same forwards and backwards.',
    starterCode: `def is_palindrome(s):\n    # Remove spaces, lower case, compare with reverse\n    pass\n`,
    solution: `def is_palindrome(s):\n    t = "".join(ch.lower() for ch in s if ch.isalnum())\n    return t == t[::-1]\n`,
    hints: ['Build a cleaned string with only alphanumeric characters.', 'Python reversal: t[::-1].'],
    cases: [
      { call: 'is_palindrome("madam")', expected: true },
      { call: 'is_palindrome("Race car")', expected: true },
      { call: 'is_palindrome("hello")', expected: false },
      { call: 'is_palindrome("Was it a car or a cat I saw")', expected: true },
    ],
    tags: ['python', 'strings', 'two-pointers'], xp: 20,
  },
  {
    id: 'py-factorial', title: 'Factorial', language: 'python', difficulty: 'Easy', category: 'Recursion',
    description: 'Write `factorial(n)` returning n! for non-negative integers. factorial(0) is 1.',
    starterCode: `def factorial(n):\n    pass\n`,
    solution: `def factorial(n):\n    result = 1\n    for i in range(2, n + 1):\n        result *= i\n    return result\n`,
    hints: ['Start result = 1 and multiply by 2..n.', 'You can also use recursion with base case n <= 1.'],
    cases: [
      { call: 'factorial(0)', expected: 1 },
      { call: 'factorial(1)', expected: 1 },
      { call: 'factorial(5)', expected: 120 },
      { call: 'factorial(10)', expected: 3628800 },
    ],
    tags: ['python', 'loops', 'math'], xp: 15,
  },
  {
    id: 'py-dedupe', title: 'Remove Duplicates (keep order)', language: 'python', difficulty: 'Medium', category: 'Arrays',
    description: 'Write `dedupe(lst)` that removes duplicate values while preserving the original order.',
    starterCode: `def dedupe(lst):\n    pass\n`,
    solution: `def dedupe(lst):\n    seen = set()\n    out = []\n    for x in lst:\n        if x not in seen:\n            seen.add(x)\n            out.append(x)\n    return out\n`,
    hints: ['Use a set to track seen values and a list for output.', 'Do not use set(lst) alone — it loses order.'],
    cases: [
      { call: 'dedupe([1, 2, 2, 3, 1])', expected: [1, 2, 3] },
      { call: 'dedupe(["a", "b", "a"])', expected: ['a', 'b'] },
      { call: 'dedupe([])', expected: [] },
    ],
    tags: ['python', 'arrays', 'hashing'], xp: 25,
  },
  {
    id: 'py-fizzbuzz', title: 'FizzBuzz', language: 'python', difficulty: 'Easy', category: 'Logic',
    description: 'Write `fizzbuzz(n)` returning "Fizz" if divisible by 3, "Buzz" if divisible by 5, "FizzBuzz" if divisible by both, otherwise the number as a string.',
    starterCode: `def fizzbuzz(n):\n    pass\n`,
    solution: `def fizzbuzz(n):\n    if n % 15 == 0:\n        return "FizzBuzz"\n    if n % 3 == 0:\n        return "Fizz"\n    if n % 5 == 0:\n        return "Buzz"\n    return str(n)\n`,
    hints: ['Check divisibility by 15 first (both 3 and 5).', 'Return str(n) for other numbers.'],
    cases: [
      { call: 'fizzbuzz(3)', expected: 'Fizz' },
      { call: 'fizzbuzz(5)', expected: 'Buzz' },
      { call: 'fizzbuzz(15)', expected: 'FizzBuzz' },
      { call: 'fizzbuzz(7)', expected: '7' },
    ],
    tags: ['python', 'logic'], xp: 15,
  },
  {
    id: 'py-max', title: 'Maximum in a List', language: 'python', difficulty: 'Easy', category: 'Arrays',
    description: 'Write `max_value(lst)` returning the largest number without using the built-in max(). Assume the list is non-empty.',
    starterCode: `def max_value(lst):\n    pass\n`,
    solution: `def max_value(lst):\n    best = lst[0]\n    for x in lst[1:]:\n        if x > best:\n            best = x\n    return best\n`,
    hints: ['Keep a variable for the best value seen so far.', 'Start with the first element.'],
    cases: [
      { call: 'max_value([1, 5, 3, 9, 2])', expected: 9 },
      { call: 'max_value([-5, -1, -9])', expected: -1 },
      { call: 'max_value([42])', expected: 42 },
    ],
    tags: ['python', 'loops'], xp: 10,
  },

  // ---------------- JAVASCRIPT ----------------
  {
    id: 'js-reverse', title: 'Reverse a String', language: 'javascript', difficulty: 'Easy', category: 'Strings',
    description: 'Write `reverseString(str)` that returns the reversed string.',
    starterCode: `function reverseString(str) {\n  // Your code here\n}\n`,
    solution: `function reverseString(str) {\n  return str.split("").reverse().join("");\n}\n`,
    hints: ['split("") creates an array of characters.', 'reverse() then join("").'],
    cases: [
      { call: 'reverseString("hello")', expected: 'olleh' },
      { call: 'reverseString("StudyOS")', expected: 'SOydutS' },
      { call: 'reverseString("")', expected: '' },
    ],
    tags: ['javascript', 'strings'], xp: 10,
  },
  {
    id: 'js-anagram', title: 'Valid Anagram', language: 'javascript', difficulty: 'Medium', category: 'Hashing',
    description: 'Write `isAnagram(a, b)` returning true if the two strings contain the same letters with the same frequencies (ignore case).',
    starterCode: `function isAnagram(a, b) {\n  // Use a frequency map\n}\n`,
    solution: `function isAnagram(a, b) {\n  const norm = s => s.toLowerCase().replace(/[^a-z]/g, "");\n  a = norm(a); b = norm(b);\n  if (a.length !== b.length) return false;\n  const count = {};\n  for (const ch of a) count[ch] = (count[ch] || 0) + 1;\n  for (const ch of b) {\n    if (!count[ch]) return false;\n    count[ch]--;\n  }\n  return true;\n}\n`,
    hints: ['Build a frequency object for the first string.', 'Subtract frequencies while scanning the second.'],
    cases: [
      { call: 'isAnagram("listen", "silent")', expected: true },
      { call: 'isAnagram("Hello", "hello")', expected: true },
      { call: 'isAnagram("aab", "abb")', expected: false },
      { call: 'isAnagram("Dormitory", "Dirty room")', expected: true },
    ],
    tags: ['javascript', 'hashing', 'strings'], xp: 25,
  },
  {
    id: 'js-twosum', title: 'Two Sum', language: 'javascript', difficulty: 'Medium', category: 'Arrays / DSA',
    description: 'Write `twoSum(nums, target)` returning indices of the two numbers that add to target. Assume exactly one solution and do not reuse the same element.',
    starterCode: `function twoSum(nums, target) {\n  // Use a hash map: value -> index\n}\n`,
    solution: `function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}\n`,
    hints: ['For each number, the needed partner is target - num.', 'Store seen values with their indices in a Map.'],
    cases: [
      { call: 'twoSum([2, 7, 11, 15], 9)', expected: [0, 1] },
      { call: 'twoSum([3, 2, 4], 6)', expected: [1, 2] },
      { call: 'twoSum([3, 3], 6)', expected: [0, 1] },
    ],
    tags: ['dsa', 'arrays', 'hashing'], xp: 30,
  },
  {
    id: 'js-fizzarray', title: 'FizzBuzz Array', language: 'javascript', difficulty: 'Easy', category: 'Logic',
    description: 'Write `fizzBuzzArray(n)` returning an array of length n where index i (1-based) contains Fizz/Buzz/FizzBuzz or the number as a string.',
    starterCode: `function fizzBuzzArray(n) {\n  const result = [];\n  // fill result\n  return result;\n}\n`,
    solution: `function fizzBuzzArray(n) {\n  const result = [];\n  for (let i = 1; i <= n; i++) {\n    if (i % 15 === 0) result.push("FizzBuzz");\n    else if (i % 3 === 0) result.push("Fizz");\n    else if (i % 5 === 0) result.push("Buzz");\n    else result.push(String(i));\n  }\n  return result;\n}\n`,
    hints: ['Loop from 1 to n.', 'Check 15 before 3 and 5.'],
    cases: [
      { call: 'fizzBuzzArray(5)', expected: ['1', '2', 'Fizz', '4', 'Buzz'] },
      { call: 'fizzBuzzArray(15)[14]', expected: 'FizzBuzz' },
    ],
    tags: ['javascript', 'logic'], xp: 20,
  },

  // ---------------- SQL ----------------
  {
    id: 'sql-highsalary', title: 'Employees earning above average', language: 'sql', difficulty: 'Easy', category: 'Filtering',
    description: 'Given the `employees` table, select the name and salary of employees earning more than 50000, ordered by salary descending.',
    starterCode: `-- Table employees(id, name, department, salary)\nSELECT name, salary\nFROM employees\nWHERE salary > 50000\nORDER BY salary DESC;\n`,
    solution: `SELECT name, salary FROM employees WHERE salary > 50000 ORDER BY salary DESC;`,
    sqlSetup: `CREATE TABLE employees (id INT, name TEXT, department TEXT, salary INT);\nINSERT INTO employees VALUES (1, 'Asha', 'ML', 72000);\nINSERT INTO employees VALUES (2, 'Ravi', 'Web', 45000);\nINSERT INTO employees VALUES (3, 'Neha', 'Data', 61000);\nINSERT INTO employees VALUES (4, 'Kiran', 'Web', 48000);\nINSERT INTO employees VALUES (5, 'Meera', 'ML', 95000);`,
    expectedRows: [
      { name: 'Meera', salary: 95000 },
      { name: 'Asha', salary: 72000 },
      { name: 'Neha', salary: 61000 },
    ],
    hints: ['Use WHERE to filter rows.', 'ORDER BY salary DESC sorts highest first.'],
    tags: ['sql', 'select', 'where', 'order-by'], xp: 20,
  },
  {
    id: 'sql-deptcount', title: 'Department headcount', language: 'sql', difficulty: 'Medium', category: 'Aggregation',
    description: 'Return each department and its number of employees as `dept` and `headcount`, only for departments with at least 2 employees, sorted by headcount descending.',
    starterCode: `SELECT department AS dept, COUNT(*) AS headcount\nFROM employees\nGROUP BY department\nHAVING COUNT(*) >= 2\nORDER BY headcount DESC;\n`,
    solution: `SELECT department AS dept, COUNT(*) AS headcount FROM employees GROUP BY department HAVING COUNT(*) >= 2 ORDER BY headcount DESC;`,
    sqlSetup: `CREATE TABLE employees (id INT, name TEXT, department TEXT, salary INT);\nINSERT INTO employees VALUES (1, 'Asha', 'ML', 72000);\nINSERT INTO employees VALUES (2, 'Ravi', 'Web', 45000);\nINSERT INTO employees VALUES (3, 'Neha', 'Data', 61000);\nINSERT INTO employees VALUES (4, 'Kiran', 'Web', 48000);\nINSERT INTO employees VALUES (5, 'Meera', 'ML', 95000);\nINSERT INTO employees VALUES (6, 'Arjun', 'Data', 58000);`,
    expectedRows: [
      { dept: 'ML', headcount: 2 },
      { dept: 'Web', headcount: 2 },
      { dept: 'Data', headcount: 2 },
    ],
    hints: ['GROUP BY department collapses rows.', 'Filter groups with HAVING, not WHERE.'],
    tags: ['sql', 'group-by', 'having', 'count'], xp: 30,
  },
  {
    id: 'sql-joinsales', title: 'Customer order report (JOIN)', language: 'sql', difficulty: 'Medium', category: 'Joins',
    description: 'Return each order with the customer name: columns `order_id`, `customer_name`, `amount`. Include orders even if the customer record is missing? Use an INNER JOIN here and order by order_id.',
    starterCode: `SELECT o.id AS order_id, c.name AS customer_name, o.amount\nFROM orders o\nJOIN customers c ON o.customer_id = c.id\nORDER BY o.id;\n`,
    solution: `SELECT o.id AS order_id, c.name AS customer_name, o.amount FROM orders o INNER JOIN customers c ON o.customer_id = c.id ORDER BY o.id;`,
    sqlSetup: `CREATE TABLE customers (id INT, name TEXT);\nINSERT INTO customers VALUES (1, 'Asha');\nINSERT INTO customers VALUES (2, 'Ravi');\nCREATE TABLE orders (id INT, customer_id INT, amount INT);\nINSERT INTO orders VALUES (101, 1, 2500);\nINSERT INTO orders VALUES (102, 2, 1800);\nINSERT INTO orders VALUES (103, 1, 3200);`,
    expectedRows: [
      { order_id: 101, customer_name: 'Asha', amount: 2500 },
      { order_id: 102, customer_name: 'Ravi', amount: 1800 },
      { order_id: 103, customer_name: 'Asha', amount: 3200 },
    ],
    hints: ['Join condition links orders.customer_id to customers.id.', 'Use table aliases o and c.'],
    tags: ['sql', 'join'], xp: 35,
  },
  {
    id: 'sql-avgdept', title: 'Average salary per department', language: 'sql', difficulty: 'Medium', category: 'Aggregation',
    description: 'Return `department` and average salary rounded to 2 decimals as `avg_salary`, ordered by average salary descending.',
    starterCode: `SELECT department,\n       ROUND(AVG(salary), 2) AS avg_salary\nFROM employees\nGROUP BY department\nORDER BY avg_salary DESC;\n`,
    solution: `SELECT department, ROUND(AVG(salary), 2) AS avg_salary FROM employees GROUP BY department ORDER BY avg_salary DESC;`,
    sqlSetup: `CREATE TABLE employees (id INT, name TEXT, department TEXT, salary INT);\nINSERT INTO employees VALUES (1, 'Asha', 'ML', 70000);\nINSERT INTO employees VALUES (2, 'Ravi', 'Web', 40000);\nINSERT INTO employees VALUES (3, 'Neha', 'Data', 60000);\nINSERT INTO employees VALUES (4, 'Kiran', 'Web', 50000);\nINSERT INTO employees VALUES (5, 'Meera', 'ML', 90000);`,
    expectedRows: [
      { department: 'ML', avg_salary: 80000 },
      { department: 'Data', avg_salary: 60000 },
      { department: 'Web', avg_salary: 45000 },
    ],
    hints: ['AVG(salary) computes the mean per group.', 'ROUND(value, 2) keeps two decimals.'],
    tags: ['sql', 'avg', 'group-by'], xp: 30,
  },

  // ---------------- JAVA (backend runner) ----------------
  {
    id: 'java-hello', title: 'Hello, StudyOS in Java', language: 'java', difficulty: 'Easy', category: 'Java Basics',
    description: 'Write a complete Java class `Main` whose `main` method prints exactly: `Hello, StudyOS`. Java execution requires the optional FastAPI code runner with a JDK installed.',
    starterCode: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, StudyOS");\n    }\n}\n`,
    solution: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, StudyOS");\n    }\n}\n`,
    expectedOutput: 'Hello, StudyOS',
    hints: ['Class name must be Main for the runner.', 'Use System.out.println.'],
    tags: ['java', 'basics'], xp: 10,
  },
]

export function getChallenge(id?: string | null): Challenge | undefined {
  return CHALLENGES.find((c) => c.id === id)
}
