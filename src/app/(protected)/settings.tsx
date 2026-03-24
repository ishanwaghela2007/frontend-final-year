import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useState, useEffect } from "react";
import * as LocalAuthentication from "expo-local-authentication";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

export default function Settings() {
  const router = useRouter();
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [profile, setProfile] = useState<{
    name: string;
    email: string;
    role: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = await AsyncStorage.getItem("userToken");
        if (!token) return;

        const res = await axios.get(
          `${process.env.EXPO_PUBLIC_API_URL}/api/v0/me`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        setProfile(res.data);
      } catch (err) {
        console.log("Failed to fetch profile", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleLogout = async () => {
    try {
      const token = await AsyncStorage.getItem("userToken");
      if (token) {
        await axios.post(
          `${process.env.EXPO_PUBLIC_API_URL}/api/v0/logout`,
          {},
          { headers: { Authorization: `Bearer ${token}` } },
        );
      }
    } catch (err) {
      console.log("Logout API error", err);
    } finally {
      await AsyncStorage.removeItem("userToken");
      router.replace("/login");
    }
  };

  const toggleBiometric = async () => {
    const compatible = await LocalAuthentication.hasHardwareAsync();

    if (!compatible) {
      alert("Biometric authentication not supported");
      return;
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: "Enable biometric lock",
    });

    if (result.success) {
      setBiometricEnabled(!biometricEnabled);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings</Text>

      {/* Profile Card */}
      <TouchableOpacity
        style={styles.profileCard}
        onPress={() => router.push("/profile")}
      >
        {loading ? (
          <ActivityIndicator color="#0F9D8A" />
        ) : (
          <View>
            <Text style={styles.name}>{profile?.name || "User"}</Text>
            <Text style={styles.email}>{profile?.email || ""}</Text>
            <Text style={styles.subtitle}>View profile & account details</Text>
          </View>
        )}
      </TouchableOpacity>

      <Text style={styles.section}>PREFERENCES</Text>

      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.itemTitle}>Notifications</Text>
          <Text style={styles.gray}>Push, Email, SMS</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.itemTitle}>Dark Mode</Text>
            <Text style={styles.gray}>Adjust app appearance</Text>
          </View>

          <Switch />
        </View>

        <View style={styles.divider} />

        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.itemTitle}>Biometric Lock</Text>
            <Text style={styles.gray}>Face ID / Fingerprint</Text>
          </View>

          <Switch value={biometricEnabled} onValueChange={toggleBiometric} />
        </View>
      </View>
      
      {profile?.role === "admin" && (
        <>
          <Text style={[styles.section, { marginTop: 24 }]}>ADMINISTRATOR</Text>
          <View style={styles.card}>
            <TouchableOpacity 
              style={styles.rowBetween}
              onPress={() => router.push("/signup")}
            >
              <View>
                <Text style={styles.itemTitle}>Add Staff</Text>
                <Text style={styles.gray}>Register new operators or admins</Text>
              </View>
              <Text style={{ fontSize: 20, color: '#94A3B8' }}>›</Text>
            </TouchableOpacity>
          </View>
        </>
      )}



      <Text style={styles.version}>Version 2.4.0 (Build 392)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F6F6",
    padding: 20,
  },

  title: {
    fontSize: 32,
    fontWeight: "700",
    marginBottom: 20,
  },

  profileCard: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
  },

  name: {
    fontSize: 18,
    fontWeight: "700",
  },

  email: {
    color: "#0F9D8A",
    marginTop: 2,
    fontSize: 14,
  },

  subtitle: {
    color: "#64748B",
    marginTop: 4,
  },

  section: {
    color: "#64748B",
    marginBottom: 10,
  },

  card: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 16,
  },

  row: {
    marginBottom: 10,
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 10,
  },

  itemTitle: {
    fontSize: 16,
    fontWeight: "600",
  },

  gray: {
    color: "#64748B",
  },

  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 10,
  },

  logout: {
    marginTop: 30,
    backgroundColor: "white",
    padding: 20,
    borderRadius: 16,
  },

  logoutText: {
    color: "#EF4444",
    fontWeight: "600",
  },

  version: {
    textAlign: "center",
    marginTop: 20,
    color: "#64748B",
  },
});
