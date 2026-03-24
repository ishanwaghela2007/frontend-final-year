import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

export default function LiveFeed() {
  const [apiMessage, setApiMessage] = useState("");
  const [activeCam, setActiveCam] = useState({
    id: "CAM-01",
    name: "Packaging Line",
    image: "https://images.unsplash.com/photo-1581093458791-9d15482442f4",
  });

  const cameras = [
    {
      id: "CAM-01",
      name: "Packaging",
      image: "https://images.unsplash.com/photo-1581093458791-9d15482442f4",
    },
    {
      id: "CAM-02",
      name: "Loading Dock",
      image: "https://images.unsplash.com/photo-1565043666747-69f6646db940",
    },
    {
      id: "CAM-03",
      name: "Assembly",
      image: "https://images.unsplash.com/photo-1581091012184-5c37e3c7f5c9",
    },
    {
      id: "CAM-04",
      name: "QC Station",
      image: "https://images.unsplash.com/photo-1581092334607-4b5a04e3d1b7",
    },
  ];

  useEffect(() => {
    const fetchCameraAuth = async () => {
      try {
        setApiMessage("Connecting...");
        const token = await AsyncStorage.getItem("userToken");
        const num = activeCam.id.split("-")[1].replace(/^0+/, "");

        const res = await axios.get(
          `${process.env.EXPO_PUBLIC_API_URL}/api/v0/cctv/stream/channel${num}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        setApiMessage(res.data.message || `Connected to Channel ${num}`);
      } catch (err) {
        if (axios.isAxiosError(err) && err.response) {
          setApiMessage(
            "Access Error: " + (err.response.data.error || "Denied"),
          );
        } else {
          setApiMessage("Failed to reach camera server.");
        }
      }
    };

    fetchCameraAuth();
  }, [activeCam]);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Live Feed</Text>
      <Text style={styles.subtitle}>Monitor camera streams in real time</Text>

      {/* Active Stream */}
      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.cardTitle}>Active Stream</Text>
          <View style={styles.liveBadge}>
            <Text style={styles.liveText}>● Live</Text>
          </View>
        </View>

        <Text style={styles.cameraName}>
          {activeCam.id} {activeCam.name}
        </Text>
        {apiMessage ? (
          <Text
            style={{ marginBottom: 10, color: "#0F9D8A", fontWeight: "600" }}
          >
            Backend Status: {apiMessage}
          </Text>
        ) : null}

        <Image source={{ uri: activeCam.image }} style={styles.mainStream} />
      </View>

      {/* Camera Grid */}
      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.cardTitle}>Select Stream</Text>
          <Text style={styles.gray}>{cameras.length} cameras</Text>
        </View>

        <View style={styles.grid}>
          {cameras.map((cam) => (
            <TouchableOpacity
              key={cam.id}
              style={styles.camCard}
              onPress={() => setActiveCam(cam)}
            >
              <Image source={{ uri: cam.image }} style={styles.camImage} />
              <Text style={styles.camText}>
                {cam.id} {cam.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F2F4F5", padding: 20 },

  title: { fontSize: 30, fontWeight: "700", color: "#0F172A" },
  subtitle: { color: "#64748B", marginBottom: 20 },

  card: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  cardTitle: { fontSize: 18, fontWeight: "600" },

  gray: { color: "#64748B" },

  liveBadge: {
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },

  liveText: { color: "#DC2626" },

  cameraName: { color: "#64748B", marginVertical: 10 },

  mainStream: {
    width: "100%",
    height: 200,
    borderRadius: 12,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  camCard: {
    width: "48%",
    marginTop: 10,
  },

  camImage: {
    width: "100%",
    height: 100,
    borderRadius: 12,
  },

  camText: {
    marginTop: 4,
    color: "white",
    position: "absolute",
    bottom: 8,
    left: 8,
    fontWeight: "600",
  },
});
