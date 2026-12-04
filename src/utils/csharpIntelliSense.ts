import type { Monaco } from "@monaco-editor/react";
import type * as monacoEditor from "monaco-editor";

let registered = false;

interface MemberSpec {
  label: string;
  kind: "Method" | "Property" | "Field" | "Class" | "Struct";
  insertText: string;
  detail: string;
  documentation: string;
  signatures?: { label: string; parameters: string[]; doc: string }[];
}

const TYPE_MEMBERS: Record<string, MemberSpec[]> = {
  Console: [
    {
      label: "WriteLine",
      kind: "Method",
      insertText: "WriteLine(${1:value});",
      detail: "void Console.WriteLine(object? value)",
      documentation: "Writes the specified data, followed by the current line terminator, to the standard output stream.",
      signatures: [
        { label: "void Console.WriteLine()", parameters: [], doc: "Writes the current line terminator to standard output." },
        { label: "void Console.WriteLine(string? value)", parameters: ["value"], doc: "Writes the specified string value followed by a new line." },
        { label: "void Console.WriteLine(object? value)", parameters: ["value"], doc: "Writes the text representation of the specified object followed by a new line." },
        { label: "void Console.WriteLine(string format, params object?[] arg)", parameters: ["format", "arg"], doc: "Writes the formatted string using the specified format information." }
      ]
    },
    {
      label: "Write",
      kind: "Method",
      insertText: "Write(${1:value});",
      detail: "void Console.Write(object? value)",
      documentation: "Writes the text representation of the specified value to the standard output stream.",
      signatures: [
        { label: "void Console.Write(string? value)", parameters: ["value"], doc: "Writes the specified string value without a trailing newline." },
        { label: "void Console.Write(object? value)", parameters: ["value"], doc: "Writes the text representation of the object without a trailing newline." }
      ]
    },
    {
      label: "ReadLine",
      kind: "Method",
      insertText: "ReadLine()",
      detail: "string? Console.ReadLine()",
      documentation: "Reads the next line of characters from the standard input stream.",
      signatures: [
        { label: "string? Console.ReadLine()", parameters: [], doc: "Reads the next line from stdin, or null if no more lines exist." }
      ]
    },
    {
      label: "Read",
      kind: "Method",
      insertText: "Read()",
      detail: "int Console.Read()",
      documentation: "Reads the next character from the standard input stream."
    }
  ],
  Math: [
    {
      label: "Max",
      kind: "Method",
      insertText: "Max(${1:val1}, ${2:val2})",
      detail: "T Math.Max(T val1, T val2)",
      documentation: "Returns the larger of two numbers.",
      signatures: [
        { label: "int Math.Max(int val1, int val2)", parameters: ["val1", "val2"], doc: "Returns the larger of two 32-bit signed integers." },
        { label: "long Math.Max(long val1, long val2)", parameters: ["val1", "val2"], doc: "Returns the larger of two 64-bit signed integers." },
        { label: "double Math.Max(double val1, double val2)", parameters: ["val1", "val2"], doc: "Returns the larger of two double-precision numbers." }
      ]
    },
    {
      label: "Min",
      kind: "Method",
      insertText: "Min(${1:val1}, ${2:val2})",
      detail: "T Math.Min(T val1, T val2)",
      documentation: "Returns the smaller of two numbers.",
      signatures: [
        { label: "int Math.Min(int val1, int val2)", parameters: ["val1", "val2"], doc: "Returns the smaller of two 32-bit signed integers." }
      ]
    },
    {
      label: "Abs",
      kind: "Method",
      insertText: "Abs(${1:value})",
      detail: "T Math.Abs(T value)",
      documentation: "Returns the absolute value of a number.",
      signatures: [
        { label: "int Math.Abs(int value)", parameters: ["value"], doc: "Returns the absolute value of a 32-bit signed integer." }
      ]
    },
    {
      label: "Pow",
      kind: "Method",
      insertText: "Pow(${1:x}, ${2:y})",
      detail: "double Math.Pow(double x, double y)",
      documentation: "Returns a specified number raised to the specified power.",
      signatures: [
        { label: "double Math.Pow(double x, double y)", parameters: ["x", "y"], doc: "Raises x to the power y." }
      ]
    },
    {
      label: "Sqrt",
      kind: "Method",
      insertText: "Sqrt(${1:d})",
      detail: "double Math.Sqrt(double d)",
      documentation: "Returns the square root of a specified number."
    }
  ],
  BigInteger: [
    {
      label: "Parse",
      kind: "Method",
      insertText: "Parse(${1:value})",
      detail: "BigInteger BigInteger.Parse(string value)",
      documentation: "Converts the string representation of a number to its BigInteger equivalent.",
      signatures: [
        { label: "BigInteger BigInteger.Parse(string value)", parameters: ["value"], doc: "Parses a decimal string into a BigInteger." }
      ]
    },
    {
      label: "ModPow",
      kind: "Method",
      insertText: "ModPow(${1:value}, ${2:exponent}, ${3:modulus})",
      detail: "BigInteger BigInteger.ModPow(BigInteger value, BigInteger exponent, BigInteger modulus)",
      documentation: "Performs modulus division on a number raised to the power of another number.",
      signatures: [
        { label: "BigInteger BigInteger.ModPow(BigInteger value, BigInteger exponent, BigInteger modulus)", parameters: ["value", "exponent", "modulus"], doc: "Computes (value ^ exponent) % modulus." }
      ]
    },
    {
      label: "GreatestCommonDivisor",
      kind: "Method",
      insertText: "GreatestCommonDivisor(${1:left}, ${2:right})",
      detail: "BigInteger BigInteger.GreatestCommonDivisor(BigInteger left, BigInteger right)",
      documentation: "Finds the greatest common divisor of two BigInteger values."
    },
    { label: "Zero", kind: "Property", insertText: "Zero", detail: "BigInteger.Zero", documentation: "Gets a value that represents the number 0." },
    { label: "One", kind: "Property", insertText: "One", detail: "BigInteger.One", documentation: "Gets a value that represents the number 1." }
  ],
  String: [
    { label: "Split", kind: "Method", insertText: "Split(${1:' '})", detail: "string[] string.Split(params char[]? separator)", documentation: "Splits a string into substrings based on delimiters." },
    { label: "Join", kind: "Method", insertText: "Join(${1:\", \"}, ${2:values})", detail: "string string.Join(string? separator, IEnumerable<T> values)", documentation: "Concatenates members of a collection using the specified separator." },
    { label: "IsNullOrEmpty", kind: "Method", insertText: "IsNullOrEmpty(${1:value})", detail: "bool string.IsNullOrEmpty(string? value)", documentation: "Indicates whether the specified string is null or an empty string." },
    { label: "IsNullOrWhiteSpace", kind: "Method", insertText: "IsNullOrWhiteSpace(${1:value})", detail: "bool string.IsNullOrWhiteSpace(string? value)", documentation: "Indicates whether a string is null, empty, or whitespace." }
  ],
  Array: [
    { label: "Sort", kind: "Method", insertText: "Sort(${1:array});", detail: "void Array.Sort(Array array)", documentation: "Sorts the elements in an entire one-dimensional Array." },
    { label: "Reverse", kind: "Method", insertText: "Reverse(${1:array});", detail: "void Array.Reverse(Array array)", documentation: "Reverses the sequence of the elements in the entire one-dimensional Array." },
    { label: "IndexOf", kind: "Method", insertText: "IndexOf(${1:array}, ${2:value})", detail: "int Array.IndexOf(Array array, object? value)", documentation: "Searches for the specified object and returns the index of its first occurrence." }
  ],
  Enumerable: [
    { label: "Range", kind: "Method", insertText: "Range(${1:start}, ${2:count})", detail: "IEnumerable<int> Enumerable.Range(int start, int count)", documentation: "Generates a sequence of integral numbers within a specified range." },
    { label: "Repeat", kind: "Method", insertText: "Repeat(${1:element}, ${2:count})", detail: "IEnumerable<TResult> Enumerable.Repeat<TResult>(TResult element, int count)", documentation: "Generates a sequence that contains one repeated value." }
  ]
};

const INSTANCE_MEMBERS: MemberSpec[] = [
  { label: "Length", kind: "Property", insertText: "Length", detail: "int Length", documentation: "Gets the number of characters or elements." },
  { label: "Count", kind: "Property", insertText: "Count", detail: "int Count", documentation: "Gets the number of elements contained in the collection." },
  { label: "Add", kind: "Method", insertText: "Add(${1:item});", detail: "void Add(T item)", documentation: "Adds an object to the end of the collection." },
  { label: "Contains", kind: "Method", insertText: "Contains(${1:item})", detail: "bool Contains(T item)", documentation: "Determines whether an element is in the collection or string." },
  { label: "ContainsKey", kind: "Method", insertText: "ContainsKey(${1:key})", detail: "bool ContainsKey(TKey key)", documentation: "Determines whether the dictionary contains the specified key." },
  { label: "TryGetValue", kind: "Method", insertText: "TryGetValue(${1:key}, out var ${2:value})", detail: "bool TryGetValue(TKey key, out TValue value)", documentation: "Gets the value associated with the specified key." },
  { label: "Substring", kind: "Method", insertText: "Substring(${1:startIndex}, ${2:length})", detail: "string Substring(int startIndex, int length)", documentation: "Retrieves a substring from this instance." },
  { label: "ToLower", kind: "Method", insertText: "ToLower()", detail: "string ToLower()", documentation: "Returns a copy of this string converted to lowercase." },
  { label: "ToUpper", kind: "Method", insertText: "ToUpper()", detail: "string ToUpper()", documentation: "Returns a copy of this string converted to uppercase." },
  { label: "Trim", kind: "Method", insertText: "Trim()", detail: "string Trim()", documentation: "Removes all leading and trailing white-space characters." },
  { label: "ToArray", kind: "Method", insertText: "ToArray()", detail: "T[] ToArray()", documentation: "Copies the elements to a new array." },
  { label: "ToList", kind: "Method", insertText: "ToList()", detail: "List<T> ToList()", documentation: "Creates a List<T> from an IEnumerable<T>." },
  { label: "Where", kind: "Method", insertText: "Where(${1:x} => ${2:x > 0})", detail: "IEnumerable<T> Where(Func<T, bool> predicate)", documentation: "Filters a sequence of values based on a predicate." },
  { label: "Select", kind: "Method", insertText: "Select(${1:x} => ${2:x})", detail: "IEnumerable<TResult> Select(Func<T, TResult> selector)", documentation: "Projects each element of a sequence into a new form." },
  { label: "OrderBy", kind: "Method", insertText: "OrderBy(${1:x} => ${2:x})", detail: "IOrderedEnumerable<T> OrderBy(Func<T, TKey> keySelector)", documentation: "Sorts the elements of a sequence in ascending order." },
  { label: "FirstOrDefault", kind: "Method", insertText: "FirstOrDefault()", detail: "T? FirstOrDefault()", documentation: "Returns the first element of a sequence, or a default value." },
  { label: "ToString", kind: "Method", insertText: "ToString()", detail: "string? ToString()", documentation: "Returns a string that represents the current object." }
];

const CSHARP_KEYWORDS = [
  "abstract", "as", "async", "await", "base", "bool", "break", "byte", "case", "catch",
  "char", "checked", "class", "const", "continue", "decimal", "default", "delegate", "do",
  "double", "else", "enum", "event", "explicit", "extern", "false", "finally", "fixed",
  "float", "for", "foreach", "goto", "if", "implicit", "in", "int", "interface", "internal",
  "is", "lock", "long", "namespace", "new", "null", "object", "operator", "out", "override",
  "params", "private", "protected", "public", "readonly", "record", "ref", "return", "sbyte",
  "sealed", "short", "sizeof", "stackalloc", "static", "string", "struct", "switch", "this",
  "throw", "true", "try", "typeof", "uint", "ulong", "unchecked", "unsafe", "ushort", "using",
  "var", "virtual", "void", "volatile", "while"
];

const CSHARP_TYPES = [
  { label: "Console", detail: "class System.Console", doc: "Represents the standard input, output, and error streams." },
  { label: "Math", detail: "class System.Math", doc: "Provides constants and static methods for trigonometric, logarithmic, and common math functions." },
  { label: "BigInteger", detail: "struct System.Numerics.BigInteger", doc: "Represents an arbitrarily large signed integer." },
  { label: "List", detail: "class List<T>", doc: "Represents a strongly typed list of objects that can be accessed by index." },
  { label: "Dictionary", detail: "class Dictionary<TKey, TValue>", doc: "Represents a collection of keys and values." },
  { label: "HashSet", detail: "class HashSet<T>", doc: "Represents a set of unique values." },
  { label: "Queue", detail: "class Queue<T>", doc: "Represents a first-in, first-out collection of objects." },
  { label: "Stack", detail: "class Stack<T>", doc: "Represents a last-in, first-out collection of objects." },
  { label: "PriorityQueue", detail: "class PriorityQueue<TElement, TPriority>", doc: "Represents a collection of items that have a value and a priority." },
  { label: "StringBuilder", detail: "class System.Text.StringBuilder", doc: "Represents a mutable string of characters." },
  { label: "String", detail: "class System.String", doc: "Represents text as a sequence of UTF-16 code units." },
  { label: "Array", detail: "class System.Array", doc: "Provides methods for creating, manipulating, searching, and sorting arrays." },
  { label: "Exception", detail: "class System.Exception", doc: "Represents errors that occur during application execution." },
  { label: "Task", detail: "class System.Threading.Tasks.Task", doc: "Represents an asynchronous operation." }
];

const SNIPPETS = [
  {
    label: "solve",
    insertText: "public string Solve(string input)\n{\n\t$0\n\treturn \"\";\n}",
    detail: "Solution.Solve method snippet",
    doc: "Creates the Solve(string input) entry method expected by the runner."
  },
  {
    label: "cw",
    insertText: "Console.WriteLine(${1:value});",
    detail: "Console.WriteLine snippet",
    doc: "Expands to Console.WriteLine(...);"
  },
  {
    label: "for",
    insertText: "for (int ${1:i} = 0; ${1:i} < ${2:length}; ${1:i}++)\n{\n\t$0\n}",
    detail: "for loop snippet",
    doc: "Creates a standard indexed for loop."
  },
  {
    label: "foreach",
    insertText: "foreach (var ${1:item} in ${2:collection})\n{\n\t$0\n}",
    detail: "foreach loop snippet",
    doc: "Iterates over an enumerable collection."
  },
  {
    label: "if",
    insertText: "if (${1:condition})\n{\n\t$0\n}",
    detail: "if block snippet",
    doc: "Creates an if conditional statement."
  },
  {
    label: "class",
    insertText: "public class ${1:MyClass}\n{\n\t$0\n}",
    detail: "class declaration snippet",
    doc: "Creates a public C# class."
  },
  {
    label: "prop",
    insertText: "public ${1:int} ${2:MyProperty} { get; set; }",
    detail: "auto-property snippet",
    doc: "Creates an auto-implemented property."
  },
  {
    label: "svm",
    insertText: "public static void Main(string[] args)\n{\n\t$0\n}",
    detail: "Main entry point snippet",
    doc: "Creates a static Main method."
  }
];

function extractLocalSymbols(code: string): string[] {
  const symbols = new Set<string>();
  const regex = /\b(?:int|long|double|float|decimal|bool|string|char|var|BigInteger|List<[^>]+>|Dictionary<[^>]+>|\w+\[\])\s+([a-zA-Z_]\w*)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(code)) !== null) {
    if (!CSHARP_KEYWORDS.includes(match[1])) {
      symbols.add(match[1]);
    }
  }
  return Array.from(symbols);
}

export function registerCSharpIntelliSense(monaco: Monaco): void {
  if (registered) return;
  registered = true;

  const mapKind = (kind: MemberSpec["kind"]): monacoEditor.languages.CompletionItemKind => {
    switch (kind) {
      case "Method":
        return monaco.languages.CompletionItemKind.Method;
      case "Property":
        return monaco.languages.CompletionItemKind.Property;
      case "Field":
        return monaco.languages.CompletionItemKind.Field;
      case "Struct":
        return monaco.languages.CompletionItemKind.Struct;
      default:
        return monaco.languages.CompletionItemKind.Class;
    }
  };

  monaco.languages.registerCompletionItemProvider("csharp", {
    triggerCharacters: ["."],
    provideCompletionItems(model: monacoEditor.editor.ITextModel, position: monacoEditor.Position) {
      const textUntilPosition = model.getValueInRange({
        startLineNumber: position.lineNumber,
        startColumn: 1,
        endLineNumber: position.lineNumber,
        endColumn: position.column
      });

      const word = model.getWordUntilPosition(position);
      const range: monacoEditor.IRange = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn
      };

      // Member access after "." (e.g. Console. or list.)
      const memberMatch = textUntilPosition.match(/([a-zA-Z_]\w*)\.\w*$/);
      if (memberMatch) {
        const target = memberMatch[1];
        const members = TYPE_MEMBERS[target] ?? INSTANCE_MEMBERS;
        return {
          suggestions: members.map((m) => ({
            label: m.label,
            kind: mapKind(m.kind),
            insertText: m.insertText,
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: m.detail,
            documentation: m.documentation,
            range
          }))
        };
      }

      const suggestions: monacoEditor.languages.CompletionItem[] = [];

      for (const s of SNIPPETS) {
        suggestions.push({
          label: s.label,
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: s.insertText,
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          detail: s.detail,
          documentation: s.doc,
          range
        });
      }

      for (const t of CSHARP_TYPES) {
        suggestions.push({
          label: t.label,
          kind: monaco.languages.CompletionItemKind.Class,
          insertText: t.label,
          detail: t.detail,
          documentation: t.doc,
          range
        });
      }

      for (const kw of CSHARP_KEYWORDS) {
        suggestions.push({
          label: kw,
          kind: monaco.languages.CompletionItemKind.Keyword,
          insertText: kw,
          detail: "C# keyword",
          range
        });
      }

      for (const local of extractLocalSymbols(model.getValue())) {
        suggestions.push({
          label: local,
          kind: monaco.languages.CompletionItemKind.Variable,
          insertText: local,
          detail: "Local variable / parameter",
          range
        });
      }

      return { suggestions };
    }
  });

  monaco.languages.registerSignatureHelpProvider("csharp", {
    signatureHelpTriggerCharacters: ["(", ","],
    provideSignatureHelp(model: monacoEditor.editor.ITextModel, position: monacoEditor.Position) {
      const linePrefix = model.getValueInRange({
        startLineNumber: position.lineNumber,
        startColumn: 1,
        endLineNumber: position.lineNumber,
        endColumn: position.column
      });

      const callMatch = linePrefix.match(/([a-zA-Z_]\w*)\.([a-zA-Z_]\w*)\(([^()]*)$/);
      if (!callMatch) return null;

      const [, typeName, methodName, argsText] = callMatch;
      const member = TYPE_MEMBERS[typeName]?.find((m) => m.label === methodName);
      if (!member?.signatures?.length) return null;

      const activeParameter = argsText.trim() === "" ? 0 : argsText.split(",").length - 1;

      return {
        value: {
          signatures: member.signatures.map((sig) => ({
            label: sig.label,
            documentation: sig.doc,
            parameters: sig.parameters.map((p) => ({ label: p }))
          })),
          activeSignature: 0,
          activeParameter
        },
        dispose() {}
      };
    }
  });
}