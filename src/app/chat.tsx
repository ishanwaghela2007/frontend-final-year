import React, { useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { GlassView } from "expo-glass-effect";
import { BlurView } from "expo-blur";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { jwtDecode } from "jwt-decode";

export default function Chat() {
  const flatListRef = useRef<FlatList>(null);

  const [message, setMessage] = useState("");
  const [staffReplyEnabled, setStaffReplyEnabled] = useState(false);

  const [messages, setMessages] = useState<any[]>([]);
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  React.useEffect(() => {
    let socket: WebSocket;

    const connectToChat = async () => {
      const token = await AsyncStorage.getItem("userToken");
      if (token) {
        try {
          // jwtDecode only unwraps the payload, it doesn't verify the signature!
          const decoded: any = jwtDecode(token);
          if (decoded.role === "admin") {
            setIsAdmin(true);
          }
        } catch (e) {
          console.log("Failed to decode token", e);
        }
      }

      const chatWsUrl = `${process.env.EXPO_PUBLIC_API_URL!.replace("https://", "wss://").replace("http://", "ws://")}/ws/chat?token=${token}`;
      console.log("🔌 Connecting to Chat WS:", chatWsUrl);
      socket = new WebSocket(chatWsUrl);

      socket.onopen = () => {
        console.log("Connected to chat");
      };

      socket.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data);
          if (data.type === "cmd") {
            if (data.content === "close") setStaffReplyEnabled(false);
            if (data.content === "open") setStaffReplyEnabled(true);
          } else if (data.type === "msg") {
            setMessages((prev) => [
              {
                id: Date.now().toString() + Math.random().toString(),
                text: data.content,
                sender: data.role === "admin" ? "admin" : "staff",
                time: new Date(),
              },
              ...prev,
            ]);
            setTimeout(() => {
              flatListRef.current?.scrollToOffset({
                offset: 0,
                animated: true,
              });
            }, 50);
          }
        } catch (error) {
          console.log("Error parsing message", error);
        }
      };

      socket.onclose = () => {
        console.log("Disconnected from chat");
      };

      setWs(socket);
    };

    connectToChat();

    return () => {
      if (socket) socket.close();
    };
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const sendMessage = () => {
    if (!message.trim() || (!staffReplyEnabled && !isAdmin) || !ws) return;

    ws.send(JSON.stringify({ type: "msg", content: message }));

    setMessage("");
  };

  const renderItem = ({ item }: { item: any }) => {
    const isAdmin = item.sender === "admin";

    return (
      <View
        style={[
          styles.messageWrapper,
          isAdmin ? styles.adminAlign : styles.staffAlign,
        ]}
      >
        <View
          style={[
            styles.messageBubble,
            isAdmin ? styles.adminBubble : styles.staffBubble,
          ]}
        >
          <Text style={isAdmin ? styles.adminText : styles.staffText}>
            {item.text}
          </Text>
        </View>

        {/* Timestamp */}
        <Text style={styles.timestamp}>{formatTime(item.time)}</Text>
      </View>
    );
  };

  const FloatingInput = (
    <>
      <TextInput
        placeholder={
          staffReplyEnabled || isAdmin ? "Type a message..." : "Replies disabled by admin"
        }
        style={styles.input}
        value={message}
        onChangeText={setMessage}
        editable={staffReplyEnabled || isAdmin}
      />

      <TouchableOpacity
        style={[styles.sendBtn, !staffReplyEnabled && !isAdmin && { opacity: 0.4 }]}
        onPress={sendMessage}
        disabled={!staffReplyEnabled && !isAdmin}
      >
        <Text style={{ color: "white", fontSize: 18 }}>➤</Text>
      </TouchableOpacity>
    </>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      {/* Toggle */}
      {isAdmin && (
        <View style={styles.toggleContainer}>
          <Text style={styles.toggleLabel}>Staff Reply</Text>

          <TouchableOpacity
            style={[
              styles.toggleButton,
              staffReplyEnabled ? styles.toggleOn : styles.toggleOff,
            ]}
            onPress={() => {
              const newState = !staffReplyEnabled;
              setStaffReplyEnabled(newState);
              if (ws) {
                ws.send(
                  JSON.stringify({
                    type: "cmd",
                    content: newState ? "open" : "close",
                  }),
                );
              }
            }}
          >
            <Text style={styles.toggleText}>
              {staffReplyEnabled ? "ON" : "OFF"}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Chat */}
      <FlatList
        ref={flatListRef}
        data={messages}
        inverted
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
      />

      {/* Floating input */}
      <View style={styles.floatingContainer}>
        {Platform.OS === "ios" ? (
          <GlassView colorScheme="light" style={styles.glassBar}>
            {FloatingInput}
          </GlassView>
        ) : (
          <BlurView intensity={90} tint="light" style={styles.glassBar}>
            {FloatingInput}
          </BlurView>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EEF2F3",
  },

  listContainer: {
    padding: 20,
    paddingBottom: 120,
  },

  messageWrapper: {
    marginBottom: 12,
  },

  adminAlign: {
    alignItems: "flex-end",
  },

  staffAlign: {
    alignItems: "flex-start",
  },

  messageBubble: {
    maxWidth: "75%",
    padding: 14,
    borderRadius: 14,
  },

  adminBubble: {
    backgroundColor: "#0F9D8A",
  },

  staffBubble: {
    backgroundColor: "#E5E7EB",
  },

  adminText: {
    color: "white",
  },

  staffText: {
    color: "#111",
  },

  timestamp: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 4,
  },

  toggleContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 10,
  },

  toggleLabel: {
    marginRight: 10,
    fontWeight: "600",
  },

  toggleButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },

  toggleOn: {
    backgroundColor: "#10B981",
  },

  toggleOff: {
    backgroundColor: "#EF4444",
  },

  toggleText: {
    color: "white",
    fontWeight: "600",
  },

  floatingContainer: {
    position: "absolute",
    bottom: 20,
    left: 15,
    right: 15,
  },

  glassBar: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 30,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "rgba(255,255,255,0.35)",
  },

  input: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 16,
  },

  sendBtn: {
    backgroundColor: "#0F9D8A",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
});
