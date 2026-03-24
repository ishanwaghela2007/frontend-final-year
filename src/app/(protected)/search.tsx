import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
  Platform,
  FlatList,
} from "react-native";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

export default function InspectionSearch() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<any>(null);
  const [suggestions, setSuggestions] = useState<any[]>([]);

  const [stats, setStats] = useState<{
    total_tubs: number;
    company_counts: Record<string, number>;
  }>({
    total_tubs: 0,
    company_counts: {},
  });

  React.useEffect(() => {
    let ws: WebSocket;
    let reconnectTimer: NodeJS.Timeout;

    const connect = () => {
      const mlUrl = process.env.EXPO_PUBLIC_ML_API_URL || process.env.EXPO_PUBLIC_API_URL;
      const wsUrl = mlUrl!.replace(
        "https://",
        "wss://",
      ).replace("http://", "ws://");
      ws = new WebSocket(`${wsUrl}/ws/stats`);

      ws.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data);
          setStats(data);
        } catch (err) {}
      };

      ws.onclose = () => {
        reconnectTimer = setTimeout(connect, 3000);
      };
    };

    connect();

    return () => {
      if (ws) ws.close();
      if (reconnectTimer) clearTimeout(reconnectTimer);
    };
  }, []);

  const reports = Object.keys(stats.company_counts).map((company) => ({
    company: company,
    line: "YOLO V11 Vision",
    status: "Detected",
    match: 100,
    count: stats.company_counts[company],
  }));

  const generateReport = async () => {
    const rows = Object.keys(stats.company_counts)
      .map(
        (c) =>
          `<tr><td style="border: 1px solid #ddd; padding: 8px;">${c}</td><td style="border: 1px solid #ddd; padding: 8px;">${stats.company_counts[c]}</td></tr>`,
      )
      .join("");

    const htmlContent = `
      <html>
        <head>
          <style>
            body { font-family: 'Helvetica', sans-serif; padding: 20px; }
            h1 { color: #0F9D8A; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background-color: #f2f2f2; border: 1px solid #ddd; padding: 8px; text-align: left; }
          </style>
        </head>
        <body>
          <h1>Monthly Tub Inspection Report</h1>
          <p>Total Tubs Detected: <strong>${stats.total_tubs}</strong></p>
          <table>
            <tr><th>Company Brand</th><th>Quantity Detected</th></tr>
            ${rows}
          </table>
        </body>
      </html>
    `;

    try {
      const { uri } = await Print.printToFileAsync({ html: htmlContent });
      await Sharing.shareAsync(uri);
    } catch (err) {
      console.log("Error generating report", err);
    }
  };

  /* ---------- HASH MAP (O(1) lookup) ---------- */

  const reportMap: Record<string, any> = {};

  reports.forEach((r) => {
    reportMap[r.company.toLowerCase()] = r;
  });

  /* ---------- Suggestions ---------- */

  const getSuggestions = (text: string) => {
    const lower = text.toLowerCase();

    if (!lower) {
      setSuggestions([]);
      return;
    }

    const matches = reports.filter((r) =>
      r.company.toLowerCase().includes(lower),
    );

    setSuggestions(matches.slice(0, 5));
  };

  /* ---------- O(1) Search ---------- */

  const handleSearch = () => {
    const res = reportMap[query.toLowerCase()];
    setResult(res || null);
    setSuggestions([]);
    Keyboard.dismiss();
  };

  const selectSuggestion = (item: any) => {
    setQuery(item.company);
    setResult(item);
    setSuggestions([]);
    Keyboard.dismiss();
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.container}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <View>
              <Text style={styles.title}>Analytic Search</Text>
              <Text style={styles.subtitle}>Find detection data</Text>
            </View>
            <TouchableOpacity style={styles.reportBtn} onPress={generateReport}>
              <Text style={styles.reportText}>Create Report</Text>
            </TouchableOpacity>
          </View>
          <Text
            style={{ color: "#0F9D8A", fontWeight: "600", marginBottom: 20 }}
          >
            Total Factory Tubs: {stats.total_tubs}
          </Text>

          <Text style={styles.label}>Company Name</Text>

          <TextInput
            value={query}
            onChangeText={(text) => {
              setQuery(text);
              getSuggestions(text);
            }}
            style={styles.input}
            placeholder="Enter company"
            returnKeyType="search"
            onSubmitEditing={handleSearch}
          />

          {suggestions.length > 0 && (
            <View style={styles.suggestionBox}>
              <FlatList
                data={suggestions}
                keyExtractor={(item) => item.company}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.suggestionItem}
                    onPress={() => selectSuggestion(item)}
                  >
                    <Text>{item.company}</Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          )}

          <TouchableOpacity style={styles.button} onPress={handleSearch}>
            <Text style={styles.buttonText}>Search</Text>
          </TouchableOpacity>

          {result && (
            <View style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.company}>{result.company}</Text>

                <View style={styles.match}>
                  <Text>{result.match}% Match</Text>
                </View>
              </View>

              <Text style={styles.time}>
                Qty: {result.count} instances found
              </Text>

              <View style={styles.lineRow}>
                <View>
                  <Text style={styles.gray}>Line ID</Text>
                  <Text>{result.line}</Text>
                </View>

                <View>
                  <Text style={styles.gray}>Status</Text>
                  <Text style={{ color: "#10B981" }}>{result.status}</Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.reportBtn}
                onPress={generateReport}
              >
                <Text style={styles.reportText}>Generate PDF Analytics</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F2F4F5", padding: 20 },

  title: { fontSize: 30, fontWeight: "700" },
  subtitle: { color: "#64748B", marginBottom: 20 },

  label: { color: "#64748B", marginBottom: 8 },

  input: {
    backgroundColor: "#E5E7EB",
    borderRadius: 14,
    padding: 16,
  },

  suggestionBox: {
    backgroundColor: "white",
    borderRadius: 12,
    marginTop: 6,
    marginBottom: 10,
  },

  suggestionItem: {
    padding: 14,
    borderBottomWidth: 1,
    borderColor: "#EEE",
  },

  button: {
    backgroundColor: "#0F9D8A",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 20,
  },

  buttonText: { color: "white", fontWeight: "600" },

  card: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 16,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  company: { fontSize: 20, fontWeight: "700" },

  match: {
    backgroundColor: "#D1FAE5",
    padding: 6,
    borderRadius: 8,
  },

  time: { color: "#64748B", marginVertical: 6 },

  lineRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 10,
  },

  gray: { color: "#64748B" },

  reportBtn: {
    backgroundColor: "#0F9D8A",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  reportText: { color: "white", fontWeight: "600" },
});
