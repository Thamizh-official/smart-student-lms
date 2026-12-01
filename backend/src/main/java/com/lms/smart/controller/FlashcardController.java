package com.lms.smart.controller;

import com.lms.smart.model.Flashcard;
import com.lms.smart.model.FlashcardDeck;
import com.lms.smart.repository.FlashcardDeckRepository;
import com.lms.smart.repository.FlashcardRepository;
import com.lms.smart.service.GeminiService;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/flashcards")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class FlashcardController {

    private final FlashcardDeckRepository deckRepository;
    private final FlashcardRepository cardRepository;
    private final GeminiService geminiService;
    private final ObjectMapper objectMapper;

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<FlashcardDeck>> getDecks(@PathVariable Long userId) {
        return ResponseEntity.ok(deckRepository.findByUserId(userId));
    }

    @GetMapping("/deck/{deckId}")
    public ResponseEntity<List<Flashcard>> getCards(@PathVariable Long deckId) {
        return ResponseEntity.ok(cardRepository.findByDeckId(deckId));
    }

    @PostMapping("/deck")
    public ResponseEntity<FlashcardDeck> createDeck(@RequestBody FlashcardDeck deck) {
        return ResponseEntity.ok(deckRepository.save(deck));
    }

    @PostMapping("/card")
    public ResponseEntity<Flashcard> createCard(@RequestBody Flashcard card) {
        return ResponseEntity.ok(cardRepository.save(card));
    }

    @PutMapping("/card/{id}")
    public ResponseEntity<?> updateCardStatus(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        Optional<Flashcard> cardOpt = cardRepository.findById(id);
        if (cardOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Flashcard card = cardOpt.get();
        card.setStatus(payload.getOrDefault("status", "NEW")); // NEW, LEARNING, MASTERED
        return ResponseEntity.ok(cardRepository.save(card));
    }

    @PostMapping("/generate-ai")
    public ResponseEntity<?> generateFlashcards(@RequestBody Map<String, String> payload) {
        Long userId = Long.parseLong(payload.get("userId"));
        Long noteId = payload.containsKey("noteId") ? Long.parseLong(payload.get("noteId")) : null;
        String topic = payload.getOrDefault("topic", "General Topic");
        String referenceText = payload.getOrDefault("referenceText", "Terms and concepts.");

        String prompt = "Create a set of 3 flashcards for study revisions on the topic: '" + topic + "'. " +
                "Context/Notes details: '" + referenceText + "'. " +
                "Respond ONLY with a JSON array structured exactly as:\n" +
                "[\n" +
                "  {\n" +
                "    \"front\": \"Question or Term\",\n" +
                "    \"back\": \"Definition or Answer\"\n" +
                "  }\n" +
                "]";

        String jsonResponse = geminiService.generateContent(prompt);
        jsonResponse = jsonResponse.trim();
        if (jsonResponse.startsWith("```json")) {
            jsonResponse = jsonResponse.substring(7);
        }
        if (jsonResponse.endsWith("```")) {
            jsonResponse = jsonResponse.substring(0, jsonResponse.length() - 3);
        }
        jsonResponse = jsonResponse.trim();

        try {
            List<Map<String, String>> parsedCards = objectMapper.readValue(jsonResponse, new TypeReference<List<Map<String, String>>>() {});
            
            // Create a new Deck
            FlashcardDeck deck = FlashcardDeck.builder()
                    .userId(userId)
                    .noteId(noteId)
                    .title("AI: " + topic)
                    .build();
            FlashcardDeck savedDeck = deckRepository.save(deck);

            // Create cards inside the Deck
            for (Map<String, String> cMap : parsedCards) {
                Flashcard card = Flashcard.builder()
                        .deckId(savedDeck.getId())
                        .front(cMap.get("front"))
                        .back(cMap.get("back"))
                        .status("NEW")
                        .build();
                cardRepository.save(card);
            }

            return ResponseEntity.ok(savedDeck);

        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of(
                "message", "Failed to parse generated flashcards. Try again.",
                "rawResult", jsonResponse,
                "error", e.getMessage()
            ));
        }
    }
}
