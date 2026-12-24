window.CODE_EXAMPLES = {
  "cpp": {
    "file": "intent.cpp",
    "code": "#include <algorithm>\n#include <cctype>\n#include <iostream>\n#include <sstream>\n#include <string>\n#include <unordered_set>\n#include <vector>\n\nstd::string classify(std::string text) {\n    for (char& c : text)\n        c = static_cast<char>(std::tolower(static_cast<unsigned char>(c)));\n    std::istringstream input(text);\n    std::unordered_set<std::string> words;\n    for (std::string word; input >> word;) words.insert(word);\n    const std::vector<std::pair<std::string, std::vector<std::string>>> keys = {\n        {\"web\", {\"website\", \"html\", \"css\", \"browser\"}},\n        {\"android\", {\"android\", \"kotlin\", \"mobile\", \"phone\"}},\n        {\"ai\", {\"ai\", \"model\", \"agent\", \"prompt\"}}\n    };\n    std::string best = \"unknown\";\n    int high = 0;\n    for (const auto& [name, terms] : keys) {\n        int score = 0;\n        for (const auto& term : terms) score += words.count(term) ? 1 : 0;\n        if (score > high) { high = score; best = name; }\n    }\n    return best;\n}\n\nint main(int argc, char** argv) {\n    std::string text;\n    for (int i = 1; i < argc; ++i) text += std::string(argv[i]) + \" \";\n    std::cout << classify(argc > 1 ? text : \"ai agent\") << '\\n';\n}",
    "source": "examples/intent.cpp",
    "steps": [
      "Read text",
      "Normalize words",
      "Score keywords",
      "Select intent",
      "Return label"
    ]
  },
  "java": {
    "file": "Intent.java",
    "code": "import java.util.*;\n\npublic class Intent {\n    static final Map<String, Set<String>> KEYS = new LinkedHashMap<>();\n    static {\n        KEYS.put(\"web\", Set.of(\"website\", \"html\", \"css\", \"browser\"));\n        KEYS.put(\"android\", Set.of(\"android\", \"kotlin\", \"mobile\", \"phone\"));\n        KEYS.put(\"ai\", Set.of(\"ai\", \"model\", \"agent\", \"prompt\"));\n    }\n    static String classify(String text) {\n        Set<String> words = new HashSet<>(\n            Arrays.asList(text.toLowerCase(Locale.ROOT).split(\"\\\\s+\")));\n        String best = \"unknown\";\n        int high = 0;\n        for (var entry : KEYS.entrySet()) {\n            int score = 0;\n            for (String key : entry.getValue())\n                if (words.contains(key)) score++;\n            if (score > high) { high = score; best = entry.getKey(); }\n        }\n        return best;\n    }\n    public static void main(String[] args) {\n        System.out.println(classify(args.length == 0\n            ? \"ai agent\" : String.join(\" \", args)));\n    }\n}",
    "source": "examples/Intent.java",
    "steps": [
      "Read text",
      "Normalize words",
      "Score keywords",
      "Select intent",
      "Return label"
    ]
  },
  "python": {
    "file": "intent.py",
    "code": "import sys\n\nKEYWORDS = {\n    \"web\": (\"website\", \"html\", \"css\", \"browser\"),\n    \"android\": (\"android\", \"kotlin\", \"mobile\", \"phone\"),\n    \"ai\": (\"ai\", \"model\", \"agent\", \"prompt\"),\n}\n\ndef classify(text: str) -> str:\n    words = set(text.lower().split())\n    scores = {name: len(words.intersection(keys))\n              for name, keys in KEYWORDS.items()}\n    best = max(scores, key=scores.get)\n    return best if scores[best] else \"unknown\"\n\nif __name__ == \"__main__\":\n    print(classify(\" \".join(sys.argv[1:]) or \"ai agent\"))",
    "source": "examples/intent.py",
    "steps": [
      "Read text",
      "Normalize words",
      "Score keywords",
      "Select intent",
      "Return label"
    ]
  }
};
