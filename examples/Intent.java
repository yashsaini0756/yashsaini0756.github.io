import java.util.*;

public class Intent {
    static final Map<String, Set<String>> KEYS = new LinkedHashMap<>();
    static {
        KEYS.put("web", Set.of("website", "html", "css", "browser"));
        KEYS.put("android", Set.of("android", "kotlin", "mobile", "phone"));
        KEYS.put("ai", Set.of("ai", "model", "agent", "prompt"));
    }
    static String classify(String text) {
        Set<String> words = new HashSet<>(
            Arrays.asList(text.toLowerCase(Locale.ROOT).split("\\s+")));
        String best = "unknown";
        int high = 0;
        for (var entry : KEYS.entrySet()) {
            int score = 0;
            for (String key : entry.getValue())
                if (words.contains(key)) score++;
            if (score > high) { high = score; best = entry.getKey(); }
        }
        return best;
    }
    public static void main(String[] args) {
        System.out.println(classify(args.length == 0
            ? "ai agent" : String.join(" ", args)));
    }
}
