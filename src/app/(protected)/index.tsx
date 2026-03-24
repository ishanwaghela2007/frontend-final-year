import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from "react-native";
import React, { useState, useEffect } from "react";
import { useRouter } from "expo-router";

export default function Home() {
  const router = useRouter();
  const [totalInspections, setTotalInspections] = useState("0");

  useEffect(() => {
    let ws: WebSocket;
    let reconnectTimer: NodeJS.Timeout;

    const connect = () => {
      const mlUrl = process.env.EXPO_PUBLIC_ML_API_URL || process.env.EXPO_PUBLIC_API_URL;
      const wsUrl = mlUrl!.replace(
        "https://",
        "wss://",
      ).replace("http://", "ws://");
      console.log("🔌 Connecting to Stats WS:", `${wsUrl}/ws/stats`);
      ws = new WebSocket(`${wsUrl}/ws/stats`);

      ws.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data);
          setTotalInspections(data.total_tubs.toString());
          console.log("Stats WS: Total inspections updated to:", data.total_tubs);
        } catch (err) {}
      };

      ws.onclose = () => {
        console.log("Stats WebSocket closed. Reconnecting...");
        reconnectTimer = setTimeout(connect, 3000);
      };

      ws.onerror = (err) => {
        console.log("Stats WebSocket error:", err);
      };
    };

    connect();

    return () => {
      if (ws) ws.close();
      if (reconnectTimer) clearTimeout(reconnectTimer);
    };
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Dashboard</Text>
      </View>

      {/* Efficiency Card */}
      <View style={styles.bigCard}>
        <View>
          <Text style={styles.cardLabel}>Overall Efficiency</Text>
          <Text style={styles.cardTitle}>Optimal</Text>
        </View>

        <View style={styles.circle}>
          <Text style={styles.percent}>92%</Text>
        </View>
      </View>

      {/* Grid Cards */}
      <View style={styles.grid}>
        {/* Total Inspections */}
        <View style={styles.smallCard}>
          <Text style={styles.cardLabel}>Total Inspections</Text>
          <Text style={styles.bigNumber}>{totalInspections}</Text>
        </View>

        {/* Chat Button */}
        <TouchableOpacity
          style={styles.smallCard}
          activeOpacity={0.8}
          onPress={() => router.push("/chat")}
        >
          <Text style={styles.cardLabel}>Factory Chat</Text>
          <Image
            source={require("@/assets/navigation-image/feedback/feedback.png")}
            style={styles.chatImage}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: "#EEF2F3",
    flexGrow: 1,
  },

  header: {
    marginBottom: 20,
  },

  title: {
    fontSize: 34,
    fontWeight: "700",
    color: "#0F172A",
  },

  adminBadge: {
    backgroundColor: "#F59E0B",
    alignSelf: "flex-start",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 10,
  },

  adminText: {
    fontWeight: "600",
    color: "#1F2937",
  },

  bigCard: {
    backgroundColor: "white",
    borderRadius: 20,
    padding: 24,
    marginTop: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  cardLabel: {
    color: "#6B7280",
    fontSize: 16,
  },

  cardTitle: {
    fontSize: 36,
    fontWeight: "700",
    color: "#111827",
    marginTop: 6,
  },

  circle: {
    width: 90,
    height: 90,
    borderRadius: 50,
    borderWidth: 8,
    borderColor: "#10B981",
    alignItems: "center",
    justifyContent: "center",
  },

  percent: {
    fontSize: 22,
    fontWeight: "700",
    color: "#10B981",
  },

  grid: {
    flexDirection: "row",
    gap: 16,
    marginTop: 20,
  },

  smallCard: {
    flex: 1,
    backgroundColor: "white",
    borderRadius: 20,
    padding: 20,
  },

  bigNumber: {
    fontSize: 32,
    fontWeight: "700",
    marginTop: 10,
    color: "#111827",
  },

  chatText: {
    fontSize: 28,
    fontWeight: "700",
    marginTop: 10,
    color: "#111827",
  },

  chatImage: {
    width: 60,
    height: 60,
    alignSelf: "center",
    marginTop: 15,
  },
});
