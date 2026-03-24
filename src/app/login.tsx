import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
  Image,
} from "react-native";
import React, { useRef, useState, useEffect } from "react";
import { Alert } from "react-native";
import axios from "axios";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";

export default function Login() {
  const router = useRouter();
  useEffect(() => {
    const checkPolicy = async () => {
      const accepted = await AsyncStorage.getItem("policyAccepted");

      if (!accepted) {
        router.replace("/agreement");
      }
    };

    checkPolicy();
  }, []);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [secure, setSecure] = useState(true);

  const passwordRef = useRef<TextInput>(null);

  const handleLogin = async () => {
    try {
      const res = await axios.post(
        `${process.env.EXPO_PUBLIC_API_URL}/api/v0/login`,
        {
          email,
          password,
        },
      );

      await AsyncStorage.setItem("userToken", res.data.token);
      router.replace("/(protected)");
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        Alert.alert(
          "Login Failed",
          error.response.data.error || "Invalid credentials",
        );
      } else {
        Alert.alert("Error", "Could not connect to the auth server");
      }
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          {/* Logo */}
          <Image
            source={require("../../assets/icon/ios/ios-light.png")}
            style={styles.logoBox}
          />

          {/* Title */}
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>
            Enter your credentials to access the dashboard
          </Text>

          {/* Email */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              placeholder="operator@factory.com"
              placeholderTextColor="#9CA3AF"
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
              blurOnSubmit={false}
            />
          </View>

          {/* Password */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Password</Text>

            <View style={styles.passwordWrapper}>
              <TextInput
                ref={passwordRef}
                placeholder="••••••••"
                placeholderTextColor="#9CA3AF"
                style={styles.passwordInput}
                secureTextEntry={secure}
                value={password}
                onChangeText={setPassword}
                returnKeyType="done"
                onSubmitEditing={handleLogin}
              />

              <TouchableOpacity
                onPress={() => setSecure(!secure)}
                style={styles.eyeIcon}
              >
                <Ionicons
                  name={secure ? "eye-off-outline" : "eye-outline"}
                  size={22}
                  color="#6B7280"
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Forgot */}
          <TouchableOpacity>
            <Text style={styles.forgot}>Forgot Password?</Text>
          </TouchableOpacity>

          {/* Button */}
          <TouchableOpacity style={styles.button} onPress={handleLogin}>
            <Text style={styles.buttonText}>Sign In</Text>
          </TouchableOpacity>

          {/* Footer */}
          <Text style={styles.footer}>
            Don't have an account?{" "}
            <Text style={styles.contact}>Contact Admin</Text>
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 24,
    justifyContent: "center",
  },
  logoBox: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: "#1F9D94",
    alignSelf: "center",
    marginBottom: 30,
  },
  title: {
    fontSize: 30,
    fontWeight: "700",
    textAlign: "center",
    color: "#0F172A",
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    color: "#6B7280",
    marginTop: 8,
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 8,
    color: "#0F172A",
  },
  input: {
    backgroundColor: "#E5E7EB",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 14,
    fontSize: 16,
    color: "#0F172A",
  },
  passwordWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E5E7EB",
    borderRadius: 14,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 16,
    fontSize: 16,
    color: "#0F172A",
  },
  eyeIcon: {
    paddingHorizontal: 16,
  },
  forgot: {
    textAlign: "right",
    color: "#1F9D94",
    fontWeight: "500",
    marginBottom: 30,
  },
  button: {
    backgroundColor: "#1F9D94",
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: "center",
    elevation: 3,
  },
  buttonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
  },
  footer: {
    textAlign: "center",
    marginTop: 30,
    color: "#6B7280",
    fontSize: 15,
  },
  contact: {
    color: "#1F9D94",
    fontWeight: "600",
  },
});
