import { useEffect } from "react";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { View, ActivityIndicator } from "react-native";

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    const checkFlow = async () => {
      // CLEAR ALL STORAGE TEMPORARILY
      // await AsyncStorage.clear();

      const accepted = await AsyncStorage.getItem("policyAccepted");
      const token = await AsyncStorage.getItem("userToken");

      console.log("DEBUG -- Routing check:");
      console.log("Accepted policy:", accepted);
      console.log("User Token:", token);

      if (!accepted) {
        console.log("-> Routing to /agreement");
        router.replace("/agreement");
      } else if (!token) {
        console.log("-> Routing to /login");
        router.replace("/login");
      } else if (token) {
        console.log("-> Routing to /(protected)");
        router.replace("/(protected)");
      }
    };

    checkFlow();
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <ActivityIndicator size="large" />
    </View>
  );
}
