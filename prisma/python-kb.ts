export interface KBSubTopic {
  code: string;
  name: string;
  order: number;
  summary: string;
  exampleCode: string;
  commonMistakes: string;
  bestPractices: string;
  difficulty: "Easy" | "Medium" | "Hard";
  estimatedTime: string;
  prerequisites?: string;
}

export interface KBTopic {
  name: string;
  order: number;
  summary: string;
  learningObjectives: string;
  prerequisites: string;
  subTopics: KBSubTopic[];
}

export const PYTHON_KB_TOPICS: KBTopic[] = [
  {
    name: "1. Setup and Tooling",
    order: 1,
    summary:
      "Install and configure modern Python 3.12 environments, understand CPython vs alternate interpreters, isolate dependencies with venv/pip, and use editors and debuggers.",
    learningObjectives:
      "Students will be able to install and configure Python environments, manage packages, and choose appropriate tools.",
    prerequisites: "Basic familiarity with operating systems (file paths, shell/terminal).",
    subTopics: [
      {
        code: "1.1",
        name: "Python Installation and Versions",
        order: 1,
        summary:
          "Install modern Python 3 (targeting Python 3.12 baseline) from python.org or OS package managers, and understand Python 2 (EOL) vs Python 3 differences.",
        exampleCode: `python --version\npython -c "print('Hello, Python 3.12!')"`,
        commonMistakes:
          "Using outdated Python versions with security risks or mixing Python 2 and Python 3 commands.",
        bestPractices:
          "Target the latest stable Python 3.12+ release and verify the active executable with python --version.",
        difficulty: "Easy",
        estimatedTime: "15–20 mins",
        prerequisites: "OS terminal basics",
      },
      {
        code: "1.2",
        name: "Python Interpreters (CPython, PyPy, etc.)",
        order: 2,
        summary:
          "Distinguish the Python language specification from implementations like CPython (reference C interpreter with the GIL) and PyPy (JIT-compiled for long-running speed).",
        exampleCode: `import sys\nprint(sys.implementation.name, sys.version_info[:2])`,
        commonMistakes:
          "Confusing CPython implementation details (such as the Global Interpreter Lock) with universal Python language guarantees.",
        bestPractices:
          "Start with CPython 3.x for broad library compatibility, and consider PyPy for pure-Python CPU-heavy workloads.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "1.1",
      },
      {
        code: "1.3",
        name: "Package Management (pip, venv)",
        order: 3,
        summary:
          "Create isolated per-project virtual environments with python -m venv and install pinned PyPI packages using python -m pip install.",
        exampleCode: `python -m venv .venv\n# Activate, then install pinned packages:\npython -m pip install requests==2.32.3\npython -m pip list`,
        commonMistakes:
          "Installing packages globally (causing version conflicts), forgetting to activate the venv, or failing to pin dependencies.",
        bestPractices:
          "Always create a dedicated venv per project and track dependencies in requirements.txt or pyproject.toml.",
        difficulty: "Easy",
        estimatedTime: "30–45 mins",
        prerequisites: "1.1",
      },
      {
        code: "1.4",
        name: "Integrated Development Environments (IDEs) and Editors",
        order: 4,
        summary:
          "Use VS Code, PyCharm, or Jupyter effectively with syntax highlighting, autocomplete, linters (ruff/flake8), and formatters (black).",
        exampleCode: `# Format and lint your project consistently\npython -m pip install black ruff`,
        commonMistakes:
          "Coding without linting or auto-formatting, which hides syntax issues and creates inconsistent indentation.",
        bestPractices:
          "Configure your editor to show 4-space indentation guides and run a linter/formatter on save.",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "1.1",
      },
      {
        code: "1.5",
        name: "Debugging Tools (pdb, IDE debuggers)",
        order: 5,
        summary:
          "Pause execution and inspect live variables using IDE breakpoints or Python's built-in pdb debugger (python -m pdb / breakpoint()).",
        exampleCode: `def buggy_divide(x):\n    result = x * 10\n    breakpoint()  # Pauses in pdb\n    return result / x`,
        commonMistakes:
          "Leaving breakpoint() or pdb.set_trace() calls inside committed production code.",
        bestPractices:
          "Use IDE breakpoints for multi-file stepping, pdb for quick terminal checks, and remove debug hooks before shipping.",
        difficulty: "Medium",
        estimatedTime: "30 mins",
        prerequisites: "1.4",
      },
    ],
  },
  {
    name: "2. Syntax and Grammar",
    order: 2,
    summary:
      "Master Python's UTF-8 lexical structure, identifier naming rules, statements vs expressions, 4-space indentation blocks, and comments/docstrings.",
    learningObjectives:
      "Students will understand Python's lexical structure and basic syntax rules.",
    prerequisites: "Completed Topic 1.",
    subTopics: [
      {
        code: "2.1",
        name: "Lexical Structure and Encoding",
        order: 1,
        summary:
          "Python 3 reads source files as UTF-8 by default, splitting text into tokens (names, literals, operators) with logical lines ending at newlines.",
        exampleCode: `greeting = "Hello, world!"\nprint(greeting)`,
        commonMistakes:
          "Using reserved keywords as variable names or introducing stray invisible non-printable characters.",
        bestPractices:
          "Save all files in UTF-8 and stick to clear ASCII identifiers for team portability.",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "1.1",
      },
      {
        code: "2.2",
        name: "Identifiers, Keywords, and Naming Rules",
        order: 2,
        summary:
          "Identifiers start with a letter or underscore followed by letters, digits, or underscores. Python is case-sensitive and reserves keywords (while 'type' is a soft keyword in 3.12+).",
        exampleCode: `user_count = 10\n_internal_flag = True\n# Invalid: 2nd_item = 5 or class = 'Math'`,
        commonMistakes:
          "Starting variable names with digits, using keywords like for/class, or shadowing built-ins like str = 10 or list = [].",
        bestPractices:
          "Use descriptive snake_case names per PEP 8 and avoid overwriting built-in names.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "2.1",
      },
      {
        code: "2.3",
        name: "Statements and Expressions",
        order: 3,
        summary:
          "Expressions evaluate to a value (2 + 3, len(items)), whereas statements perform actions (x = 5, if/for). Boolean conditions rely on truthiness.",
        exampleCode: `total = 3 * (2 + 1)  # assignment statement with arithmetic expression\nif total:\n    print(total)`,
        commonMistakes:
          "Confusing assignment (=) with equality comparison (==), e.g., writing if x = 0: which raises SyntaxError.",
        bestPractices:
          "Keep one statement per line and use explicit comparisons (==, !=) when clarity helps.",
        difficulty: "Easy",
        estimatedTime: "10 mins",
        prerequisites: "2.2",
      },
      {
        code: "2.4",
        name: "Indentation and Block Structure",
        order: 4,
        summary:
          "Python uses whitespace indentation (4 spaces per level) instead of curly braces to group code blocks after colons (:).",
        exampleCode: `score = 85\nif score >= 50:\n    print("Pass")\n    if score >= 80:\n        print("Distinction")`,
        commonMistakes:
          "Mixing tabs and spaces or forgetting to indent after a colon (:), triggering IndentationError or TabError.",
        bestPractices:
          "Use 4 spaces consistently (PEP 8) and enable whitespace indicators in your editor.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "2.3",
      },
      {
        code: "2.5",
        name: "Comments and Docstrings",
        order: 5,
        summary:
          "Use # for inline comments explaining why, and triple-quoted docstrings (PEP 257) at the top of modules, classes, and functions.",
        exampleCode: `def greet(name):\n    """Return a friendly greeting for the given user name."""\n    return f"Hello, {name}!"`,
        commonMistakes:
          "Writing noisy comments that repeat obvious code or leaving stale commented-out blocks in files.",
        bestPractices:
          "Explain intent ('why') in comments and write clear one-line or multi-line docstrings for public functions.",
        difficulty: "Easy",
        estimatedTime: "10 mins",
        prerequisites: "2.4",
      },
    ],
  },
  {
    name: "3. Names, Values, and Types",
    order: 3,
    summary:
      "Understand Python's object model: how names bind to objects, built-in types, mutability vs immutability, identity (is) vs equality (==), casting, and introspection.",
    learningObjectives:
      "Understand how Python binds names to objects, and how types govern object behavior.",
    prerequisites: "Topics 1–2.",
    subTopics: [
      {
        code: "3.1",
        name: "Names and Binding (Variables, Scope)",
        order: 1,
        summary:
          "Variables in Python are names bound to objects in a namespace—assignment rebinds a label without copying mutable objects.",
        exampleCode: `x = [1, 2, 3]\ny = x        # y points to the same list object\nx.append(4)\nprint(y)     # [1, 2, 3, 4]`,
        commonMistakes:
          "Assuming y = x copies a list or mutating shared references unintentionally across functions.",
        bestPractices:
          "Remember assignment binds names; use .copy() when you need an independent shallow copy of a list or dict.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "2.2",
      },
      {
        code: "3.2",
        name: "Built-in Data Types (None, Numbers, Booleans, Sequences, Mappings)",
        order: 2,
        summary:
          "Every object has an identity, type, and value. Core built-in types include None, int, float, complex, bool, str, bytes, list, tuple, range, dict, and set, plus truthiness rules.",
        exampleCode: `count = 42          # int\nprice = 19.99       # float\nactive = True       # bool (subclass of int)\nnote = None         # NoneType\ntags = ["py", "3.12"]`,
        commonMistakes:
          "Assuming variables have fixed static types or trying to use unhashable types (like lists) as dictionary keys.",
        bestPractices:
          "Pick tuples for fixed records, lists for dynamic ordered data, dicts for key-value lookups, and sets for uniqueness.",
        difficulty: "Easy",
        estimatedTime: "30 mins",
        prerequisites: "3.1",
      },
      {
        code: "3.3",
        name: "Immutability and Mutability",
        order: 3,
        summary:
          "Numbers, strings, tuples, and frozensets are immutable, while lists, dicts, and sets are mutable. Immutable containers can still hold mutable elements.",
        exampleCode: `pair = (1, [2, 3])\npair[1].append(4)\nprint(pair)  # (1, [2, 3, 4])`,
        commonMistakes:
          "Using mutable lists/dicts as default function arguments or sharing aliases accidentally.",
        bestPractices:
          "Use copy.copy() / copy.deepcopy() for independent copies and default to None for mutable function parameters.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "3.2",
      },
      {
        code: "3.4",
        name: "Object Identity and Equality",
        order: 4,
        summary:
          "'is' checks whether two names reference the exact same object in memory (identity), whereas '==' compares values (equality).",
        exampleCode: `a = 1000\nb = 1000\nprint(a == b)     # True (equal values)\nprint(a is None)  # False (canonical None check)`,
        commonMistakes:
          "Using 'is' to compare numbers or strings instead of '==' (CPython interning/caching makes small ints appear misleadingly equal).",
        bestPractices:
          "Always use '==' / '!=' for value equality and reserve 'is' / 'is not' for None and singletons.",
        difficulty: "Medium",
        estimatedTime: "15 mins",
        prerequisites: "3.3",
      },
      {
        code: "3.5",
        name: "Type Conversions and Casting",
        order: 5,
        summary:
          "Convert values explicitly using constructors like int(), float(), str(), bool(), list(), tuple(), and set().",
        exampleCode: `age = int(" 42 ")       # 42 (strips whitespace)\nflag = bool([])         # False (empty list is falsy)\nlabel = str(100)`,
        commonMistakes:
          "Calling int() on non-numeric user input without handling ValueError, or forgetting float precision limits.",
        bestPractices:
          "Validate or wrap user-input conversions in try/except ValueError.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "3.2",
      },
      {
        code: "3.6",
        name: "Type Introspection (type(), isinstance(), dir())",
        order: 6,
        summary:
          "Inspect runtime object types with type() and isinstance() (which supports subclasses and tuples of types), and explore attributes with dir().",
        exampleCode: `items = [1, 2, 3]\nprint(isinstance(items, (list, tuple)))  # True\nprint(type(items))                       # <class 'list'>`,
        commonMistakes:
          "Writing type(x) == list instead of isinstance(x, list), which breaks for subclasses.",
        bestPractices:
          "Prefer isinstance(obj, ExpectedType) for runtime checks.",
        difficulty: "Easy",
        estimatedTime: "10 mins",
        prerequisites: "3.2",
      },
    ],
  },
  {
    name: "4. Operators and Expressions",
    order: 4,
    summary:
      "Perform arithmetic, comparisons, boolean logic, augmented assignments, walrus expressions, membership/identity checks, and understand operator precedence.",
    learningObjectives:
      "Students will evaluate complex expressions accurately and avoid common operator pitfalls.",
    prerequisites: "Topic 3.",
    subTopics: [
      {
        code: "4.1",
        name: "Arithmetic, Comparison, and Boolean Operators",
        order: 1,
        summary:
          "Use +, -, *, /, // (floor division), % (modulo), ** (power), comparisons (<, <=, ==, !=, >=, >), and short-circuit boolean operators (and, or, not).",
        exampleCode: `quotient = 7 // 2   # 3\nremainder = 7 % 2   # 1\nin_range = 10 <= 15 <= 20  # True`,
        commonMistakes:
          "Confusing / (always float) with // (floor division) or forgetting that 'and'/'or' return one of their operands rather than strictly bool.",
        bestPractices:
          "Leverage chained comparisons (0 <= x < 10) for readable range checks.",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "3.2",
      },
      {
        code: "4.2",
        name: "Assignment, Augmented Assignment, and the Walrus Operator (:=)",
        order: 2,
        summary:
          "Combine updates with +=, -=, *=, and assign values inline inside expressions using the walrus operator (:=).",
        exampleCode: `count = 0\ncount += 1\nif (n := len([1, 2, 3])) > 2:\n    print(f"Length is {n}")`,
        commonMistakes:
          "Overusing := in complex expressions where a separate assignment line would be clearer.",
        bestPractices:
          "Use += for clean updates and := sparingly in while-loops or if-checks to avoid repeating calls.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "4.1",
      },
      {
        code: "4.3",
        name: "Bitwise and Shift Operators",
        order: 3,
        summary:
          "Manipulate integer bits with & (AND), | (OR), ^ (XOR), ~ (NOT), << (left shift), and >> (right shift).",
        exampleCode: `READ = 0b01\nWRITE = 0b10\nperms = READ | WRITE\nhas_write = bool(perms & WRITE)`,
        commonMistakes:
          "Using & or | instead of logical 'and' / 'or' in boolean conditions.",
        bestPractices:
          "Use bitwise operators only for flags, masks, and low-level binary protocols.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "4.1",
      },
      {
        code: "4.4",
        name: "Membership (in, not in) and Identity (is, is not) Operators",
        order: 4,
        summary:
          "Test containment with 'in' / 'not in' across sequences, sets, and dict keys, and identity with 'is' / 'is not'.",
        exampleCode: `allowed = {"admin", "editor"}\nif "admin" in allowed:\n    print("Access granted")`,
        commonMistakes:
          "Checking membership in a large list repeatedly (O(n)) instead of converting to a set (O(1)).",
        bestPractices:
          "Use sets for frequent 'in' checks and 'is None' for null checks.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "3.4",
      },
      {
        code: "4.5",
        name: "Operator Precedence and Associativity",
        order: 5,
        summary:
          "Understand evaluation order (** before unary +/-, before */ // %, before + -, before comparisons, before not/and/or).",
        exampleCode: `result = (2 + 3) * 4 ** 2  # 5 * 16 = 80`,
        commonMistakes:
          "Writing -2 ** 2 expecting 4 (Python evaluates -(2 ** 2) = -4) or mixing 'and'/'or' without parentheses.",
        bestPractices:
          "Add parentheses whenever precedence isn't obvious at a glance.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "4.1",
      },
      {
        code: "4.6",
        name: "Common Expression Pitfalls (e.g. chained comparisons)",
        order: 6,
        summary:
          "Spot subtle bugs like (a < b) == True, chained 'is' / 'in' expressions, and floating-point 0.1 + 0.2 rounding.",
        exampleCode: `import math\nprint(math.isclose(0.1 + 0.2, 0.3))  # True`,
        commonMistakes:
          "Comparing floats with == directly instead of math.isclose(), or chaining (False == False in [False]) unexpectedly.",
        bestPractices:
          "Use math.isclose() for floats and keep chained comparisons strictly for ordered ranges.",
        difficulty: "Medium",
        estimatedTime: "15 mins",
        prerequisites: "4.5",
      },
    ],
  },
  {
    name: "5. Control Flow",
    order: 5,
    summary:
      "Direct program execution with conditionals, for/while loops, break/continue/else clauses, Python 3.10+ match statements, and ternary expressions.",
    learningObjectives:
      "Students will implement branching logic and iteration cleanly without infinite loops or off-by-one bugs.",
    prerequisites: "Topics 2–4.",
    subTopics: [
      {
        code: "5.1",
        name: "if, elif, else Statements",
        order: 1,
        summary:
          "Branch execution based on truthy/falsy conditions using if, elif, and else blocks.",
        exampleCode: `temp = 24\nif temp >= 30:\n    print("Hot")\nelif temp >= 18:\n    print("Comfortable")\nelse:\n    print("Cool")`,
        commonMistakes:
          "Ordering overlapping conditions broadly first (making later elif branches unreachable) or nesting too deeply.",
        bestPractices:
          "Check the most specific conditions first and use early returns in functions to keep nesting shallow.",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "4.1",
      },
      {
        code: "5.2",
        name: "Looping: for Loops",
        order: 2,
        summary:
          "Iterate cleanly over sequences, ranges, dictionaries, and any iterable using Python's for-each loop.",
        exampleCode: `for i in range(1, 4):\n    print(f"Step {i}")`,
        commonMistakes:
          "Mutating a list while looping over it directly, or writing range(len(items)) when direct iteration or enumerate() is cleaner.",
        bestPractices:
          "Iterate directly over items (or use enumerate(items) when you need the index).",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "5.1",
      },
      {
        code: "5.3",
        name: "Looping: while Loops",
        order: 3,
        summary:
          "Repeat a block as long as a condition remains true—ideal when the number of iterations isn't known upfront.",
        exampleCode: `attempts = 3\nwhile attempts > 0:\n    print(f"{attempts} tries left")\n    attempts -= 1`,
        commonMistakes:
          "Forgetting to update the loop condition variable inside the body, causing an infinite loop.",
        bestPractices:
          "Ensure every iteration moves toward the exit condition or includes a clear break guard.",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "5.1",
      },
      {
        code: "5.4",
        name: "Loop Control: break, continue, and else Clauses",
        order: 4,
        summary:
          "Exit loops early with break, skip to the next iteration with continue, and run an optional loop 'else' block only when no break occurred.",
        exampleCode: `for n in [2, 4, 6]:\n    if n % 2 != 0:\n        break\nelse:\n    print("All numbers were even")`,
        commonMistakes:
          "Misreading loop 'else' as running when the loop finishes empty—it actually runs whenever 'break' was NOT triggered.",
        bestPractices:
          "Comment loop 'else' clauses briefly or wrap searches in a helper function with early return.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "5.2",
      },
      {
        code: "5.5",
        name: "The match Statement (Structural Pattern Matching, Python 3.10+)",
        order: 5,
        summary:
          "Dispatch on data shapes, tuples, sequences, and literal values cleanly with match / case (Python 3.10+).",
        exampleCode: `command = ["move", 10, 20]\nmatch command:\n    case ["move", x, y]:\n        print(f"Moving to ({x}, {y})")\n    case _:\n        print("Unknown command")`,
        commonMistakes:
          "Forgetting that bare names in a case pattern bind variables rather than matching external variable values.",
        bestPractices:
          "Include a wildcard case _: fallback and use dotted constants if matching named values.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "5.1",
      },
      {
        code: "5.6",
        name: "Conditional Expressions (Ternary operator)",
        order: 6,
        summary:
          "Choose between two values in a single expression using: value_if_true if condition else value_if_false.",
        exampleCode: `status = "Adult" if age >= 18 else "Minor"`,
        commonMistakes:
          "Chaining multiple ternary expressions together, making code hard to read.",
        bestPractices:
          "Use conditional expressions only for short, simple two-way value selections.",
        difficulty: "Easy",
        estimatedTime: "10 mins",
        prerequisites: "5.1",
      },
      {
        code: "5.7",
        name: "Common Logical Errors (Off-by-one, infinite loops)",
        order: 7,
        summary:
          "Recognize and prevent off-by-one boundary errors with range() and slicing, as well as non-terminating loops.",
        exampleCode: `nums = [10, 20, 30]\nfor i in range(len(nums) - 1):  # pairs: (0,1), (1,2)\n    print(nums[i], nums[i + 1])`,
        commonMistakes:
          "Using <= instead of < on indices or forgetting range(a, b) excludes b.",
        bestPractices:
          "Test boundary cases: empty input, 1-element input, and the last element.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "5.2, 5.3",
      },
    ],
  },
  {
    name: "6. Strings and Text Processing",
    order: 6,
    summary:
      "Work with Unicode strings, f-strings, bytes encoding/decoding, core string methods, regular expressions, normalization, and text pitfalls.",
    learningObjectives:
      "Students will manipulate, format, encode, and validate text cleanly in Python 3.",
    prerequisites: "Topic 3.",
    subTopics: [
      {
        code: "6.1",
        name: "String Literals and Unicode (f-strings, bytes)",
        order: 1,
        summary:
          "Write Unicode strings, raw strings (r'...'), multiline strings, byte literals (b'...'), and expressive f-strings (supporting nested expressions in Python 3.12+).",
        exampleCode: `name = "Ada"\nscore = 9.5\nprint(f"{name} scored {score:.1f}/10")`,
        commonMistakes:
          "Mixing str and bytes in concatenation or forgetting raw strings for Windows paths and regex.",
        bestPractices:
          "Prefer f-strings for readable formatting and r'...' for regex patterns.",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "3.2",
      },
      {
        code: "6.2",
        name: "Text Encoding and Decoding (.encode(), .decode())",
        order: 2,
        summary:
          "Convert between human text (str) and raw bytes using .encode('utf-8') and .decode('utf-8').",
        exampleCode: `raw = "café".encode("utf-8")\ntext = raw.decode("utf-8")`,
        commonMistakes:
          "Assuming a byte stream is ASCII or omitting encoding='utf-8' when opening files across platforms.",
        bestPractices:
          "Decode bytes to str at your app's input boundary and encode back to UTF-8 at output boundaries.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "6.1",
      },
      {
        code: "6.3",
        name: "String Methods (split, join, find, format)",
        order: 3,
        summary:
          "Clean, split, join, search, and transform strings using .strip(), .split(), .join(), .replace(), .startswith(), and slicing.",
        exampleCode: `words = "  hello   world  ".split()\nslug = "-".join(words).lower()  # "hello-world"`,
        commonMistakes:
          "Forgetting strings are immutable (calling s.strip() without assigning the returned string) or building strings with + inside big loops.",
        bestPractices:
          "Use ''.join(parts) instead of repeated += in loops, and use .split() with no argument to collapse whitespace.",
        difficulty: "Easy",
        estimatedTime: "25 mins",
        prerequisites: "6.1",
      },
      {
        code: "6.4",
        name: "Regular Expressions (re module basics)",
        order: 4,
        summary:
          "Match, search, extract, and replace text patterns using re.search, re.findall, re.sub, and re.compile.",
        exampleCode: `import re\nclean = re.sub(r"[^a-z0-9-]+", "", "Py-3.12!".lower())`,
        commonMistakes:
          "Using greedy .* when non-greedy .*? is needed, or forgetting r'' raw string prefixes.",
        bestPractices:
          "Prefer built-in string methods for simple tasks; compile reused regexes with re.compile().",
        difficulty: "Medium",
        estimatedTime: "30 mins",
        prerequisites: "6.3",
      },
      {
        code: "6.5",
        name: "Internationalization Concerns (Normalization)",
        order: 5,
        summary:
          "Handle accented Unicode characters and case-insensitive comparisons reliably using unicodedata.normalize and .casefold().",
        exampleCode: `import unicodedata\na = unicodedata.normalize("NFC", "e\\u0301")\nprint(a == "é")  # True`,
        commonMistakes:
          "Using .lower() instead of .casefold() for international text or comparing unnormalized Unicode strings.",
        bestPractices:
          "Normalize external text to NFC and use .casefold() for case-insensitive matching.",
        difficulty: "Hard",
        estimatedTime: "20 mins",
        prerequisites: "6.2",
      },
      {
        code: "6.6",
        name: "Common Mistakes (Mutable default args, invisible characters)",
        order: 6,
        summary:
          "Avoid tricky text bugs such as zero-width spaces, trailing newlines in file lines, and unintended substring replacements.",
        exampleCode: `line = "data\\n".rstrip("\\r\\n")`,
        commonMistakes:
          "Calling .strip('abc') thinking it strips the exact prefix 'abc' instead of any character in {'a','b','c'} (use .removeprefix() / .removesuffix() in Python 3.9+).",
        bestPractices:
          "Use .removeprefix() and .removesuffix() when removing exact affixes.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "6.3",
      },
    ],
  },
  {
    name: "7. Core Collections",
    order: 7,
    summary:
      "Master Python's essential containers—lists, tuples, sets, dictionaries—plus looping idioms, comprehensions, generators, and the iterator protocol.",
    learningObjectives:
      "Students will choose the right collection for a problem and transform data Pythonically.",
    prerequisites: "Topics 3 & 5.",
    subTopics: [
      {
        code: "7.1",
        name: "Lists (creation, indexing, slicing)",
        order: 1,
        summary:
          "Create mutable ordered sequences, access elements via positive/negative indices, slice [start:stop:step], and modify with append/extend/pop/sort.",
        exampleCode: `nums = [10, 20, 30, 40]\nprint(nums[-1], nums[1:3])  # 40 [20, 30]`,
        commonMistakes:
          "Expecting list.sort() or list.append() to return a new list (they mutate in place and return None).",
        bestPractices:
          "Use sorted(items) to get a new sorted list without mutating the original.",
        difficulty: "Easy",
        estimatedTime: "25 mins",
        prerequisites: "3.2",
      },
      {
        code: "7.2",
        name: "Tuples and Namedtuples",
        order: 2,
        summary:
          "Store fixed-length immutable records in tuples, unpack values cleanly, and use collections.namedtuple / typing.NamedTuple for named fields.",
        exampleCode: `from collections import namedtuple\nPoint = namedtuple("Point", ["x", "y"])\np = Point(3, 4)\nx, y = p`,
        commonMistakes:
          "Writing (42) instead of (42,) for a single-element tuple.",
        bestPractices:
          "Use tuples for heterogeneous fixed records and dictionary keys.",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "7.1",
      },
      {
        code: "7.3",
        name: "Sets (and Frozensets)",
        order: 3,
        summary:
          "Maintain unique collections with O(1) membership checks and set math (union |, intersection &, difference -).",
        exampleCode: `a = {1, 2, 3}\nb = {2, 3, 4}\nprint(a & b, a - b)  # {2, 3} {1}`,
        commonMistakes:
          "Writing {} expecting an empty set (that creates an empty dict; use set() instead).",
        bestPractices:
          "Use set() to deduplicate items or speed up repeated membership lookups.",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "3.2",
      },
      {
        code: "7.4",
        name: "Dictionaries (key–value mapping)",
        order: 4,
        summary:
          "Map hashable keys to values with O(1) average lookup, preserving insertion order (guaranteed since Python 3.7+).",
        exampleCode: `counts = {}\nfor word in ["py", "go", "py"]:\n    counts[word] = counts.get(word, 0) + 1`,
        commonMistakes:
          "Accessing d[key] when key might not exist (raises KeyError) instead of d.get(key, default).",
        bestPractices:
          "Use .get(), .setdefault(), or collections.Counter / defaultdict for cleaner counting and grouping.",
        difficulty: "Easy",
        estimatedTime: "25 mins",
        prerequisites: "3.2",
      },
      {
        code: "7.5",
        name: "Looping Techniques over Collections",
        order: 5,
        summary:
          "Combine enumerate(), zip(), reversed(), sorted(), and dict.items() for expressive, bug-free collection loops.",
        exampleCode: `names = ["Ada", "Grace"]\nscores = [98, 99]\nfor idx, (name, score) in enumerate(zip(names, scores), start=1):\n    print(idx, name, score)`,
        commonMistakes:
          "Letting zip() silently stop at the shortest iterable when equal lengths were expected (use zip(..., strict=True) in Python 3.10+).",
        bestPractices:
          "Use .items() for dicts, enumerate() for index+value, and zip(..., strict=True) when pairing equal-length lists.",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "5.2, 7.1, 7.4",
      },
      {
        code: "7.6",
        name: "Comprehensions (list, set, dict) and Generators",
        order: 6,
        summary:
          "Build lists, sets, and dicts concisely with comprehensions, and stream values lazily with generator expressions and yield.",
        exampleCode: `evens = [n for n in range(10) if n % 2 == 0]\nsquare_map = {n: n * n for n in range(5)}`,
        commonMistakes:
          "Nesting 3+ loops inside a single comprehension or using a comprehension purely for side effects like print().",
        bestPractices:
          "Keep comprehensions to 1–2 simple clauses; use generator expressions (...) inside sum()/any()/all() to save memory.",
        difficulty: "Medium",
        estimatedTime: "30 mins",
        prerequisites: "7.1, 7.4, 7.5",
      },
      {
        code: "7.7",
        name: "Iterators and the Iterator Protocol",
        order: 7,
        summary:
          "Understand iterables (__iter__) vs iterators (__next__ / StopIteration) and why iterators exhaust after one pass.",
        exampleCode: `it = iter([10, 20])\nprint(next(it))        # 10\nprint(next(it, None))  # 20`,
        commonMistakes:
          "Trying to loop over an exhausted generator or zip/map object a second time.",
        bestPractices:
          "Convert to list/tuple only if multiple passes or len() are required; otherwise stream lazily.",
        difficulty: "Hard",
        estimatedTime: "25 mins",
        prerequisites: "7.6",
      },
    ],
  },
  {
    name: "8. Functions, Scope, Closures, and Decorators",
    order: 8,
    summary:
      "Design reusable functions with flexible arguments, lambdas, LEGB scope resolution, closures, decorators, and avoid mutable-default pitfalls.",
    learningObjectives:
      "Students will write modular functions, understand closures and LEGB scope, and build simple decorators.",
    prerequisites: "Topics 5 & 7.",
    subTopics: [
      {
        code: "8.1",
        name: "Defining Functions (def, parameters, return)",
        order: 1,
        summary:
          "Encapsulate reusable logic using def, clear parameters, and explicit return statements (functions without return yield None).",
        exampleCode: `def clamp(value, low=0, high=100):\n    return max(low, min(high, value))`,
        commonMistakes:
          "Printing results inside a function instead of returning them, or forgetting a return path.",
        bestPractices:
          "Keep functions single-purpose, return values cleanly, and document inputs/outputs.",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "5.1",
      },
      {
        code: "8.2",
        name: "Function Arguments (positional, keyword, default, varargs)",
        order: 2,
        summary:
          "Accept positional, keyword, default, *args, and **kwargs parameters, plus positional-only (/) and keyword-only (*) separators.",
        exampleCode: `def log_event(event, *tags, level="INFO", **meta):\n    return {"event": event, "tags": tags, "level": level, "meta": meta}`,
        commonMistakes:
          "Passing positional arguments after keyword arguments (SyntaxError) or misordering def parameters.",
        bestPractices:
          "Use keyword-only arguments after * for boolean flags so call sites stay readable.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "8.1",
      },
      {
        code: "8.3",
        name: "Lambda Expressions and Higher-Order Functions",
        order: 3,
        summary:
          "Pass functions as first-class values and write short inline lambdas for sorting keys or callbacks.",
        exampleCode: `students = [{"name": "Ada", "score": 95}, {"name": "Bob", "score": 88}]\nranked = sorted(students, key=lambda s: s["score"], reverse=True)`,
        commonMistakes:
          "Assigning a lambda to a variable (f = lambda x: ...) instead of using a clean def statement.",
        bestPractices:
          "Use lambda only for short one-off expressions (like sorted key=); use def for anything named or multi-step.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "8.1",
      },
      {
        code: "8.4",
        name: "Variable Scope and Name Resolution (LEGB rule)",
        order: 4,
        summary:
          "Trace how Python looks up names in Local → Enclosing → Global → Built-in order, and understand global/nonlocal.",
        exampleCode: `rate = 0.1\ndef apply_tax(amount):\n    return amount * (1 + rate)  # reads global rate`,
        commonMistakes:
          "Rebinding a global variable inside a function without 'global', triggering UnboundLocalError.",
        bestPractices:
          "Pass inputs as parameters and return new values rather than mutating globals.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "3.1, 8.1",
      },
      {
        code: "8.5",
        name: "Closures and Free Variables",
        order: 5,
        summary:
          "Capture variables from an enclosing function scope so an inner function remembers state after the outer function finishes.",
        exampleCode: `def make_multiplier(factor):\n    def multiply(x):\n        return x * factor\n    return multiply`,
        commonMistakes:
          "Modifying an immutable enclosing variable without 'nonlocal'.",
        bestPractices:
          "Use closures for lightweight function factories and callbacks.",
        difficulty: "Hard",
        estimatedTime: "25 mins",
        prerequisites: "8.4",
      },
      {
        code: "8.6",
        name: "Decorators (function wrappers)",
        order: 6,
        summary:
          "Wrap functions cleanly with @decorator syntax and functools.wraps to add timing, logging, caching, or auth checks.",
        exampleCode: `from functools import wraps\ndef trace(fn):\n    @wraps(fn)\n    def wrapper(*args, **kwargs):\n        print("Calling", fn.__name__)\n        return fn(*args, **kwargs)\n    return wrapper`,
        commonMistakes:
          "Forgetting @functools.wraps(fn), which erases the wrapped function's __name__ and docstring.",
        bestPractices:
          "Always apply @wraps(fn) inside custom decorators.",
        difficulty: "Hard",
        estimatedTime: "30 mins",
        prerequisites: "8.2, 8.5",
      },
      {
        code: "8.7",
        name: "Common Pitfalls (mutable defaults, late binding)",
        order: 7,
        summary:
          "Avoid shared mutable default arguments (def f(items=[]):) and late-binding closures inside for-loops.",
        exampleCode: `def add_item(item, bucket=None):\n    if bucket is None:\n        bucket = []\n    bucket.append(item)\n    return bucket`,
        commonMistakes:
          "Using [] or {} as a default parameter value or referencing a loop variable inside a lambda without binding it (lambda x=i: x).",
        bestPractices:
          "Default mutable parameters to None and initialize inside the function body.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "3.3, 8.5",
      },
    ],
  },
  {
    name: "9. Modules, Packages, Imports, and Environments",
    order: 9,
    summary:
      "Organize code into modules and packages, understand sys.path, absolute vs relative imports, and manage project environments cleanly.",
    learningObjectives:
      "Students will structure multi-file Python projects and resolve imports cleanly.",
    prerequisites: "Topics 1 & 8.",
    subTopics: [
      {
        code: "9.1",
        name: "Writing and Importing Modules",
        order: 1,
        summary:
          "Split code across .py files, import selectively, and guard script entry points with if __name__ == '__main__':.",
        exampleCode: `def helper():\n    return "ready"\n\nif __name__ == "__main__":\n    print(helper())`,
        commonMistakes:
          "Running top-level script code unconditionally on import or creating circular imports between two modules.",
        bestPractices:
          "Protect runnable script logic inside if __name__ == '__main__':.",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "8.1",
      },
      {
        code: "9.2",
        name: "Python Package Structure (packages, __init__.py)",
        order: 2,
        summary:
          "Group related modules into package directories with __init__.py (and understand namespace packages).",
        exampleCode: `# mypkg/__init__.py\nfrom .core import run_task\n__all__ = ["run_task"]`,
        commonMistakes:
          "Putting heavy side-effect logic inside __init__.py.",
        bestPractices:
          "Keep __init__.py lightweight and re-export only the public package API.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "9.1",
      },
      {
        code: "9.3",
        name: "The Import System and sys.path",
        order: 3,
        summary:
          "Understand how Python searches sys.modules cache and sys.path directories when importing modules.",
        exampleCode: `import sys\nprint(sys.path[:3])`,
        commonMistakes:
          "Naming a local file random.py or json.py, shadowing the standard library.",
        bestPractices:
          "Never name your scripts after standard library modules.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "9.1",
      },
      {
        code: "9.4",
        name: "Absolute vs Relative Imports",
        order: 4,
        summary:
          "Import modules via full package paths (from mypkg.utils import parse) or intra-package dots (from .utils import parse).",
        exampleCode: `# Run package as module: python -m mypkg.cli\nfrom mypkg.utils import clean_text`,
        commonMistakes:
          "Running a submodule directly as a script when it uses relative imports (ImportError).",
        bestPractices:
          "Prefer explicit absolute imports and execute package entrypoints with python -m.",
        difficulty: "Medium",
        estimatedTime: "15 mins",
        prerequisites: "9.2",
      },
      {
        code: "9.5",
        name: "Creating and Using Virtual Environments (venv)",
        order: 5,
        summary:
          "Isolate project interpreters and packages per repository with python -m venv.",
        exampleCode: `python -m venv .venv\n# Windows: .venv\\Scripts\\activate`,
        commonMistakes:
          "Committing the .venv folder into Git.",
        bestPractices:
          "Keep .venv outside source control via .gitignore.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "1.3",
      },
      {
        code: "9.6",
        name: "Installing Packages with pip",
        order: 6,
        summary:
          "Install, upgrade, and inspect PyPI dependencies safely inside an active virtual environment.",
        exampleCode: `python -m pip install -r requirements.txt`,
        commonMistakes:
          "Running bare pip instead of python -m pip, which can target a different Python installation.",
        bestPractices:
          "Always invoke python -m pip inside your activated venv.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "9.5",
      },
      {
        code: "9.7",
        name: "Best Practices (requirements files, .gitignore venv)",
        order: 7,
        summary:
          "Maintain reproducible environments with pinned requirements files, pyproject.toml, and clean .gitignore rules.",
        exampleCode: `python -m pip freeze > requirements.txt`,
        commonMistakes:
          "Forgetting to update requirements after adding a new dependency.",
        bestPractices:
          "Separate direct app dependencies from dev/test dependencies.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "9.6",
      },
    ],
  },
  {
    name: "10. Exceptions and Debugging",
    order: 10,
    summary:
      "Handle runtime errors cleanly with try/except/else/finally, custom exceptions, stack traces, pdb, and structured logging.",
    learningObjectives:
      "Students will write resilient error-handling code and diagnose failures systematically.",
    prerequisites: "Topics 5 & 8.",
    subTopics: [
      {
        code: "10.1",
        name: "Exception Types and the Exception Hierarchy",
        order: 1,
        summary:
          "Understand BaseException vs Exception and common built-in exceptions (ValueError, TypeError, KeyError, IndexError, FileNotFoundError).",
        exampleCode: `# Catch specific Exception subclasses, never BaseException\ntry:\n    num = int("abc")\nexcept ValueError as err:\n    print("Invalid number:", err)`,
        commonMistakes:
          "Catching BaseException, which accidentally swallows KeyboardInterrupt and SystemExit.",
        bestPractices:
          "Catch the narrowest relevant Exception subclass.",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "3.5",
      },
      {
        code: "10.2",
        name: "Raising and Catching Exceptions (try/except/finally)",
        order: 2,
        summary:
          "Use try/except/else/finally blocks to recover from failures, raise descriptive exceptions, and guarantee cleanup.",
        exampleCode: `def divide(a, b):\n    if b == 0:\n        raise ValueError("Divisor cannot be zero")\n    return a / b`,
        commonMistakes:
          "Using bare except: that hides bugs or writing huge try blocks that mask unrelated errors.",
        bestPractices:
          "Keep try blocks small and raise ValueError/TypeError with clear messages on invalid inputs.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "10.1",
      },
      {
        code: "10.3",
        name: "Custom Exception Classes",
        order: 3,
        summary:
          "Define domain-specific exception classes inheriting from Exception for clear error boundaries.",
        exampleCode: `class ConfigError(Exception):\n    """Raised when a configuration entry is invalid."""`,
        commonMistakes:
          "Inheriting from BaseException instead of Exception.",
        bestPractices:
          "Create a base app Exception class and small specific subclasses when callers need to distinguish failures.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "10.2",
      },
      {
        code: "10.4",
        name: "Debugging Strategies (print debugging, pdb)",
        order: 4,
        summary:
          "Isolate bugs with binary-search logging, f'{var=}' debug prints, and interactive pdb inspection.",
        exampleCode: `x = 42\nprint(f"{x=}")  # x=42`,
        commonMistakes:
          "Guessing and changing multiple lines at once without reproducing the minimal failing case.",
        bestPractices:
          "Reproduce with a tiny test case first, then inspect inputs and assumptions.",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "1.5",
      },
      {
        code: "10.5",
        name: "Common Errors (SyntaxError, TypeError, NameError, IndexError)",
        order: 5,
        summary:
          "Read Python tracebacks from bottom to top to pinpoint SyntaxError, NameError, TypeError, KeyError, and IndexError quickly.",
        exampleCode: `# Traceback shows exact file, line, and error type at the bottom`,
        commonMistakes:
          "Only reading the top of a traceback instead of the final error line and innermost call.",
        bestPractices:
          "Read tracebacks bottom-up to locate your own code frame immediately.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "10.1",
      },
      {
        code: "10.6",
        name: "Logging vs Printing (using logging module)",
        order: 6,
        summary:
          "Use Python's logging module instead of print() for configurable severity levels, timestamps, and log destinations.",
        exampleCode: `import logging\nlogging.basicConfig(level=logging.INFO)\nlogging.warning("Retrying request")`,
        commonMistakes:
          "Using print() everywhere in libraries or formatting log strings eagerly instead of using %s placeholders.",
        bestPractices:
          "Use logging.getLogger(__name__) in reusable modules.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "10.4",
      },
      {
        code: "10.7",
        name: "Debugging Tools (breakpoints, stack traces)",
        order: 7,
        summary:
          "Use traceback.format_exc(), conditional IDE breakpoints, and call-stack inspection to diagnose tricky failures.",
        exampleCode: `import traceback\ntry:\n    1 / 0\nexcept ZeroDivisionError:\n    err_text = traceback.format_exc()`,
        commonMistakes:
          "Logging str(err) without stack trace context when debugging production issues.",
        bestPractices:
          "Use logging.exception(...) inside except blocks to capture the full traceback automatically.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "10.5, 10.6",
      },
    ],
  },
  {
    name: "11. Files, Paths, and Data Formats",
    order: 11,
    summary:
      "Read and write files safely with context managers, manipulate cross-platform paths with pathlib, and serialize JSON, CSV, and config files.",
    learningObjectives:
      "Students will perform safe file I/O and parse/serialize structured data formats.",
    prerequisites: "Topics 6 & 10.",
    subTopics: [
      {
        code: "11.1",
        name: "File I/O (open, context managers, text vs binary)",
        order: 1,
        summary:
          "Open text ('r'/'w'/'a') and binary ('rb'/'wb') files safely using 'with open(..., encoding=\"utf-8\") as f:' so handles always close.",
        exampleCode: `with open("notes.txt", "w", encoding="utf-8") as f:\n    f.write("Hello file!\\n")`,
        commonMistakes:
          "Forgetting 'with' (leaking file handles) or omitting encoding='utf-8'.",
        bestPractices:
          "Always use 'with open(..., encoding=\"utf-8\")' for text files.",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "6.2, 10.2",
      },
      {
        code: "11.2",
        name: "Working with Paths (pathlib, os.path)",
        order: 2,
        summary:
          "Build, resolve, and inspect file paths cleanly across Windows/macOS/Linux using pathlib.Path.",
        exampleCode: `from pathlib import Path\np = Path("data") / "users.json"\nprint(p.suffix, p.exists())`,
        commonMistakes:
          "Hardcoding '/' or '\\\\' string concatenation for paths.",
        bestPractices:
          "Prefer pathlib.Path over raw os.path string manipulation.",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "11.1",
      },
      {
        code: "11.3",
        name: "Serialization Formats: JSON, CSV, XML, Pickle",
        order: 3,
        summary:
          "Compare portable text formats (JSON, CSV, XML) against Python-specific binary serialization (pickle).",
        exampleCode: `# JSON for APIs/configs; CSV for tabular sheets; avoid untrusted pickle`,
        commonMistakes:
          "Using pickle for untrusted external data (remote code execution risk).",
        bestPractices:
          "Use JSON for structured configs/APIs and CSV for spreadsheets.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "11.1",
      },
      {
        code: "11.4",
        name: "Using the json and pickle Modules",
        order: 4,
        summary:
          "Load and dump Python dicts/lists with json.loads/dumps and json.load/dump cleanly.",
        exampleCode: `import json\npayload = json.dumps({"skill": "Python", "score": 10})\ndata = json.loads(payload)`,
        commonMistakes:
          "Trying to serialize sets or custom objects directly with json.dumps() without converting them first.",
        bestPractices:
          "Use indent=2 for human-readable JSON files and never unpickle untrusted bytes.",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "7.4, 11.3",
      },
      {
        code: "11.5",
        name: "CSV and Config Files (csv, configparser)",
        order: 5,
        summary:
          "Read and write tabular data with csv.DictReader/DictWriter (using newline='') and INI configs with configparser.",
        exampleCode: `import csv\nwith open("data.csv", newline="", encoding="utf-8") as f:\n    rows = list(csv.DictReader(f))`,
        commonMistakes:
          "Splitting CSV lines manually with line.split(',') (breaks on quoted commas) or forgetting newline='' on Windows.",
        bestPractices:
          "Always use the csv module with newline='' and encoding='utf-8'.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "11.1",
      },
      {
        code: "11.6",
        name: "Error Handling in I/O (file not found, permissions)",
        order: 6,
        summary:
          "Handle FileNotFoundError, PermissionError, and UnicodeDecodeError gracefully when reading external files.",
        exampleCode: `from pathlib import Path\ntry:\n    text = Path("missing.txt").read_text(encoding="utf-8")\nexcept FileNotFoundError:\n    text = ""`,
        commonMistakes:
          "Checking if file.exists() and assuming open() cannot still fail (race condition / permission error).",
        bestPractices:
          "Use EAFP (try/except OSError) around file reads and writes.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "10.2, 11.2",
      },
    ],
  },
  {
    name: "12. Object-Oriented Programming (OOP)",
    order: 12,
    summary:
      "Model real-world entities with classes, __init__, methods, inheritance, dunder methods, @dataclass, encapsulation conventions, and duck typing/Protocols.",
    learningObjectives:
      "Students will design clean class hierarchies using encapsulation, inheritance, dataclasses, and protocols.",
    prerequisites: "Topics 8 & 10.",
    subTopics: [
      {
        code: "12.1",
        name: "Classes and Instances (class, __init__)",
        order: 1,
        summary:
          "Define blueprints with 'class' and initialize per-instance state in '__init__(self, ...)'.",
        exampleCode: `class Wallet:\n    def __init__(self, balance=0):\n        self.balance = balance`,
        commonMistakes:
          "Putting mutable attributes on the class body instead of inside __init__ (shared across all instances).",
        bestPractices:
          "Initialize instance-specific attributes inside __init__ and validate invariants early.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "8.1",
      },
      {
        code: "12.2",
        name: "Attributes, Methods, and self",
        order: 2,
        summary:
          "Distinguish instance methods (self), @classmethod (cls), @staticmethod, and @property computed attributes.",
        exampleCode: `class Circle:\n    def __init__(self, r):\n        self.r = r\n    @property\n    def area(self):\n        return 3.14159 * self.r ** 2`,
        commonMistakes:
          "Forgetting 'self' as the first parameter of an instance method.",
        bestPractices:
          "Use @property for computed attributes or validation without breaking simple attribute access.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "12.1",
      },
      {
        code: "12.3",
        name: "Inheritance and Method Overriding",
        order: 3,
        summary:
          "Extend base classes, override behavior, and delegate cleanly to parent methods with super().",
        exampleCode: `class Animal:\n    def speak(self):\n        return "..."\nclass Dog(Animal):\n    def speak(self):\n        return "Woof!"`,
        commonMistakes:
          "Using deep inheritance hierarchies where composition (has-a) is simpler and more flexible.",
        bestPractices:
          "Prefer composition over inheritance; call super().__init__() when extending __init__.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "12.2",
      },
      {
        code: "12.4",
        name: "Special Methods (__str__, __repr__, __eq__, etc.)",
        order: 4,
        summary:
          "Customize printing, debugging, equality, and length/indexing with dunder methods (__repr__, __str__, __eq__, __len__).",
        exampleCode: `class Point:\n    def __init__(self, x, y): self.x, self.y = x, y\n    def __repr__(self): return f"Point({self.x}, {self.y})"`,
        commonMistakes:
          "Implementing __eq__ without handling non-matching types (should return NotImplemented).",
        bestPractices:
          "Always implement a clear __repr__ for easier debugging.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "12.2",
      },
      {
        code: "12.5",
        name: "Encapsulation and Visibility (conventions)",
        order: 5,
        summary:
          "Signal internal attributes with a single underscore (_attr) and avoid accidental subclass clashes with double underscore (__attr).",
        exampleCode: `class Account:\n    def __init__(self):\n        self._ledger = []  # internal convention`,
        commonMistakes:
          "Assuming _attr is strictly private at runtime (it's a social convention in Python).",
        bestPractices:
          "Use single underscore _ for internal helpers/fields and expose clean public methods.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "12.2",
      },
      {
        code: "12.6",
        name: "Data Classes (@dataclass) and NamedTuples",
        order: 6,
        summary:
          "Eliminate boilerplate __init__, __repr__, and __eq__ on data-holding classes with @dataclass.",
        exampleCode: `from dataclasses import dataclass, field\n@dataclass\nclass Task:\n    title: str\n    tags: list[str] = field(default_factory=list)`,
        commonMistakes:
          "Setting a bare list default on a dataclass field instead of field(default_factory=list).",
        bestPractices:
          "Use @dataclass(frozen=True) for immutable value objects.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "12.1, 12.4",
      },
      {
        code: "12.7",
        name: "Protocols and Duck Typing (no strict interfaces)",
        order: 7,
        summary:
          "Write flexible polymorphic code based on behavior ('if it walks like a duck...') and type-check it with typing.Protocol.",
        exampleCode: `from typing import Protocol\nclass Drawable(Protocol):\n    def draw(self) -> str: ...`,
        commonMistakes:
          "Over-checking isinstance() against concrete classes when any compatible object would work.",
        bestPractices:
          "Accept structural Protocols or standard ABCs (Sequence, Mapping) instead of rigid concrete types.",
        difficulty: "Hard",
        estimatedTime: "25 mins",
        prerequisites: "12.3, 13.2",
      },
    ],
  },
  {
    name: "13. Typing and Static Analysis",
    order: 13,
    summary:
      "Add PEP 484 type hints, use modern Python 3.12 generics/unions, and catch bugs early with mypy or Pyright.",
    learningObjectives:
      "Students will annotate Python code clearly and leverage static type checkers.",
    prerequisites: "Topics 8 & 12.",
    subTopics: [
      {
        code: "13.1",
        name: "Dynamic Typing vs Type Hints (PEP 484)",
        order: 1,
        summary:
          "Understand that Python remains dynamically typed at runtime while type hints document and verify contracts statically.",
        exampleCode: `def double(n: int) -> int:\n    return n * 2`,
        commonMistakes:
          "Expecting type annotations to automatically raise TypeError at runtime.",
        bestPractices:
          "Use type hints on public functions and complex data structures to clarify contracts.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "8.1",
      },
      {
        code: "13.2",
        name: "Annotating Functions and Variables (typing module)",
        order: 2,
        summary:
          "Annotate parameters, return types, and variables cleanly using Python 3.9+ built-in generics (list[str], dict[str, int]).",
        exampleCode: `def index_words(words: list[str]) -> dict[str, int]:\n    return {w: len(w) for w in words}`,
        commonMistakes:
          "Using deprecated typing.List / typing.Dict when targeting Python 3.12.",
        bestPractices:
          "Use built-in lowercase list[T], dict[K, V], set[T], and X | Y in modern Python.",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "13.1",
      },
      {
        code: "13.3",
        name: "Common Type Hints (List, Dict, Union, Optional)",
        order: 3,
        summary:
          "Express nullable values (str | None / Optional[str]), unions (int | float), Callables, and Literals.",
        exampleCode: `def find_user(uid: int) -> str | None:\n    return "Ada" if uid == 1 else None`,
        commonMistakes:
          "Returning None when a function is annotated -> str instead of -> str | None.",
        bestPractices:
          "Handle None branches explicitly so static checkers narrow types cleanly.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "13.2",
      },
      {
        code: "13.4",
        name: "Static Type Checkers (mypy, Pyright)",
        order: 4,
        summary:
          "Run mypy or Pyright locally and in CI to detect mismatched types and unhandled None values before runtime.",
        exampleCode: `python -m pip install mypy\nmypy src/`,
        commonMistakes:
          "Ignoring static checker warnings by sprinkling # type: ignore everywhere.",
        bestPractices:
          "Narrow types with isinstance() or 'is not None' guards.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "13.3",
      },
      {
        code: "13.5",
        name: "Generics and TypeVar",
        order: 5,
        summary:
          "Write reusable type-safe functions and containers using TypeVar or Python 3.12 PEP 695 bracket syntax (def first[T](items: list[T]) -> T).",
        exampleCode: `def first_or_none[T](items: list[T]) -> T | None:\n    return items[0] if items else None`,
        commonMistakes:
          "Overusing Any, which disables type checking completely.",
        bestPractices:
          "Use generic type parameters when input and output types correlate.",
        difficulty: "Hard",
        estimatedTime: "25 mins",
        prerequisites: "13.4",
      },
      {
        code: "13.6",
        name: "Gradual Typing Best Practices",
        order: 6,
        summary:
          "Adopt typing incrementally in existing projects, starting at module boundaries and public APIs.",
        exampleCode: `# Annotate public entrypoints first, then tighten strictness gradually`,
        commonMistakes:
          "Trying to annotate every internal script variable on day one and fighting dynamic JSON shapes.",
        bestPractices:
          "Use TypedDict or dataclasses for structured JSON payloads.",
        difficulty: "Medium",
        estimatedTime: "15 mins",
        prerequisites: "13.4",
      },
    ],
  },
  {
    name: "14. Testing and Test Design",
    order: 14,
    summary:
      "Write reliable automated tests with unittest and pytest, design edge-case tests, measure coverage, and isolate dependencies with mocks.",
    learningObjectives:
      "Students will verify code behavior with unit tests, fixtures, parametrization, and mocks.",
    prerequisites: "Topics 8, 10, & 12.",
    subTopics: [
      {
        code: "14.1",
        name: "Importance of Testing, Test-Driven Development",
        order: 1,
        summary:
          "Prevent regressions and clarify requirements by writing repeatable automated tests (red-green-refactor TDD).",
        exampleCode: `# Arrange -> Act -> Assert pattern in every unit test`,
        commonMistakes:
          "Testing only the happy path manually in a REPL.",
        bestPractices:
          "Keep tests deterministic, fast, and independent of each other.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "8.1",
      },
      {
        code: "14.2",
        name: "unittest Basics (TestCase, assertions)",
        order: 2,
        summary:
          "Use Python's built-in unittest module with TestCase subclasses, assertEqual, and assertRaises.",
        exampleCode: `import unittest\nclass TestMath(unittest.TestCase):\n    def test_add(self):\n        self.assertEqual(2 + 2, 4)`,
        commonMistakes:
          "Putting test files without the test_ prefix so discovery skips them.",
        bestPractices:
          "Name test files test_*.py and run python -m unittest discover.",
        difficulty: "Easy",
        estimatedTime: "25 mins",
        prerequisites: "12.3, 14.1",
      },
      {
        code: "14.3",
        name: "pytest Framework (fixtures, parametrization)",
        order: 3,
        summary:
          "Write concise tests with plain assert statements, reusable @pytest.fixture setup, and @pytest.mark.parametrize.",
        exampleCode: `import pytest\n@pytest.mark.parametrize("n,expected", [(0, 0), (3, 9)])\ndef test_square(n, expected):\n    assert n * n == expected`,
        commonMistakes:
          "Mutating shared module-level state across tests instead of using fresh fixtures.",
        bestPractices:
          "Use parametrize to cover normal, boundary, and error cases cleanly.",
        difficulty: "Medium",
        estimatedTime: "30 mins",
        prerequisites: "14.1",
      },
      {
        code: "14.4",
        name: "Test Organization and Coverage",
        order: 4,
        summary:
          "Structure a tests/ directory mirroring src/ and measure line/branch coverage with coverage.py / pytest-cov.",
        exampleCode: `pytest --cov=src --cov-report=term-missing`,
        commonMistakes:
          "Chasing 100% coverage with trivial assertions that don't actually verify behavior.",
        bestPractices:
          "Test critical branches, error paths, and edge cases meaningfully.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "14.3",
      },
      {
        code: "14.5",
        name: "Edge Cases and Fuzzing",
        order: 5,
        summary:
          "Systematically probe empty inputs, None, negative numbers, duplicates, Unicode, and property-based testing (Hypothesis).",
        exampleCode: `# Always test: [], [1], negative values, duplicates, whitespace`,
        commonMistakes:
          "Forgetting empty-input or single-element cases.",
        bestPractices:
          "Write an explicit edge-case test for every boundary in your specification.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "14.3",
      },
      {
        code: "14.6",
        name: "Writing Effective Test Cases and Mocks",
        order: 6,
        summary:
          "Replace slow network/database calls in unit tests using unittest.mock (patch, MagicMock) or dependency injection.",
        exampleCode: `from unittest.mock import patch\nwith patch("time.time", return_value=1000.0):\n    pass`,
        commonMistakes:
          "Mocking the wrong import path (patch where it is looked up, not where it is defined) or over-mocking.",
        bestPractices:
          "Prefer pure functions and dependency injection so minimal mocking is needed.",
        difficulty: "Hard",
        estimatedTime: "25 mins",
        prerequisites: "14.3",
      },
    ],
  },
  {
    name: "15. Logging and Observability",
    order: 15,
    summary:
      "Instrument Python applications with structured logging, proper log levels, telemetry concepts, and production vs debug configurations.",
    learningObjectives:
      "Students will configure structured logging and distinguish logging, assertions, and exceptions.",
    prerequisites: "Topic 10.",
    subTopics: [
      {
        code: "15.1",
        name: "The logging Module (loggers, handlers, formatters)",
        order: 1,
        summary:
          "Configure modular loggers, stream/file handlers, and clean formatters.",
        exampleCode: `import logging\nlogger = logging.getLogger(__name__)\nlogger.info("Service started on port %s", 8000)`,
        commonMistakes:
          "Configuring root handlers inside reusable library packages.",
        bestPractices:
          "Libraries create getLogger(__name__); applications configure handlers at startup.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "10.6",
      },
      {
        code: "15.2",
        name: "Log Levels and Best Practices",
        order: 2,
        summary:
          "Choose DEBUG, INFO, WARNING, ERROR, and CRITICAL accurately so production logs stay actionable.",
        exampleCode: `logger.debug("Cache miss for %s", key)\nlogger.error("Failed to connect to DB")`,
        commonMistakes:
          "Logging sensitive secrets, tokens, or passwords in plain text.",
        bestPractices:
          "Never log credentials or PII; use lazy %-formatting in logger calls.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "15.1",
      },
      {
        code: "15.3",
        name: "Collecting Telemetry (tracing, metrics)",
        order: 3,
        summary:
          "Complement logs with latency timings, counters, and request/trace correlation IDs.",
        exampleCode: `import time\nstart = time.perf_counter()\n# work...\nelapsed_ms = (time.perf_counter() - start) * 1000`,
        commonMistakes:
          "Using wall-clock time.time() instead of monotonic time.perf_counter() for durations.",
        bestPractices:
          "Measure durations with time.perf_counter() and include request IDs in logs.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "15.2",
      },
      {
        code: "15.4",
        name: "Assertions vs Logging vs Exceptions",
        order: 4,
        summary:
          "Use 'assert' only for internal developer invariants, exceptions for recoverable/input errors, and logging for operational events.",
        exampleCode: `if amount <= 0:\n    raise ValueError("amount must be positive")`,
        commonMistakes:
          "Using 'assert' to validate user input (assertions can be stripped with python -O).",
        bestPractices:
          "Validate external inputs with if + raise, never with assert.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "10.2, 15.2",
      },
      {
        code: "15.5",
        name: "Debug vs Production Settings",
        order: 5,
        summary:
          "Switch log levels, verbosity, and JSON log formatting via environment variables.",
        exampleCode: `import os, logging\nlevel = os.getenv("LOG_LEVEL", "INFO")\nlogging.basicConfig(level=level)`,
        commonMistakes:
          "Leaving DEBUG logging enabled in high-traffic production services.",
        bestPractices:
          "Default production log level to INFO or WARNING.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "15.1",
      },
    ],
  },
  {
    name: "16. Standard Library Overview",
    order: 16,
    summary:
      "Leverage Python's 'Batteries Included' standard library: itertools, functools, collections, datetime, math, and random.",
    learningObjectives:
      "Students will solve common tasks with standard library tools instead of reinventing wheels.",
    prerequisites: "Topics 7 & 8.",
    subTopics: [
      {
        code: "16.1",
        name: "“Batteries Included” Philosophy",
        order: 1,
        summary:
          "Understand Python's built-in standard library breadth for text, dates, math, files, networking, and testing.",
        exampleCode: `import math, statistics\nprint(statistics.mean([10, 20, 30]))`,
        commonMistakes:
          "Installing external packages for tasks already handled cleanly in the standard library.",
        bestPractices:
          "Check the Python standard library before adding third-party dependencies.",
        difficulty: "Easy",
        estimatedTime: "10 mins",
        prerequisites: "9.1",
      },
      {
        code: "16.2",
        name: "Key Modules (datetime, collections, itertools, math, random, etc.)",
        order: 2,
        summary:
          "Survey everyday standard library modules including math, random, secrets, statistics, pathlib, and json.",
        exampleCode: `import random\nwinner = random.choice(["Ada", "Grace", "Guido"])`,
        commonMistakes:
          "Using random instead of secrets for security tokens or passwords.",
        bestPractices:
          "Use random for simulations/games and secrets for cryptographic tokens.",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "16.1",
      },
      {
        code: "16.3",
        name: "The itertools Module (infinite iterators, combinatorics)",
        order: 3,
        summary:
          "Build memory-efficient iteration pipelines with chain, islice, groupby, batched (3.12+), product, and combinations.",
        exampleCode: `from itertools import batched\nprint(list(batched([1, 2, 3, 4, 5], 2)))  # [(1, 2), (3, 4), (5,)]`,
        commonMistakes:
          "Calling itertools.groupby without sorting the input by the same key first.",
        bestPractices:
          "Use itertools.batched() in Python 3.12+ for clean chunking.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "7.7",
      },
      {
        code: "16.4",
        name: "The functools Module (partial, reduce, caching)",
        order: 4,
        summary:
          "Pre-bind arguments with partial(), memoize pure functions with @lru_cache / @cache, and preserve metadata with @wraps.",
        exampleCode: `from functools import cache\n@cache\ndef fib(n):\n    return n if n < 2 else fib(n - 1) + fib(n - 2)`,
        commonMistakes:
          "Applying @cache to functions taking unhashable arguments like lists or dicts.",
        bestPractices:
          "Use @lru_cache(maxsize=...) on bounded recursive or expensive pure lookups.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "8.3, 8.6",
      },
      {
        code: "16.5",
        name: "The collections Module (deque, Counter, defaultdict)",
        order: 5,
        summary:
          "Use Counter for frequency counting, defaultdict for grouping, and deque for fast O(1) queues.",
        exampleCode: `from collections import Counter\ncounts = Counter("banana")\nprint(counts.most_common(2))`,
        commonMistakes:
          "Reading a missing key from defaultdict inadvertently inserts a default entry.",
        bestPractices:
          "Prefer Counter over manual frequency-counting loops.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "7.4",
      },
      {
        code: "16.6",
        name: "Time and Date (datetime, time), Calendar",
        order: 6,
        summary:
          "Parse, format, and compute differences on timezone-aware dates and times using datetime, timedelta, and zoneinfo.",
        exampleCode: `from datetime import datetime, timezone, timedelta\nnow = datetime.now(timezone.utc)\ntomorrow = now + timedelta(days=1)`,
        commonMistakes:
          "Mixing naive and timezone-aware datetimes or calling deprecated datetime.utcnow().",
        bestPractices:
          "Use timezone-aware datetime.now(timezone.utc) and ISO-8601 strings (.isoformat()).",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "16.2",
      },
      {
        code: "16.7",
        name: "Virtual Environments and Package Index",
        order: 7,
        summary:
          "Tie standard library usage together with PyPI package selection and isolated environments.",
        exampleCode: `python -m pip show requests`,
        commonMistakes:
          "Installing unmaintained packages without checking PyPI status.",
        bestPractices:
          "Audit package popularity, license, and Python 3.12 compatibility before installing.",
        difficulty: "Easy",
        estimatedTime: "10 mins",
        prerequisites: "1.3",
      },
    ],
  },
  {
    name: "17. Algorithms and Data Structures",
    order: 17,
    summary:
      "Analyze Big-O complexity, implement searching/sorting, understand Timsort, stacks, queues, heaps, bisect, and represent trees/graphs.",
    learningObjectives:
      "Students will choose efficient algorithms and data structures using Big-O analysis.",
    prerequisites: "Topics 7 & 16.",
    subTopics: [
      {
        code: "17.1",
        name: "Time and Space Complexity (Big O Notation)",
        order: 1,
        summary:
          "Measure how runtime and memory scale with input size N: O(1), O(log n), O(n), O(n log n), and O(n^2).",
        exampleCode: `# O(1) dict lookup vs O(n) list scan`,
        commonMistakes:
          "Writing hidden O(n^2) loops via 'item in some_list' inside a for-loop.",
        bestPractices:
          "Replace nested linear membership checks with a set or dict lookup.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "7.1, 7.4",
      },
      {
        code: "17.2",
        name: "Common Algorithms (sorting, searching)",
        order: 2,
        summary:
          "Understand linear search, binary search, two-pointer scans, sliding windows, and divide-and-conquer sorting.",
        exampleCode: `def binary_search(nums, target):\n    lo, hi = 0, len(nums) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if nums[mid] == target: return mid\n        if nums[mid] < target: lo = mid + 1\n        else: hi = mid - 1\n    return -1`,
        commonMistakes:
          "Applying binary search to an unsorted list or misupdating lo/hi causing infinite loops.",
        bestPractices:
          "Verify sorted preconditions before binary search and test empty/1-element inputs.",
        difficulty: "Medium",
        estimatedTime: "35 mins",
        prerequisites: "5.3, 17.1",
      },
      {
        code: "17.3",
        name: "Python Sorting (Timsort, O(n log n) guarantees)",
        order: 3,
        summary:
          "Use Python's stable O(n log n) Timsort via sorted(iterable, key=..., reverse=...) and list.sort().",
        exampleCode: `words = ["pear", "fig", "apple"]\nprint(sorted(words, key=len))  # ['fig', 'pear', 'apple']`,
        commonMistakes:
          "Re-implementing bubble sort manually in production code instead of using sorted().",
        bestPractices:
          "Leverage Timsort's stability and tuple keys: key=lambda x: (-x.score, x.name).",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "8.3, 17.1",
      },
      {
        code: "17.4",
        name: "Data Structures in Python (arrays, linked lists concept, stacks, queues)",
        order: 4,
        summary:
          "Model stacks (LIFO via list append/pop) and queues (FIFO via collections.deque) cleanly.",
        exampleCode: `stack = []\nstack.append("a")\ntop = stack.pop()`,
        commonMistakes:
          "Using list.pop(0) as a FIFO queue (O(n) shift) instead of deque.popleft() (O(1)).",
        bestPractices:
          "Use list for stacks and collections.deque for queues.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "7.1, 16.5",
      },
      {
        code: "17.5",
        name: "Collections from collections (deque, heapq, bisect)",
        order: 5,
        summary:
          "Use deque for double-ended queues, heapq for min-heaps / top-K priority queues, and bisect for sorted insertion/search.",
        exampleCode: `import heapq\nnums = [5, 1, 9, 3]\nprint(heapq.nsmallest(2, nums))  # [1, 3]`,
        commonMistakes:
          "Expecting heapq to be a max-heap (negate numbers for max-heap behavior).",
        bestPractices:
          "Use heapq for streaming top-K problems instead of re-sorting on every push.",
        difficulty: "Hard",
        estimatedTime: "30 mins",
        prerequisites: "16.5, 17.2",
      },
      {
        code: "17.6",
        name: "Graphs and Trees (using dicts, lists)",
        order: 6,
        summary:
          "Represent adjacency lists with dict[node, list[neighbor]] and traverse using BFS (deque) and DFS (recursion/stack).",
        exampleCode: `graph = {"A": ["B", "C"], "B": ["D"], "C": [], "D": []}`,
        commonMistakes:
          "Forgetting a 'visited' set during graph traversal, causing infinite loops on cycles.",
        bestPractices:
          "Track visited nodes right when enqueuing in BFS to avoid duplicate work.",
        difficulty: "Hard",
        estimatedTime: "40 mins",
        prerequisites: "7.3, 7.4, 17.4",
      },
      {
        code: "17.7",
        name: "Practical Complexity (when Python overhead matters)",
        order: 7,
        summary:
          "Understand Python object overhead, C-level built-ins (sum, any, all, min, max), and when constant factors matter.",
        exampleCode: `total = sum(x * x for x in range(1000))`,
        commonMistakes:
          "Prematurely micro-optimizing readable code before measuring.",
        bestPractices:
          "Write clean O(n) / O(n log n) algorithms first and lean on C-implemented built-ins.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "17.1",
      },
    ],
  },
  {
    name: "18. Complexity and Performance",
    order: 18,
    summary:
      "Measure bottlenecks with timeit and cProfile, reduce memory overhead with __slots__, and optimize hot loops cleanly.",
    learningObjectives:
      "Students will benchmark, profile, and optimize Python code systematically.",
    prerequisites: "Topic 17.",
    subTopics: [
      {
        code: "18.1",
        name: "Benchmarking and Profiling (timeit, cProfile)",
        order: 1,
        summary:
          "Benchmark micro-snippets with timeit and find real hot spots with cProfile / pstats.",
        exampleCode: `import timeit\nprint(timeit.timeit("sum(range(100))", number=1000))`,
        commonMistakes:
          "Guessing where code is slow without profiling first.",
        bestPractices:
          "Always measure before and after any performance optimization.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "17.1",
      },
      {
        code: "18.2",
        name: "Algorithmic Complexity Trade-offs",
        order: 2,
        summary:
          "Balance time vs memory (caching/indexing with dicts vs streaming with generators).",
        exampleCode: `# Precompute lookup dict once to turn repeated O(n) scans into O(1)`,
        commonMistakes:
          "Caching unbounded inputs in memory until RAM fills up.",
        bestPractices:
          "Use bounded caches (maxsize) or generators for large streams.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "17.1",
      },
      {
        code: "18.3",
        name: "Memory Usage (object overhead, __slots__)",
        order: 3,
        summary:
          "Reduce per-instance memory on millions of small objects using __slots__ or @dataclass(slots=True).",
        exampleCode: `from dataclasses import dataclass\n@dataclass(slots=True)\nclass Point:\n    x: float\n    y: float`,
        commonMistakes:
          "Expecting instances with __slots__ to allow arbitrary new attributes dynamically.",
        bestPractices:
          "Use @dataclass(slots=True) when instantiating very large numbers of objects.",
        difficulty: "Hard",
        estimatedTime: "20 mins",
        prerequisites: "12.6",
      },
      {
        code: "18.4",
        name: "Common Bottlenecks (I/O, loops, recursion)",
        order: 4,
        summary:
          "Spot slow disk/network I/O inside loops, repeated regex compilation, and quadratic string concatenation.",
        exampleCode: `# Batch DB/file operations outside tight loops`,
        commonMistakes:
          "Calling str += chunk in a loop of thousands of iterations instead of ''.join(chunks).",
        bestPractices:
          "Accumulate fragments in a list and join once, and hoist invariants out of loops.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "18.1",
      },
      {
        code: "18.5",
        name: "Optimizing Code (list comprehensions vs loops, built-ins in C)",
        order: 5,
        summary:
          "Speed up transformations using built-ins (sum, any, all, max), comprehensions, and NumPy vectorization where appropriate.",
        exampleCode: `has_negative = any(x < 0 for x in readings)`,
        commonMistakes:
          "Writing manual flags and full-scan loops where any()/all() short-circuits in C.",
        bestPractices:
          "Use any()/all() for early-exit boolean checks.",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "7.6",
      },
      {
        code: "18.6",
        name: "C Extensions and Just-In-Time (JIT) alternatives (PyPy)",
        order: 6,
        summary:
          "Understand when C-backed libraries (NumPy, Cython) or PyPy's JIT bypass Python bytecode loop overhead.",
        exampleCode: `# Vectorized C extensions excel on numeric arrays`,
        commonMistakes:
          "Rewriting business logic in C before checking algorithmic complexity.",
        bestPractices:
          "Optimize algorithm first, then standard built-ins, then C-backed libraries.",
        difficulty: "Hard",
        estimatedTime: "15 mins",
        prerequisites: "1.2, 18.1",
      },
      {
        code: "18.7",
        name: "Python Implementation Differences (CPython, PyPy, etc.)",
        order: 7,
        summary:
          "Compare CPython reference counting + GC vs PyPy tracing JIT GC and memory behavior.",
        exampleCode: `# Never rely on __del__ timing; always use 'with' context managers`,
        commonMistakes:
          "Relying on reference counting to close files immediately instead of 'with'.",
        bestPractices:
          "Always manage resources deterministically with context managers.",
        difficulty: "Medium",
        estimatedTime: "15 mins",
        prerequisites: "1.2",
      },
    ],
  },
  {
    name: "19. Functional Programming",
    order: 19,
    summary:
      "Apply map/filter/reduce, lambdas, lazy iterator pipelines, recursion, functools helpers, and balance functional style with Pythonic readability.",
    learningObjectives:
      "Students will build clean lazy pipelines and recursive functions in Python.",
    prerequisites: "Topics 7, 8, & 16.",
    subTopics: [
      {
        code: "19.1",
        name: "Functional Constructs (map, filter, reduce)",
        order: 1,
        summary:
          "Transform and filter iterables lazily with map() and filter(), and fold sequences with functools.reduce().",
        exampleCode: `from functools import reduce\nproduct = reduce(lambda a, b: a * b, [2, 3, 4], 1)  # 24`,
        commonMistakes:
          "Nesting map(filter(...)) with lambdas where a comprehension is much easier to read.",
        bestPractices:
          "Prefer comprehensions for readability; use map/filter cleanly with existing named functions.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "8.3",
      },
      {
        code: "19.2",
        name: "Anonymous Functions (lambdas) and Closures",
        order: 2,
        summary:
          "Combine pure single-expression lambdas and closures cleanly in functional pipelines.",
        exampleCode: `names = ["  ada ", "GRACE"]\ncleaned = list(map(str.strip, names))`,
        commonMistakes:
          "Putting side effects inside lambdas.",
        bestPractices:
          "Keep lambdas pure and side-effect-free.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "8.3, 8.5",
      },
      {
        code: "19.3",
        name: "Immutable Data Structures and Itertools",
        order: 3,
        summary:
          "Avoid shared-state bugs by passing tuples, frozensets, and frozen dataclasses through transformations.",
        exampleCode: `def normalize(scores: tuple[int, ...]) -> tuple[int, ...]:\n    return tuple(max(0, s) for s in scores)`,
        commonMistakes:
          "Mutating caller-owned lists inside helper functions unexpectedly.",
        bestPractices:
          "Return new transformed objects rather than mutating inputs in place.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "3.3, 16.3",
      },
      {
        code: "19.4",
        name: "Recursion and Tail Calls (no TCO in Python)",
        order: 4,
        summary:
          "Solve tree/divide-and-conquer problems recursively with clear base cases, knowing Python has no tail-call optimization (~1000 depth limit).",
        exampleCode: `def factorial(n: int) -> int:\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)`,
        commonMistakes:
          "Missing a base case or recursing over 1000+ linear items (RecursionError).",
        bestPractices:
          "Use iteration for linear sequences and reserve recursion for trees/graphs/divide-and-conquer.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "8.1",
      },
      {
        code: "19.5",
        name: "Iterator Pipelines and Lazy Evaluation",
        order: 5,
        summary:
          "Chain generators together so huge files or streams are processed item-by-item with minimal RAM.",
        exampleCode: `lines = (line.strip() for line in [" a ", "", " b "])\nnon_empty = (l for l in lines if l)\nprint(list(non_empty))`,
        commonMistakes:
          "Materializing huge intermediate lists unnecessarily with [...].",
        bestPractices:
          "Use generator pipelines when processing large files or logs.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "7.6, 7.7",
      },
      {
        code: "19.6",
        name: "Functools: reduce, partial, lru_cache",
        order: 6,
        summary:
          "Compose functions cleanly using partial, reduce, and lru_cache.",
        exampleCode: `from functools import partial\nbase2 = partial(int, base=2)\nprint(base2("1010"))  # 10`,
        commonMistakes:
          "Using reduce where sum(), any(), or a simple for-loop is clearer.",
        bestPractices:
          "Use partial for adapting callback signatures cleanly.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "16.4",
      },
      {
        code: "19.7",
        name: "Best Practices (balance functional vs readability)",
        order: 7,
        summary:
          "Blend Python's pure functions and comprehensions with readable imperative flow.",
        exampleCode: `# Clear, flat Python beats overly clever one-liners`,
        commonMistakes:
          "Forcing cryptic nested reduce/lambda chains when 4 lines of clear Python are faster to read.",
        bestPractices:
          "Optimize for the next human reading your code.",
        difficulty: "Easy",
        estimatedTime: "10 mins",
        prerequisites: "19.1",
      },
    ],
  },
  {
    name: "20. Concurrency (Threads, Processes)",
    order: 20,
    summary:
      "Understand CPython's GIL, run concurrent I/O with threading, parallelize CPU work with multiprocessing, and use concurrent.futures pools.",
    learningObjectives:
      "Students will choose threads vs processes appropriately and avoid race conditions/deadlocks.",
    prerequisites: "Topics 8, 10, & 18.",
    subTopics: [
      {
        code: "20.1",
        name: "The Global Interpreter Lock (GIL) – threading implications",
        order: 1,
        summary:
          "Understand CPython's GIL: only one thread executes Python bytecode at a time, so threads help I/O-bound work while processes scale CPU-bound work.",
        exampleCode: `# I/O waits release the GIL; CPU Python loops do not`,
        commonMistakes:
          "Spawning threads expecting multi-core speedup on pure Python CPU math.",
        bestPractices:
          "Match concurrency model to bottleneck: threads/asyncio for I/O, multiprocessing for CPU.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "1.2",
      },
      {
        code: "20.2",
        name: "The threading Module (Thread, Lock, Event)",
        order: 2,
        summary:
          "Run background I/O tasks with Thread and protect shared mutable state using Lock and Event.",
        exampleCode: `import threading\nlock = threading.Lock()\nwith lock:\n    pass  # critical section`,
        commonMistakes:
          "Forgetting to join() threads or modifying shared lists/counters without a Lock.",
        bestPractices:
          "Always use 'with lock:' rather than manual acquire()/release().",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "20.1",
      },
      {
        code: "20.3",
        name: "The multiprocessing Module (Process, Pool, shared memory)",
        order: 3,
        summary:
          "Run true parallel CPU work across multiple CPU cores using separate OS processes.",
        exampleCode: `from multiprocessing import Pool\nif __name__ == "__main__":\n    with Pool() as pool:\n        print(pool.map(abs, [-1, -2, 3]))`,
        commonMistakes:
          "Omitting if __name__ == '__main__': on Windows, which causes infinite process spawning.",
        bestPractices:
          "Always guard multiprocessing entrypoints with if __name__ == '__main__':.",
        difficulty: "Hard",
        estimatedTime: "30 mins",
        prerequisites: "9.1, 20.1",
      },
      {
        code: "20.4",
        name: "The concurrent.futures Module (ThreadPoolExecutor, ProcessPoolExecutor)",
        order: 4,
        summary:
          "Manage thread and process pools uniformly via submit(), Future, map(), and as_completed().",
        exampleCode: `from concurrent.futures import ThreadPoolExecutor\nwith ThreadPoolExecutor(max_workers=4) as ex:\n    results = list(ex.map(lambda x: x * 2, [1, 2, 3]))`,
        commonMistakes:
          "Creating unbounded worker pools or ignoring exceptions stored inside Future objects.",
        bestPractices:
          "Use Executor context managers and handle exceptions when calling future.result().",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "20.2, 20.3",
      },
      {
        code: "20.5",
        name: "When to Use Threads vs Processes (I/O-bound vs CPU-bound)",
        order: 5,
        summary:
          "Benchmark and choose between asyncio, ThreadPoolExecutor, and ProcessPoolExecutor cleanly.",
        exampleCode: `# Network/disk waiting -> ThreadPoolExecutor / asyncio; Heavy math -> ProcessPoolExecutor`,
        commonMistakes:
          "Using multiprocessing for tiny fast tasks where process startup/pickling costs more than the work.",
        bestPractices:
          "Keep tasks coarse-grained when sending work to a ProcessPoolExecutor.",
        difficulty: "Medium",
        estimatedTime: "15 mins",
        prerequisites: "20.4",
      },
      {
        code: "20.6",
        name: "Common Pitfalls (race conditions, deadlocks)",
        order: 6,
        summary:
          "Prevent data races, lost updates, and deadlocks from inconsistent lock ordering.",
        exampleCode: `# Prefer queue.Queue message passing over shared mutable state`,
        commonMistakes:
          "Acquiring two locks in opposite orders across different threads.",
        bestPractices:
          "Prefer immutable messages and thread-safe queue.Queue over shared globals.",
        difficulty: "Hard",
        estimatedTime: "25 mins",
        prerequisites: "20.2",
      },
      {
        code: "20.7",
        name: "Thread Safety in CPython vs other implementations",
        order: 7,
        summary:
          "Never rely on the GIL for logical atomicity of multi-step operations (like x += 1 or check-then-act).",
        exampleCode: `# Even x += 1 is NOT atomic without a Lock`,
        commonMistakes:
          "Assuming Python's GIL makes compound read-modify-write operations thread-safe.",
        bestPractices:
          "Protect every shared mutation with explicit synchronization or queues.",
        difficulty: "Hard",
        estimatedTime: "15 mins",
        prerequisites: "20.1, 20.6",
      },
    ],
  },
  {
    name: "21. Asyncio and Networking",
    order: 21,
    summary:
      "Write high-concurrency async/await coroutines with asyncio, manage event loops, tasks, async context managers, sockets, and aiohttp.",
    learningObjectives:
      "Students will build non-blocking async I/O workflows with asyncio.",
    prerequisites: "Topic 20.",
    subTopics: [
      {
        code: "21.1",
        name: "Async/Await and Coroutines (asyncio basics)",
        order: 1,
        summary:
          "Define coroutines with async def, pause cleanly on I/O with await, and run top-level entrypoints via asyncio.run().",
        exampleCode: `import asyncio\nasync def greet():\n    await asyncio.sleep(0.1)\n    return "ready"`,
        commonMistakes:
          "Calling an async function without 'await' (returns an unawaited coroutine object).",
        bestPractices:
          "Always await coroutines or schedule them as Tasks.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "8.1",
      },
      {
        code: "21.2",
        name: "The Asyncio Event Loop and Tasks",
        order: 2,
        summary:
          "Run multiple coroutines concurrently with asyncio.gather(), create_task(), and Python 3.11+ TaskGroup.",
        exampleCode: `async def main():\n    async with asyncio.TaskGroup() as tg:\n        t1 = tg.create_task(asyncio.sleep(0.1))\n        t2 = tg.create_task(asyncio.sleep(0.1))`,
        commonMistakes:
          "Calling blocking time.sleep() or requests.get() inside async def, freezing the entire event loop.",
        bestPractices:
          "Use asyncio.to_thread() if you must call blocking sync code from async code.",
        difficulty: "Medium",
        estimatedTime: "30 mins",
        prerequisites: "21.1",
      },
      {
        code: "21.3",
        name: "Async I/O vs Threading/Multiprocessing (when to use)",
        order: 3,
        summary:
          "Choose asyncio when handling thousands of concurrent network connections with async libraries.",
        exampleCode: `# High-concurrency HTTP/WebSockets -> asyncio; sync-only libraries -> threads`,
        commonMistakes:
          "Using asyncio for CPU-heavy work (it runs on a single thread).",
        bestPractices:
          "Use asyncio for massive concurrent network I/O and keep CPU work off the event loop.",
        difficulty: "Medium",
        estimatedTime: "15 mins",
        prerequisites: "20.5, 21.2",
      },
      {
        code: "21.4",
        name: "Async Context Managers and Streams",
        order: 4,
        summary:
          "Manage async resources safely with 'async with' (__aenter__/__aexit__) and iterate streams via 'async for'.",
        exampleCode: `# async with httpx.AsyncClient() as client: ...`,
        commonMistakes:
          "Using regular 'with' instead of 'async with' on async clients/connections.",
        bestPractices:
          "Always pair async connections with 'async with' and timeouts (asyncio.timeout).",
        difficulty: "Hard",
        estimatedTime: "25 mins",
        prerequisites: "21.2",
      },
      {
        code: "21.5",
        name: "Networking (sockets, asyncio protocols)",
        order: 5,
        summary:
          "Understand TCP/UDP sockets, ports, and asyncio.start_server / open_connection streams.",
        exampleCode: `import socket\n# socket.create_connection((host, port), timeout=5)`,
        commonMistakes:
          "Calling socket.recv() once and assuming the entire message arrived in one packet.",
        bestPractices:
          "Always set explicit timeouts and frame messages cleanly over TCP.",
        difficulty: "Hard",
        estimatedTime: "30 mins",
        prerequisites: "21.4",
      },
      {
        code: "21.6",
        name: "WebSockets and Async Libraries (aiohttp)",
        order: 6,
        summary:
          "Consume or serve real-time bidirectional WebSockets and async HTTP requests with aiohttp/httpx.",
        exampleCode: `# Async HTTP clients reuse connection pools efficiently`,
        commonMistakes:
          "Creating a brand new ClientSession per request inside a loop.",
        bestPractices:
          "Share a single ClientSession across concurrent requests.",
        difficulty: "Hard",
        estimatedTime: "25 mins",
        prerequisites: "21.4",
      },
      {
        code: "21.7",
        name: "Real-World Use Cases (web servers, concurrent I/O)",
        order: 7,
        summary:
          "Apply rate-limiting Semaphores and timeouts when fanning out concurrent API calls.",
        exampleCode: `sem = asyncio.Semaphore(5)\n# async with sem: ...`,
        commonMistakes:
          "Firing 10,000 unthrottled concurrent tasks at once and exhausting sockets/rate limits.",
        bestPractices:
          "Bound concurrency with asyncio.Semaphore and always set request timeouts.",
        difficulty: "Hard",
        estimatedTime: "20 mins",
        prerequisites: "21.2",
      },
    ],
  },
  {
    name: "22. HTTP, APIs, and Web Development",
    order: 22,
    summary:
      "Build and consume HTTP/REST APIs using requests/httpx, Flask, FastAPI, and Django, including auth, CORS, and WSGI/ASGI deployment.",
    learningObjectives:
      "Students will consume external APIs cleanly and design structured Python web services.",
    prerequisites: "Topics 11 & 21.",
    subTopics: [
      {
        code: "22.1",
        name: "HTTP Basics and REST Concepts",
        order: 1,
        summary:
          "Understand HTTP methods (GET, POST, PUT, PATCH, DELETE), status codes (2xx, 4xx, 5xx), headers, and JSON payloads.",
        exampleCode: `# GET=read, POST=create, PUT/PATCH=update, DELETE=remove`,
        commonMistakes:
          "Returning HTTP 200 OK for validation errors or server failures.",
        bestPractices:
          "Return semantic status codes (201 Created, 400 Bad Request, 401 Unauthorized, 404 Not Found).",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "11.4",
      },
      {
        code: "22.2",
        name: "Using requests and httpx for client-side HTTP",
        order: 2,
        summary:
          "Fetch APIs safely with timeouts, query params, headers, and response.raise_for_status().",
        exampleCode: `import requests\n# r = requests.get("https://api.example.com/items", timeout=5)\n# r.raise_for_status()`,
        commonMistakes:
          "Omitting timeout= in requests.get(), which can hang a thread forever.",
        bestPractices:
          "Always pass timeout= and check raise_for_status() before parsing JSON.",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "22.1",
      },
      {
        code: "22.3",
        name: "Building Web Services (Flask, Django basics)",
        order: 3,
        summary:
          "Define routes, parse request bodies, validate inputs, and return JSON responses in Python web frameworks.",
        exampleCode: `# @app.get("/health")\n# def health(): return {"ok": True}`,
        commonMistakes:
          "Trusting raw request JSON without validating required fields and types.",
        bestPractices:
          "Validate incoming payloads at the route boundary before touching the database.",
        difficulty: "Medium",
        estimatedTime: "30 mins",
        prerequisites: "22.1",
      },
      {
        code: "22.4",
        name: "API Design (serialization, JSON, versioning)",
        order: 4,
        summary:
          "Design consistent JSON envelopes, pagination, error schemas, and backwards-compatible API versioning.",
        exampleCode: `# Consistent error format: {"error": "Invalid email"}`,
        commonMistakes:
          "Leaking raw database stack traces in API error responses.",
        bestPractices:
          "Log full errors server-side and return clean, actionable error messages to clients.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "22.3",
      },
      {
        code: "22.5",
        name: "Web Frameworks Comparison (Flask vs FastAPI vs Django)",
        order: 5,
        summary:
          "Choose Flask for minimal microservices, FastAPI for typed async APIs/OpenAPI, and Django for batteries-included full apps.",
        exampleCode: `# FastAPI uses type hints + Pydantic for automatic validation & docs`,
        commonMistakes:
          "Choosing a heavy framework for a tiny webhook or re-implementing Django admin/auth manually.",
        bestPractices:
          "Match framework complexity to project scope.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "22.3",
      },
      {
        code: "22.6",
        name: "Authentication, Cookies, CORS",
        order: 6,
        summary:
          "Secure sessions with HttpOnly cookies or bearer tokens, hash passwords with bcrypt/argon2, and configure strict CORS.",
        exampleCode: `# Set HttpOnly + SameSite=Lax on session cookies`,
        commonMistakes:
          "Storing plain-text passwords or enabling wildcard CORS (*) with credentials.",
        bestPractices:
          "Hash passwords with strong salted KDFs and whitelist explicit allowed origins.",
        difficulty: "Hard",
        estimatedTime: "30 mins",
        prerequisites: "22.3",
      },
      {
        code: "22.7",
        name: "Deploying Web Services (WSGI servers)",
        order: 7,
        summary:
          "Serve Python apps behind production WSGI/ASGI servers like Gunicorn or Uvicorn instead of the dev server.",
        exampleCode: `# gunicorn -w 4 app:app  /  uvicorn app:app --workers 4`,
        commonMistakes:
          "Running Flask's built-in development reloader in production.",
        bestPractices:
          "Use Gunicorn/Uvicorn behind a reverse proxy with debug mode disabled.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "22.3",
      },
    ],
  },
  {
    name: "23. Databases and SQL",
    order: 23,
    summary:
      "Work with SQLite/PostgreSQL via Python DB-API (sqlite3), ORMs (SQLAlchemy/Django ORM), transactions, NoSQL (Redis), and SQL injection prevention.",
    learningObjectives:
      "Students will query relational databases safely using parameterized SQL and ORMs.",
    prerequisites: "Topics 10, 11, & 12.",
    subTopics: [
      {
        code: "23.1",
        name: "Relational Databases (SQLite, MySQL, PostgreSQL)",
        order: 1,
        summary:
          "Model tables, primary/foreign keys, indexes, and choose embedded SQLite vs client-server PostgreSQL.",
        exampleCode: `-- Create normalized tables with foreign key constraints`,
        commonMistakes:
          "Storing comma-separated lists in a single column instead of a normalized join table.",
        bestPractices:
          "Add indexes on columns used frequently in WHERE and JOIN clauses.",
        difficulty: "Easy",
        estimatedTime: "25 mins",
        prerequisites: "11.1",
      },
      {
        code: "23.2",
        name: "Python DB-API (PEP 249) – connecting and querying",
        order: 2,
        summary:
          "Connect, execute parameterized queries, and commit safely using Python's built-in sqlite3 module.",
        exampleCode: `import sqlite3\nwith sqlite3.connect(":memory:") as conn:\n    conn.execute("CREATE TABLE t (id INTEGER PRIMARY KEY, name TEXT)")`,
        commonMistakes:
          "Forgetting to commit transactions or leaking database connections.",
        bestPractices:
          "Manage connections and transactions via context managers.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "23.1",
      },
      {
        code: "23.3",
        name: "ORMs (SQLAlchemy, Django ORM)",
        order: 3,
        summary:
          "Map Python classes to database tables and compose queries cleanly while avoiding N+1 query bottlenecks.",
        exampleCode: `# Eager-load relations when rendering lists to prevent N+1 queries`,
        commonMistakes:
          "Running a lazy-loaded query inside a for-loop over 100 rows (N+1 problem).",
        bestPractices:
          "Inspect generated SQL in dev and use eager loading for nested relations.",
        difficulty: "Medium",
        estimatedTime: "30 mins",
        prerequisites: "12.1, 23.2",
      },
      {
        code: "23.4",
        name: "Transactions and Concurrency in DB",
        order: 4,
        summary:
          "Keep multi-step updates atomic with ACID transactions (commit/rollback) and handle concurrent writes.",
        exampleCode: `# Wrap debit + credit inside one atomic transaction`,
        commonMistakes:
          "Updating two related tables in separate auto-committed statements that leave partial state on crash.",
        bestPractices:
          "Group dependent writes in a single transaction.",
        difficulty: "Hard",
        estimatedTime: "25 mins",
        prerequisites: "23.2",
      },
      {
        code: "23.5",
        name: "NoSQL Options (MongoDB, Redis)",
        order: 5,
        summary:
          "Use Redis for fast caching/rate-limiting/queues and document stores like MongoDB for flexible schemas.",
        exampleCode: `# Redis excels for TTL caches, counters, and job queues`,
        commonMistakes:
          "Treating an un-persisted in-memory cache as the primary source of truth.",
        bestPractices:
          "Set TTLs on cache keys and back durable records with a primary database.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "23.1",
      },
      {
        code: "23.6",
        name: "Query Composition and SQL Injection Prevention",
        order: 6,
        summary:
          "Always pass query values via placeholders (?, %s) rather than f-strings or string concatenation.",
        exampleCode: `cursor.execute("SELECT * FROM users WHERE email = ?", (email,))`,
        commonMistakes:
          "Formatting SQL with f\"SELECT * FROM users WHERE email = '{email}'\" (critical SQL injection vulnerability).",
        bestPractices:
          "Never interpolate user input into SQL strings; always use parameterized bindings.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "23.2",
      },
    ],
  },
  {
    name: "24. Data Engineering and Scientific Python",
    order: 24,
    summary:
      "Analyze arrays and tables with NumPy/pandas, plot with matplotlib/seaborn, understand ML frameworks, big data, Parquet, and floating-point precision.",
    learningObjectives:
      "Students will process numerical and tabular datasets cleanly and avoid floating-point traps.",
    prerequisites: "Topics 7, 11, & 18.",
    subTopics: [
      {
        code: "24.1",
        name: "Data Analysis Libraries (NumPy, pandas) – foundations",
        order: 1,
        summary:
          "Manipulate vectorized ndarrays in NumPy and tabular DataFrames in pandas cleanly.",
        exampleCode: `# Vectorized column math runs orders of magnitude faster than iterrows()`,
        commonMistakes:
          "Iterating row-by-row with df.iterrows() instead of vectorized column operations.",
        bestPractices:
          "Prefer vectorized operations and explicit .loc/.iloc indexing.",
        difficulty: "Medium",
        estimatedTime: "35 mins",
        prerequisites: "7.1, 18.5",
      },
      {
        code: "24.2",
        name: "Data Visualization (matplotlib, seaborn)",
        order: 2,
        summary:
          "Create clear line, bar, scatter, and distribution plots with proper axis labels, legends, and titles.",
        exampleCode: `# Always label axes, units, and chart titles`,
        commonMistakes:
          "Showing truncated axes or unlabeled plots that mislead readers.",
        bestPractices:
          "Match chart type to the data (bar for categories, line for time series, scatter for correlation).",
        difficulty: "Easy",
        estimatedTime: "25 mins",
        prerequisites: "24.1",
      },
      {
        code: "24.3",
        name: "Machine Learning Frameworks (scikit-learn basics, TensorFlow/PyTorch mention)",
        order: 3,
        summary:
          "Split train/test datasets properly, build scikit-learn Pipelines, and survey deep learning frameworks (PyTorch, TensorFlow).",
        exampleCode: `# Fit scalers/imputers ONLY on training data to avoid data leakage`,
        commonMistakes:
          "Normalizing the whole dataset before train/test split (data leakage).",
        bestPractices:
          "Wrap preprocessing and models in sklearn.pipeline.Pipeline.",
        difficulty: "Hard",
        estimatedTime: "35 mins",
        prerequisites: "24.1",
      },
      {
        code: "24.4",
        name: "Big Data Tools (Dask, PySpark overview)",
        order: 4,
        summary:
          "Scale dataframe and array pipelines beyond single-machine RAM using lazy chunked execution in Dask or PySpark.",
        exampleCode: `# Switch to Polars/DuckDB/Dask/PySpark when data exceeds local RAM`,
        commonMistakes:
          "Calling .collect() or .compute() on massive datasets without filtering first.",
        bestPractices:
          "Filter and aggregate early before bringing results into driver memory.",
        difficulty: "Hard",
        estimatedTime: "20 mins",
        prerequisites: "24.1",
      },
      {
        code: "24.5",
        name: "CSV/JSON/Parquet file handling at scale",
        order: 5,
        summary:
          "Read large files in chunks and prefer columnar compressed Parquet over slow CSV for analytics.",
        exampleCode: `# Parquet preserves column types and compresses ~5-10x smaller than CSV`,
        commonMistakes:
          "Loading multi-gigabyte CSVs into memory all at once.",
        bestPractices:
          "Stream CSVs in chunks or convert analytical datasets to Parquet.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "11.5, 24.1",
      },
      {
        code: "24.6",
        name: "Science-specific concerns (floating-point precision)",
        order: 6,
        summary:
          "Understand IEEE-754 binary float rounding, NaN propagation, and use decimal.Decimal for exact financial math.",
        exampleCode: `from decimal import Decimal\nprint(Decimal("0.1") + Decimal("0.2"))  # Decimal('0.3')`,
        commonMistakes:
          "Using binary float for currency calculations instead of Decimal or integer cents.",
        bestPractices:
          "Use Decimal (or integer minor units) for money and math.isclose() for scientific floats.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "4.6",
      },
    ],
  },
  {
    name: "25. Automation and Scripting",
    order: 25,
    summary:
      "Automate OS file workflows, scrape web pages responsibly, schedule tasks, write text/CSV scripts, and drive CLI tools with subprocess.",
    learningObjectives:
      "Students will build reliable automation scripts for files, text, and system tasks.",
    prerequisites: "Topics 6, 11, & 22.",
    subTopics: [
      {
        code: "25.1",
        name: "Automating the OS (os, shutil, subprocess)",
        order: 1,
        summary:
          "Copy, move, archive, and organize files safely with shutil and pathlib.",
        exampleCode: `import shutil\nfrom pathlib import Path\n# shutil.copy2(src, dst)`,
        commonMistakes:
          "Running destructive delete/move loops without a --dry-run preview mode.",
        bestPractices:
          "Add a dry-run flag before running file-modifying scripts.",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "11.2",
      },
      {
        code: "25.2",
        name: "Web Scraping (BeautifulSoup, requests)",
        order: 2,
        summary:
          "Parse HTML documents cleanly with BeautifulSoup while respecting robots.txt, terms, and rate limits.",
        exampleCode: `# Prefer official APIs when available; throttle scraping requests politely`,
        commonMistakes:
          "Parsing complex HTML with brittle regex instead of an HTML parser.",
        bestPractices:
          "Use BeautifulSoup/lxml, set a clear User-Agent, and pause between requests.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "22.2",
      },
      {
        code: "25.3",
        name: "Task Scheduling (cron, schedule library)",
        order: 3,
        summary:
          "Run recurring Python scripts reliably via OS cron/Task Scheduler or lightweight in-process schedulers.",
        exampleCode: `# Ensure scheduled scripts are idempotent (safe to re-run on retry)`,
        commonMistakes:
          "Writing scheduled scripts that duplicate data if triggered twice.",
        bestPractices:
          "Make scheduled jobs idempotent and log every run's outcome.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "15.1",
      },
      {
        code: "25.4",
        name: "Text Processing Scripts (regex, file I/O)",
        order: 4,
        summary:
          "Filter, transform, and summarize large log or text files line by line.",
        exampleCode: `# Stream line-by-line: for line in f: ...`,
        commonMistakes:
          "Calling f.read() on multi-GB logs instead of iterating line by line.",
        bestPractices:
          "Iterate directly over file handles to keep memory usage constant.",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "6.4, 11.1",
      },
      {
        code: "25.5",
        name: "Working with CSV/Excel Files",
        order: 5,
        summary:
          "Automate report generation and cleaning across CSV and Excel (.xlsx) spreadsheets.",
        exampleCode: `# Clean headers, validate numeric columns, and handle missing cells`,
        commonMistakes:
          "Crashing on unexpected blank cells or extra whitespace in spreadsheet headers.",
        bestPractices:
          "Normalize headers (.strip().lower()) and validate each row.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "11.5",
      },
      {
        code: "25.6",
        name: "Integrating with CLI Tools (subprocess, Popen)",
        order: 6,
        summary:
          "Invoke external commands safely using subprocess.run([...], check=True, capture_output=True, text=True).",
        exampleCode: `import subprocess\nres = subprocess.run(["python", "--version"], capture_output=True, text=True, check=True)`,
        commonMistakes:
          "Passing untrusted strings with shell=True (shell injection risk).",
        bestPractices:
          "Pass command arguments as a list and keep shell=False.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "10.2, 25.1",
      },
    ],
  },
  {
    name: "26. Command-Line (CLI) Applications",
    order: 26,
    summary:
      "Build user-friendly CLI tools with argparse/click, interactive prompts, clean output formatting, entry points, and CLI tests.",
    learningObjectives:
      "Students will design, package, and test polished command-line tools.",
    prerequisites: "Topics 9, 10, & 14.",
    subTopics: [
      {
        code: "26.1",
        name: "Argument Parsing (argparse, click)",
        order: 1,
        summary:
          "Parse positional arguments, flags, defaults, and --help docs using standard library argparse (or click/typer).",
        exampleCode: `import argparse\np = argparse.ArgumentParser(description="Greet user")\np.add_argument("--name", default="World")`,
        commonMistakes:
          "Parsing sys.argv indices manually, which breaks on flags and gives no --help.",
        bestPractices:
          "Always use argparse/click and return non-zero exit codes on errors.",
        difficulty: "Easy",
        estimatedTime: "25 mins",
        prerequisites: "9.1",
      },
      {
        code: "26.2",
        name: "Building Interactive CLI Tools (cmd, prompt_toolkit)",
        order: 2,
        summary:
          "Create interactive REPLs, confirmation prompts, and keyboard-friendly terminal workflows.",
        exampleCode: `answer = input("Continue? [y/N]: ").strip().lower()`,
        commonMistakes:
          "Hanging automated pipelines on interactive input() without a --yes flag.",
        bestPractices:
          "Support non-interactive flags alongside interactive prompts.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "26.1",
      },
      {
        code: "26.3",
        name: "Output Formatting (ANSI colors, tables)",
        order: 3,
        summary:
          "Present aligned tables, progress bars, and optional colored status output (respecting NO_COLOR / TTY).",
        exampleCode: `print(f"{'Task':<20} {'Score':>6}")`,
        commonMistakes:
          "Printing raw ANSI escape codes when output is piped to a file.",
        bestPractices:
          "Check sys.stdout.isatty() or use rich/colorama before emitting ANSI colors.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "6.1",
      },
      {
        code: "26.4",
        name: "Packaging CLI Tools (entry points)",
        order: 4,
        summary:
          "Expose runnable shell commands cleanly via [project.scripts] in pyproject.toml.",
        exampleCode: `# [project.scripts]\n# praticalmate = "praticalmate.cli:main"`,
        commonMistakes:
          "Requiring users to type long relative file paths instead of a console script entry point.",
        bestPractices:
          "Define a clean main(argv=None) entrypoint returning an int exit code.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "9.2, 26.1",
      },
      {
        code: "26.5",
        name: "Testing Command-Line Interfaces (pexpect)",
        order: 5,
        summary:
          "Test CLI argument parsing, stdout/stderr, and exit codes using pytest capsys, CliRunner, or pexpect.",
        exampleCode: `# Pass argv list directly to main(["--name", "Ada"]) for fast unit tests`,
        commonMistakes:
          "Hardcoding sys.argv inside main() so tests can't pass test arguments cleanly.",
        bestPractices:
          "Design main(argv: list[str] | None = None) -> int for effortless testing.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "14.3, 26.1",
      },
    ],
  },
  {
    name: "27. GUI Basics",
    order: 27,
    summary:
      "Build desktop GUI applications using Tkinter/PyQt, event-driven programming, widgets/layouts, callbacks, and PyInstaller distribution.",
    learningObjectives:
      "Students will understand event-driven GUI loops and build responsive desktop widgets.",
    prerequisites: "Topics 8 & 12.",
    subTopics: [
      {
        code: "27.1",
        name: "Introduction to GUI Toolkits (Tkinter, PyQt basics)",
        order: 1,
        summary:
          "Compare built-in Tkinter for lightweight tools with PyQt/PySide for rich cross-platform desktop apps.",
        exampleCode: `import tkinter as tk\n# root = tk.Tk(); root.title("PraticalMate")`,
        commonMistakes:
          "Blocking the GUI mainloop with long network/CPU calls (freezes the window).",
        bestPractices:
          "Offload slow tasks to worker threads and schedule UI updates safely.",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "12.1",
      },
      {
        code: "27.2",
        name: "Event-Driven Programming",
        order: 2,
        summary:
          "Understand event loops (mainloop()), event queues, and reactive state updates triggered by user actions.",
        exampleCode: `# GUI waits in an event loop and dispatches button/key events to handlers`,
        commonMistakes:
          "Writing while True loops inside GUI callbacks instead of using timer events (root.after).",
        bestPractices:
          "Use root.after(ms, fn) for periodic UI updates.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "27.1",
      },
      {
        code: "27.3",
        name: "Basic Widgets and Layouts (buttons, labels, text fields)",
        order: 3,
        summary:
          "Arrange Labels, Entries, Buttons, and Frames cleanly with pack() and grid() geometry managers.",
        exampleCode: `# Use grid(row=..., column=..., sticky='ew') for aligned forms`,
        commonMistakes:
          "Mixing pack() and grid() inside the same parent container (causes Tkinter to hang).",
        bestPractices:
          "Stick to one geometry manager per container Frame.",
        difficulty: "Easy",
        estimatedTime: "25 mins",
        prerequisites: "27.1",
      },
      {
        code: "27.4",
        name: "Handling User Events (callbacks)",
        order: 4,
        summary:
          "Wire button clicks and key presses to Python callbacks cleanly without immediate invocation bugs.",
        exampleCode: `# command=on_save (pass the function, NOT on_save())`,
        commonMistakes:
          "Writing command=handle_click() with parentheses, which calls it once at startup instead of on click.",
        bestPractices:
          "Pass function references or use functools.partial for parameterized callbacks.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "8.3, 27.2",
      },
      {
        code: "27.5",
        name: "Distributing GUI Apps (PyInstaller)",
        order: 5,
        summary:
          "Bundle Python GUI apps and assets into standalone executables for Windows/macOS/Linux.",
        exampleCode: `# pyinstaller --onefile --windowed app.py`,
        commonMistakes:
          "Using relative file paths that break inside bundled temp extraction folders.",
        bestPractices:
          "Resolve bundled assets relative to sys._MEIPASS or package resources.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "27.1",
      },
    ],
  },
  {
    name: "28. Security, Privacy, and Secure Coding",
    order: 28,
    summary:
      "Apply OWASP secure coding principles, prevent injection/XSS/CSRF, use hashlib/secrets properly, avoid unsafe deserialization, and protect PII.",
    learningObjectives:
      "Students will spot common security vulnerabilities and write safer Python applications.",
    prerequisites: "Topics 11, 22, & 23.",
    subTopics: [
      {
        code: "28.1",
        name: "Secure Coding Principles (OWASP)",
        order: 1,
        summary:
          "Practice least privilege, defense in depth, input validation at boundaries, and fail-closed authorization.",
        exampleCode: `# Validate and sanitize every untrusted input at the boundary`,
        commonMistakes:
          "Relying only on client-side validation for security checks.",
        bestPractices:
          "Enforce authentication, authorization, and input bounds server-side.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "22.6",
      },
      {
        code: "28.2",
        name: "Common Vulnerabilities (injection, XSS, CSRF for web)",
        order: 2,
        summary:
          "Prevent SQL/command injection, reflected/stored XSS, and CSRF attacks in Python backends.",
        exampleCode: `# Escape HTML output, parameterize SQL, and avoid shell=True`,
        commonMistakes:
          "Evaluating untrusted user strings with eval() or exec().",
        bestPractices:
          "Never pass user input to eval(), exec(), or raw SQL strings.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "23.6, 25.6",
      },
      {
        code: "28.3",
        name: "Using Cryptography (hashlib, secrets module)",
        order: 3,
        summary:
          "Generate CSPRNG tokens with secrets, compute SHA-256 digests with hashlib, and hash passwords with bcrypt/argon2.",
        exampleCode: `import secrets, hashlib\ntoken = secrets.token_urlsafe(32)\ndigest = hashlib.sha256(b"payload").hexdigest()`,
        commonMistakes:
          "Using plain MD5/SHA-1 for password storage or random.randint() for auth tokens.",
        bestPractices:
          "Use secrets for tokens, hmac.compare_digest() for constant-time comparison, and slow salted hashes for passwords.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "16.2",
      },
      {
        code: "28.4",
        name: "Safe Serialization (avoid pickle for untrusted data)",
        order: 4,
        summary:
          "Use JSON or schema-validated formats instead of pickle or yaml.load() on untrusted bytes.",
        exampleCode: `import json\nsafe_obj = json.loads(raw_text)`,
        commonMistakes:
          "Calling pickle.loads() or yaml.load() (without SafeLoader) on network payloads.",
        bestPractices:
          "Use json.loads() or yaml.safe_load() exclusively for external data.",
        difficulty: "Medium",
        estimatedTime: "15 mins",
        prerequisites: "11.4",
      },
      {
        code: "28.5",
        name: "Dependency Security (verifying signatures, pip audit)",
        order: 5,
        summary:
          "Scan project dependencies for known CVEs using pip-audit and pin trusted versions.",
        exampleCode: `# python -m pip install pip-audit && pip-audit`,
        commonMistakes:
          "Leaving unpinned packages with old vulnerabilities in production.",
        bestPractices:
          "Run pip-audit in CI and verify package names carefully to avoid typosquatting.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "9.6",
      },
      {
        code: "28.6",
        name: "Privacy Considerations (handling PII, encryption)",
        order: 6,
        summary:
          "Minimize collected personal data, scrub PII from logs, and enforce TLS in transit.",
        exampleCode: `# Mask emails/tokens before writing diagnostic logs`,
        commonMistakes:
          "Dumping full request payloads containing passwords or PII into error logs.",
        bestPractices:
          "Collect only needed fields and redact sensitive attributes from logs.",
        difficulty: "Medium",
        estimatedTime: "15 mins",
        prerequisites: "15.2, 28.1",
      },
    ],
  },
  {
    name: "29. Packaging, Distribution, Dependency Management, and CI/CD",
    order: 29,
    summary:
      "Package Python libraries with pyproject.toml, publish wheels to PyPI, version with PEP 440, automate CI pipelines, and containerize apps.",
    learningObjectives:
      "Students will package Python code cleanly and automate testing and release workflows.",
    prerequisites: "Topics 9 & 14.",
    subTopics: [
      {
        code: "29.1",
        name: "Creating Packages (setup.py, pyproject.toml)",
        order: 1,
        summary:
          "Configure modern build metadata and dependencies cleanly in PEP 621 pyproject.toml.",
        exampleCode: `[project]\nname = "mytool"\nversion = "0.1.0"\nrequires-python = ">=3.12"`,
        commonMistakes:
          "Hardcoding absolute local paths or platform-specific flags in build configs.",
        bestPractices:
          "Use pyproject.toml as the single source of packaging configuration.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "9.2",
      },
      {
        code: "29.2",
        name: "Publishing to PyPI (wheel format, twine)",
        order: 2,
        summary:
          "Build source distributions and wheels with python -m build and upload safely via TestPyPI / twine.",
        exampleCode: `python -m build\npython -m twine check dist/*`,
        commonMistakes:
          "Publishing directly to PyPI without testing on TestPyPI first.",
        bestPractices:
          "Verify wheel contents with twine check and test install in a fresh venv.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "29.1",
      },
      {
        code: "29.3",
        name: "Versioning and Semantic Versioning (PEP 440)",
        order: 3,
        summary:
          "Communicate breaking, feature, and patch changes clearly with SemVer (MAJOR.MINOR.PATCH) and PEP 440.",
        exampleCode: `# 1.2.0 -> 1.2.1 (bugfix), 1.3.0 (feature), 2.0.0 (breaking)`,
        commonMistakes:
          "Shipping breaking API changes inside a patch release.",
        bestPractices:
          "Maintain a clear CHANGELOG and tag releases in Git.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "29.1",
      },
      {
        code: "29.4",
        name: "Dependency Specification (requirements.txt, Pipfile, Poetry)",
        order: 4,
        summary:
          "Compare requirements.txt lockfiles, Poetry, and uv/pip-tools for reproducible builds.",
        exampleCode: `# Use compatible release ranges (~= or >=,<) for libraries and exact pins for apps`,
        commonMistakes:
          "Over-pinning exact versions in reusable libraries (causing downstream conflicts).",
        bestPractices:
          "Pin exact hashes/versions for deployed apps; use flexible lower-bounded ranges for libraries.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "9.7",
      },
      {
        code: "29.5",
        name: "Continuous Integration (GitHub Actions, GitLab CI, testing pipelines)",
        order: 5,
        summary:
          "Automate linting, type checking, and pytest runs on every pull request.",
        exampleCode: `# CI workflow: checkout -> setup-python 3.12 -> pip install -> ruff/mypy/pytest`,
        commonMistakes:
          "Merging PRs without running tests across clean environments.",
        bestPractices:
          "Fail fast in CI on lint, type, and unit test regressions.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "14.3",
      },
      {
        code: "29.6",
        name: "Containerization (Dockerfiles for Python apps)",
        order: 6,
        summary:
          "Package Python services in slim, reproducible Docker images with non-root users.",
        exampleCode: `FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt`,
        commonMistakes:
          "Copying .venv or .env secrets into Docker images (use .dockerignore!).",
        bestPractices:
          "Always include a .dockerignore and run containers as a non-root user.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "29.4",
      },
      {
        code: "29.7",
        name: "License Compliance and Metadata",
        order: 7,
        summary:
          "Include an explicit OSS license (MIT, Apache-2.0, etc.) and classifier metadata in packages.",
        exampleCode: `# Include LICENSE file and declare license in pyproject.toml`,
        commonMistakes:
          "Publishing code without a LICENSE or mixing incompatible dependency licenses.",
        bestPractices:
          "Choose an explicit license early and audit third-party license terms.",
        difficulty: "Easy",
        estimatedTime: "10 mins",
        prerequisites: "29.1",
      },
    ],
  },
  {
    name: "30. Deployment, Containers, and Cloud Fundamentals",
    order: 30,
    summary:
      "Deploy Python services to PaaS/serverless/containers, manage secrets via env vars, scale behind load balancers, and monitor in production.",
    learningObjectives:
      "Students will deploy and operate Python applications reliably in cloud environments.",
    prerequisites: "Topics 22 & 29.",
    subTopics: [
      {
        code: "30.1",
        name: "Deploying Python Apps (heroku, AWS Lambda, containers)",
        order: 1,
        summary:
          "Compare PaaS, serverless functions, and container deployments for Python workloads.",
        exampleCode: `# Include /health readiness endpoint for platform health checks`,
        commonMistakes:
          "Storing uploaded user files on ephemeral container disks instead of object storage.",
        bestPractices:
          "Keep app processes stateless and store durable state in databases or object storage.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "22.7",
      },
      {
        code: "30.2",
        name: "Introduction to Containers (Docker, Kubernetes basics)",
        order: 2,
        summary:
          "Understand container images, ports, health probes, and orchestrating replicas in Kubernetes.",
        exampleCode: `# Expose explicit ports and graceful SIGTERM shutdown handlers`,
        commonMistakes:
          "Running multiple heavy services in a single container instead of one process per container.",
        bestPractices:
          "Handle SIGTERM cleanly so in-flight requests finish before shutdown.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "29.6",
      },
      {
        code: "30.3",
        name: "Cloud Services (overview of AWS/GCP/Azure for Python)",
        order: 3,
        summary:
          "Map Python workloads to managed cloud databases, object storage (S3/GCS), queues, and compute.",
        exampleCode: `# Use official SDKs (boto3, google-cloud-*) with IAM roles over static keys`,
        commonMistakes:
          "Committing cloud access keys directly inside repository code.",
        bestPractices:
          "Use IAM roles/workload identity in cloud environments.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "30.1",
      },
      {
        code: "30.4",
        name: "Environment Configuration (env vars, secrets management)",
        order: 4,
        summary:
          "Follow 12-factor config by reading environment variables (os.environ) and keeping .env out of Git.",
        exampleCode: `import os\napi_key = os.getenv("API_KEY", "")`,
        commonMistakes:
          "Hardcoding dev database URLs or secrets directly in source files.",
        bestPractices:
          "Provide .env.example with dummy values and load real secrets from environment/secret managers.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "28.6",
      },
      {
        code: "30.5",
        name: "Scaling and Load Balancing Concepts",
        order: 5,
        summary:
          "Scale horizontally across stateless workers behind a load balancer and offload slow jobs to background queues.",
        exampleCode: `# Move slow PDF/email/AI jobs off request threads into background workers`,
        commonMistakes:
          "Keeping user sessions only in local process memory when running 2+ replicas.",
        bestPractices:
          "Use signed stateless cookies or shared Redis/DB session stores.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "30.1",
      },
      {
        code: "30.6",
        name: "Monitoring and Logging in Production (CloudWatch, etc.)",
        order: 6,
        summary:
          "Emit structured JSON logs to stdout and track error rates, latency percentiles (p95/p99), and alerts.",
        exampleCode: `# Write structured logs to stdout/stderr for container log collectors`,
        commonMistakes:
          "Writing local rotating log files inside ephemeral containers without shipping them.",
        bestPractices:
          "Log to stdout in containers and configure alerts on 5xx error spikes.",
        difficulty: "Medium",
        estimatedTime: "20 mins",
        prerequisites: "15.5",
      },
    ],
  },
  {
    name: "31. Architecture, Maintainability, Refactoring, and Design Patterns",
    order: 31,
    summary:
      "Design modular codebases, refactor safely, apply Pythonic patterns (Strategy, Factory, Singleton), follow SOLID/DRY, and reduce technical debt.",
    learningObjectives:
      "Students will structure clean, maintainable Python architectures and recognize code smells.",
    prerequisites: "Topics 8, 12, & 14.",
    subTopics: [
      {
        code: "31.1",
        name: "Software Architecture Principles (modularity, layering)",
        order: 1,
        summary:
          "Separate I/O & HTTP routes from core domain logic and database persistence.",
        exampleCode: `# routes -> services (business logic) -> repositories (DB)`,
        commonMistakes:
          "Mixing SQL queries, HTML formatting, and business math inside one giant function.",
        bestPractices:
          "Keep core business rules pure so they are easy to unit-test without a DB.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "9.2, 12.1",
      },
      {
        code: "31.2",
        name: "Code Refactoring Techniques (rename, extract method, DRY)",
        order: 2,
        summary:
          "Simplify long functions using small single-purpose helpers, early returns, and clear renames backed by tests.",
        exampleCode: `# Extract duplicated validation logic into one shared helper function`,
        commonMistakes:
          "Refactoring large modules without automated tests to verify nothing broke.",
        bestPractices:
          "Ensure tests pass before and after each small refactoring step.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "14.1, 31.1",
      },
      {
        code: "31.3",
        name: "Common Design Patterns in Python (Singleton, Factory, Strategy)",
        order: 3,
        summary:
          "Apply patterns idiomatically in Python—using module singletons, functions/dicts for Strategy, and classmethods for Factories.",
        exampleCode: `STRATEGIES = {"fast": lambda x: x, "strict": lambda x: x.strip()}`,
        commonMistakes:
          "Copying Java-style heavy boilerplate classes when a simple Python dict or function suffices.",
        bestPractices:
          "Use first-class functions and dispatch dictionaries for clean Strategy/Factory patterns.",
        difficulty: "Hard",
        estimatedTime: "30 mins",
        prerequisites: "8.3, 12.7",
      },
      {
        code: "31.4",
        name: "SOLID Principles and Clean Code Practices",
        order: 4,
        summary:
          "Keep classes/functions focused (Single Responsibility), extensible (Open/Closed), and decoupled via abstractions (Dependency Inversion).",
        exampleCode: `# Inject dependencies (e.g. notifier/client) as parameters instead of hardcoding globals`,
        commonMistakes:
          "Over-engineering tiny scripts with 5 abstraction layers.",
        bestPractices:
          "Apply SOLID pragmatically—favor simplicity and clarity first.",
        difficulty: "Hard",
        estimatedTime: "25 mins",
        prerequisites: "12.7, 31.1",
      },
      {
        code: "31.5",
        name: "Technical Debt and Code Smells",
        order: 5,
        summary:
          "Identify god functions, deep nesting, magic numbers, dead code, and tight coupling early.",
        exampleCode: `MAX_RETRIES = 3  # Replace magic numbers with named constants`,
        commonMistakes:
          "Copy-pasting blocks across files instead of extracting one parameterized helper.",
        bestPractices:
          "Leave touched code slightly cleaner than you found it (Boy Scout rule).",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "31.2",
      },
      {
        code: "31.6",
        name: "Microservices vs Monoliths (conceptual)",
        order: 6,
        summary:
          "Start with a well-structured modular monolith and split services only when team/scaling boundaries justify network overhead.",
        exampleCode: `# Modular monolith -> clear internal package boundaries first`,
        commonMistakes:
          "Splitting a small early app into 8 microservices before domain boundaries stabilize.",
        bestPractices:
          "Build a clean modular monolith first; extract services only when needed.",
        difficulty: "Medium",
        estimatedTime: "15 mins",
        prerequisites: "31.1",
      },
    ],
  },
  {
    name: "32. Documentation, Collaboration, Git, and Code Review",
    order: 32,
    summary:
      "Write clear PEP 257 docstrings and READMEs, collaborate via Git branching/PRs, review code constructively, and automate docs.",
    learningObjectives:
      "Students will document projects and collaborate smoothly with Git and code reviews.",
    prerequisites: "Topics 2 & 29.",
    subTopics: [
      {
        code: "32.1",
        name: "Writing Good Docstrings (PEP 257) and Sphinx/ReST/Markdown",
        order: 1,
        summary:
          "Document modules, classes, parameters, return values, and raised exceptions clearly in docstrings and README.md.",
        exampleCode: `def parse_port(raw: str) -> int:\n    """Convert a port string to int (1-65535); raise ValueError if invalid."""\n    port = int(raw)\n    if not 1 <= port <= 65535:\n        raise ValueError("Port out of range")\n    return port`,
        commonMistakes:
          "Letting docstrings drift out of sync when function parameters change.",
        bestPractices:
          "Update docstrings and README examples in the same commit as code changes.",
        difficulty: "Easy",
        estimatedTime: "20 mins",
        prerequisites: "2.5",
      },
      {
        code: "32.2",
        name: "Version Control with Git (branching, merging, pull requests)",
        order: 2,
        summary:
          "Make small atomic commits on feature branches, write clear commit messages, and open clean pull requests.",
        exampleCode: `git checkout -b feat/skill-card\ngit status`,
        commonMistakes:
          "Committing .env secrets, node_modules, or massive unrelated changes in one commit.",
        bestPractices:
          "Check git diff before committing and keep .gitignore thorough.",
        difficulty: "Easy",
        estimatedTime: "25 mins",
        prerequisites: "9.7",
      },
      {
        code: "32.3",
        name: "Collaborative Workflows (code review best practices)",
        order: 3,
        summary:
          "Review PRs for correctness, edge cases, readability, and test coverage with constructive, respectful feedback.",
        exampleCode: `# Focus reviews on correctness, edge cases, clarity, and security`,
        commonMistakes:
          "Nitpicking formatting in reviews instead of letting automated formatters handle style.",
        bestPractices:
          "Automate formatting/linting in CI and focus human reviews on logic and design.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "32.2",
      },
      {
        code: "32.4",
        name: "Issue Tracking and Project Management (GitHub issues)",
        order: 4,
        summary:
          "Write reproducible bug reports (steps, expected vs actual) and well-scoped feature tasks.",
        exampleCode: `# Issue template: Context -> Steps to reproduce -> Expected -> Actual`,
        commonMistakes:
          "Filing vague issues like 'login broken' without error logs or reproduction steps.",
        bestPractices:
          "Include minimal reproduction snippets and link PRs to issues.",
        difficulty: "Easy",
        estimatedTime: "10 mins",
        prerequisites: "32.2",
      },
      {
        code: "32.5",
        name: "Continuous Documentation (ReadTheDocs, wiki)",
        order: 5,
        summary:
          "Generate API docs automatically from docstrings and keep architecture notes current in CI.",
        exampleCode: `# MkDocs / Sphinx builds Markdown or reST docs straight from repo`,
        commonMistakes:
          "Keeping setup instructions only in chat messages instead of the repo README.",
        bestPractices:
          "Keep setup, env vars, and test commands up to date in README.md.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "32.1",
      },
    ],
  },
  {
    name: "33. Capstone and Integrative Project Patterns",
    order: 33,
    summary:
      "Combine multiple Python topics into realistic end-to-end projects with incremental difficulty, clear milestones, and multi-metric mastery rubrics.",
    learningObjectives:
      "Students will synthesize Python skills into complete, testable real-world projects.",
    prerequisites: "Topics 1–32 (select subsets per difficulty).",
    subTopics: [
      {
        code: "33.1",
        name: "Designing End-to-End Projects (from idea to deployment)",
        order: 1,
        summary:
          "Break a project into data model, core logic, input/output boundary, error handling, tests, and documentation.",
        exampleCode: `# Define clear inputs -> outputs -> edge cases before writing code`,
        commonMistakes:
          "Jumping straight into coding without defining inputs, outputs, and edge cases.",
        bestPractices:
          "Sketch 2 concrete input/output examples before writing the first line of code.",
        difficulty: "Medium",
        estimatedTime: "25 mins",
        prerequisites: "31.1",
      },
      {
        code: "33.2",
        name: "Example Capstone Projects (web app, data pipeline, GUI)",
        order: 2,
        summary:
          "Practice integrative builds such as a CLI expense tracker, CSV/JSON analytics pipeline, REST API, or desktop utility.",
        exampleCode: `# Combine collections + file I/O + error handling + unit tests`,
        commonMistakes:
          "Trying to build an overly huge scope in one sitting instead of shipping a solid MVP first.",
        bestPractices:
          "Ship a working core loop first, then iterate with extra features.",
        difficulty: "Hard",
        estimatedTime: "45 mins",
        prerequisites: "33.1",
      },
      {
        code: "33.3",
        name: "Incremental Difficulty and Personalization Rules",
        order: 3,
        summary:
          "Combine previously mastered skills with one newly introduced concept at a time so daily challenges stay in the sweet spot.",
        exampleCode: `# 2 known skills + 1 stretch skill = optimal daily practice`,
        commonMistakes:
          "Jumping straight from basic variables to async distributed systems without prerequisites.",
        bestPractices:
          "Verify prerequisites before introducing advanced concepts.",
        difficulty: "Medium",
        estimatedTime: "15 mins",
        prerequisites: "33.1",
      },
      {
        code: "33.4",
        name: "Project Brief Templates and Milestones",
        order: 4,
        summary:
          "Write human-readable problem statements with Goal, Clear Rules, and Concrete Input/Output Examples.",
        exampleCode: `# Problem Statement -> Example 1 & 2 (with Explanation) -> Rules`,
        commonMistakes:
          "Writing ambiguous prompts without concrete expected output examples.",
        bestPractices:
          "Include at least one normal example and one edge-case example.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "33.1",
      },
      {
        code: "33.5",
        name: "Assessment Rubrics and Mastery Signals",
        order: 5,
        summary:
          "Evaluate solutions across Correctness, Efficiency, Readability & Style, and Edge-Case Handling.",
        exampleCode: `# Correctness (/4) + Efficiency (/2) + Readability (/2) + Edge Cases (/2) = /10`,
        commonMistakes:
          "Treating 'runs on one happy input' as complete mastery.",
        bestPractices:
          "Aim for clean naming, O(n)/O(n log n) efficiency, and explicit edge-case guards.",
        difficulty: "Easy",
        estimatedTime: "15 mins",
        prerequisites: "14.5",
      },
    ],
  },
];

/**
 * Maps legacy 7-topic starter SubTopic names to their canonical Knowledge Base SubTopic
 * so existing UserSkills and Submission references are preserved seamlessly.
 */
export const LEGACY_SUBTOPIC_MAPPING: Record<
  string,
  { topicName: string; subTopicName: string }
> = {
  int: {
    topicName: "3. Names, Values, and Types",
    subTopicName:
      "Built-in Data Types (None, Numbers, Booleans, Sequences, Mappings)",
  },
  float: {
    topicName: "3. Names, Values, and Types",
    subTopicName:
      "Built-in Data Types (None, Numbers, Booleans, Sequences, Mappings)",
  },
  str: {
    topicName: "6. Strings and Text Processing",
    subTopicName: "String Literals and Unicode (f-strings, bytes)",
  },
  bool: {
    topicName: "3. Names, Values, and Types",
    subTopicName:
      "Built-in Data Types (None, Numbers, Booleans, Sequences, Mappings)",
  },
  None: {
    topicName: "3. Names, Values, and Types",
    subTopicName:
      "Built-in Data Types (None, Numbers, Booleans, Sequences, Mappings)",
  },
  "if/elif/else": {
    topicName: "5. Control Flow",
    subTopicName: "if, elif, else Statements",
  },
  "for loops": {
    topicName: "5. Control Flow",
    subTopicName: "Looping: for Loops",
  },
  "while loops": {
    topicName: "5. Control Flow",
    subTopicName: "Looping: while Loops",
  },
  "break/continue": {
    topicName: "5. Control Flow",
    subTopicName: "Loop Control: break, continue, and else Clauses",
  },
  list: {
    topicName: "7. Core Collections",
    subTopicName: "Lists (creation, indexing, slicing)",
  },
  tuple: {
    topicName: "7. Core Collections",
    subTopicName: "Tuples and Namedtuples",
  },
  dict: {
    topicName: "7. Core Collections",
    subTopicName: "Dictionaries (key–value mapping)",
  },
  set: {
    topicName: "7. Core Collections",
    subTopicName: "Sets (and Frozensets)",
  },
  "list comprehensions": {
    topicName: "7. Core Collections",
    subTopicName: "Comprehensions (list, set, dict) and Generators",
  },
  "def & return": {
    topicName: "8. Functions, Scope, Closures, and Decorators",
    subTopicName: "Defining Functions (def, parameters, return)",
  },
  "default & keyword args": {
    topicName: "8. Functions, Scope, Closures, and Decorators",
    subTopicName:
      "Function Arguments (positional, keyword, default, varargs)",
  },
  "*args/**kwargs": {
    topicName: "8. Functions, Scope, Closures, and Decorators",
    subTopicName:
      "Function Arguments (positional, keyword, default, varargs)",
  },
  lambda: {
    topicName: "8. Functions, Scope, Closures, and Decorators",
    subTopicName: "Lambda Expressions and Higher-Order Functions",
  },
  scope: {
    topicName: "8. Functions, Scope, Closures, and Decorators",
    subTopicName: "Variable Scope and Name Resolution (LEGB rule)",
  },
  slicing: {
    topicName: "7. Core Collections",
    subTopicName: "Lists (creation, indexing, slicing)",
  },
  "string methods": {
    topicName: "6. Strings and Text Processing",
    subTopicName: "String Methods (split, join, find, format)",
  },
  "f-strings": {
    topicName: "6. Strings and Text Processing",
    subTopicName: "String Literals and Unicode (f-strings, bytes)",
  },
  "try/except/finally": {
    topicName: "10. Exceptions and Debugging",
    subTopicName: "Raising and Catching Exceptions (try/except/finally)",
  },
  "custom exceptions": {
    topicName: "10. Exceptions and Debugging",
    subTopicName: "Custom Exception Classes",
  },
  "file I/O": {
    topicName: "11. Files, Paths, and Data Formats",
    subTopicName: "File I/O (open, context managers, text vs binary)",
  },
  "with statement": {
    topicName: "11. Files, Paths, and Data Formats",
    subTopicName: "File I/O (open, context managers, text vs binary)",
  },
  "classes & objects": {
    topicName: "12. Object-Oriented Programming (OOP)",
    subTopicName: "Classes and Instances (class, __init__)",
  },
  __init__: {
    topicName: "12. Object-Oriented Programming (OOP)",
    subTopicName: "Classes and Instances (class, __init__)",
  },
  inheritance: {
    topicName: "12. Object-Oriented Programming (OOP)",
    subTopicName: "Inheritance and Method Overriding",
  },
  "dunder methods": {
    topicName: "12. Object-Oriented Programming (OOP)",
    subTopicName: "Special Methods (__str__, __repr__, __eq__, etc.)",
  },
};
