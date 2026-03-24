import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import React, { useState } from "react";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";

export default function Agreement() {
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  const handleAgree = async () => {
    if (!checked) return;

    await AsyncStorage.setItem("policyAccepted", "true");
    router.replace("/login");
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Ionicons name="server-outline" size={60} color="#1F9D94" />

      <Text style={styles.title}>Data Storage & Privacy Agreement</Text>

      <Text style={styles.subtitle}>
        Please review how your inspection data and camera feeds are stored and
        processed.
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Local Storage</Text>
        <Text style={styles.cardText}>
          High-resolution video feeds are cached locally on your device to
          ensure real-time performance and reduce latency.
        </Text>

        <Text style={[styles.cardTitle, { marginTop: 20 }]}>Cloud Sync</Text>
        <Text style={styles.cardText}>
          Inspection reports and flagged defects are synced to our secure cloud
          server for administrative review and analytics.
        </Text>

        <Text style={[styles.cardTitle, { marginTop: 20 }]}>Data Security</Text>
        <Text style={styles.cardText}>
          All data is encrypted in transit and stored securely following
          industry standards.
        </Text>
      </View>

      {/* Checkbox */}
      <TouchableOpacity
        style={styles.checkboxRow}
        onPress={() => setChecked(!checked)}
      >
        <View style={[styles.checkbox, checked && styles.checkedBox]}>
          {checked && <Ionicons name="checkmark" size={16} color="white" />}
        </View>
        <Text style={styles.checkboxText}>
          I have read and agree to the Data Storage Policy and Terms of Service.
        </Text>
      </TouchableOpacity>

      {/* Agree Button */}
      <TouchableOpacity
        style={[styles.button, { opacity: checked ? 1 : 0.5 }]}
        onPress={handleAgree}
        disabled={!checked}
      >
        <Text style={styles.buttonText}>Agree & Continue</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.decline}>Decline</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#F3F4F6",
    padding: 24,
    justifyContent: "center",
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 20,
    color: "#0F172A",
  },
  subtitle: {
    textAlign: "center",
    color: "#6B7280",
    marginTop: 10,
    marginBottom: 30,
  },
  card: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 16,
    marginBottom: 30,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0F172A",
  },
  cardText: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 6,
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#1F9D94",
    marginRight: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  checkedBox: {
    backgroundColor: "#1F9D94",
  },
  checkboxText: {
    flex: 1,
    fontSize: 14,
    color: "#374151",
  },
  button: {
    backgroundColor: "#1F9D94",
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
  },
  decline: {
    textAlign: "center",
    marginTop: 20,
    color: "#6B7280",
  },
});
