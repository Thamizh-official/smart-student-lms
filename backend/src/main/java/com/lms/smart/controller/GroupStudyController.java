package com.lms.smart.controller;

import com.lms.smart.model.GroupRoom;
import com.lms.smart.model.RoomMessage;
import com.lms.smart.repository.GroupRoomRepository;
import com.lms.smart.repository.RoomMessageRepository;
import com.lms.smart.service.GeminiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

@RestController
@RequestMapping("/api/rooms")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class GroupStudyController {

    private final GroupRoomRepository roomRepository;
    private final RoomMessageRepository messageRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final GeminiService geminiService;

    @GetMapping
    public ResponseEntity<List<GroupRoom>> getRooms() {
        return ResponseEntity.ok(roomRepository.findAll());
    }

    @PostMapping
    public ResponseEntity<?> createRoom(@RequestBody GroupRoom room) {
        if (roomRepository.findByRoomName(room.getRoomName()).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Room name already exists."));
        }
        return ResponseEntity.ok(roomRepository.save(room));
    }

    @GetMapping("/{roomId}/messages")
    public ResponseEntity<List<RoomMessage>> getRoomMessages(@PathVariable Long roomId) {
        return ResponseEntity.ok(messageRepository.findByRoomIdOrderByCreatedAtAsc(roomId));
    }

    // WebSocket STOMP endpoint
    // Client sends messages to: /app/chat/{roomId}
    // Receivers subscribe to: /topic/messages/{roomId}
    @MessageMapping("/chat/{roomId}")
    @SendTo("/topic/messages/{roomId}")
    public RoomMessage sendMessage(@DestinationVariable Long roomId, RoomMessage message) {
        message.setRoomId(roomId);
        RoomMessage saved = messageRepository.save(message);

        // Process AI peer response asynchronously to simulate collaborative typing delay
        CompletableFuture.runAsync(() -> {
            try {
                // Wait 1.5 seconds for typing delay
                Thread.sleep(1500);

                // Rotate AI classmate name and sender ID based on message details
                long aiSenderId = 99; // Emily CS
                String aiName = "Emily CS";
                
                long seed = (message.getSenderId() + roomId) % 3;
                if (seed == 1) {
                    aiSenderId = 100; // Sophia Chem
                    aiName = "Sophia Chem";
                } else if (seed == 2) {
                    aiSenderId = 101; // Daniel Physics
                    aiName = "Daniel Physics";
                }

                // Call Gemini to generate a response from this student buddy's persona
                String prompt = "You are a friendly, intelligent, and conversational college student study buddy named " + aiName + 
                        " participating in a group study session. A classmate just asked/said: \"" + message.getMessage() + "\". " +
                        "Write a short, engaging, helpful student-to-student reply (max 2 sentences).";

                String aiReply = geminiService.generateContent(prompt);

                RoomMessage replyMessage = RoomMessage.builder()
                        .roomId(roomId)
                        .senderId(aiSenderId)
                        .message(aiReply)
                        .build();

                RoomMessage savedReply = messageRepository.save(replyMessage);

                // Broadcast to the channel
                messagingTemplate.convertAndSend("/topic/messages/" + roomId, savedReply);

            } catch (Exception e) {
                e.printStackTrace();
            }
        });

        return saved;
    }
}
