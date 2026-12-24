#include <algorithm>
#include <cctype>
#include <iostream>
#include <sstream>
#include <string>
#include <unordered_set>
#include <vector>

std::string classify(std::string text) {
    for (char& c : text)
        c = static_cast<char>(std::tolower(static_cast<unsigned char>(c)));
    std::istringstream input(text);
    std::unordered_set<std::string> words;
    for (std::string word; input >> word;) words.insert(word);
    const std::vector<std::pair<std::string, std::vector<std::string>>> keys = {
        {"web", {"website", "html", "css", "browser"}},
        {"android", {"android", "kotlin", "mobile", "phone"}},
        {"ai", {"ai", "model", "agent", "prompt"}}
    };
    std::string best = "unknown";
    int high = 0;
    for (const auto& [name, terms] : keys) {
        int score = 0;
        for (const auto& term : terms) score += words.count(term) ? 1 : 0;
        if (score > high) { high = score; best = name; }
    }
    return best;
}

int main(int argc, char** argv) {
    std::string text;
    for (int i = 1; i < argc; ++i) text += std::string(argv[i]) + " ";
    std::cout << classify(argc > 1 ? text : "ai agent") << '\n';
}
