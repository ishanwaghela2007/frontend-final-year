# Factory Monitoring & Inspection System 🏭

A real-time, AI-powered industrial monitoring application designed for modular factory environments. This project integrates IoT data, live CCTV feeds, and machine learning analytics into a single unified mobile interface.

## 🚀 Key Features

- **Real-time Dashboard**: Monitor overall factory efficiency and total tub inspections via live WebSocket updates.
- **Live CCTV Feed**: Authenticated access to multiple camera streams (Packaging Line, Loading Dock, Assembly, QC Station) with real-time status updates.
- **AI Analytics Search**: O(1) optimized search for detection data with brand-specific quantity tracking and automated PDF report generation.
- **Unified Factory Chat**: Real-time communication channel between staff and administrators with role-based message management.
- **Biometric Security**: Integrated FaceID/Fingerprint authentication for protected settings and account details.
- **Glassmorphism UI**: A premium, modern interface designed with React Native Reanimated and Glass Effect for high-end user experience.

## 🛠️ Tech Stack

- **Frontend**: React Native, Expo (SDK 55)
- **Navigation**: Expo Router (File-based routing)
- **Styling**: Vanilla CSS (Global & Modules), Expo Blur, Expo Glass Effect
- **State Management**: React Hooks (useState, useEffect)
- **Real-time**: WebSockets (Stats & Chat)
- **Networking**: Axios with JWT Authentication
- **Reporting**: Expo Print & Sharing (PDF Generation)
- **Language**: TypeScript

## 📸 Interface Preview

![Dashboard Mockup](/Users/dharathakkar/.gemini/antigravity/brain/b10ff2e7-6bd9-4bd6-9b6f-81a3b3c35793/factory_app_dashboard_mockup_1774373419052.png)
*Real-time Efficiency Monitoring*

![Live Feed Mockup](/Users/dharathakkar/.gemini/antigravity/brain/b10ff2e7-6bd9-4bd6-9b6f-81a3b3c35793/factory_app_live_feed_mockup_1774373436483.png)
*Live CCTV Integration*

## ⚙️ Setup & Installation

1. **Clone the repository**
2. **Install dependencies**:
   ```bash
   npm install
   # or
   bun install
   ```
3. **Configure Environment Variables**:
   Create a `.env` file in the root directory with the following:
   ```env
   EXPO_PUBLIC_JWT_SECRET="your_secret_here"
   EXPO_PUBLIC_API_URL="https://your-backend-url.ngrok-free.dev"
   EXPO_PUBLIC_ML_API_URL="https://your-ml-url.ngrok-free.dev"
   ```
4. **Start the development server**:
   ```bash
   npm run dev
   ```

## 📂 Project Structure

```text
factory-app/
├── src/
│   ├── app/                # File-based routing (Expo Router)
│   │   ├── (protected)/    # Authenticated routes (Dashboard, Camera, Search, Settings)
│   │   ├── chat.tsx        # Factory Chat implementation
│   │   ├── login.tsx       # Authentication screens
│   │   └── signup.tsx
│   ├── components/         # Reusable UI components (GlassView, ThemedView, etc.)
│   ├── hooks/              # Custom React hooks (Theming, Auth)
│   └── assets/             # Images, Icons, and Fonts
├── android/                # Native Android project files
├── ios/                    # Native iOS project files
└── .env                    # Environment configuration
```

## 🧪 Development Scripts

- `npm start`: Standard Expo start
- `npm run dev`: Start with Ngrok tunnel (recommended for hardware testing)
- `npm run android`: Run on Android device/emulator
- `npm run ios`: Run on iOS device/simulator
- `npm run lint`: Run ESLint checks

---
*Developed for Final Year Project - Focused on Industrial Automation & AI Vision Integration.*
