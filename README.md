# Splito — Mobile Application

The Expo React Native mobile app for Splito. Built with React Native 0.81, Expo Router, NativeWind, and Reanimated.

## Quick Start

```bash
# Install dependencies
npm install

# Copy environment config
cp .env.example .env
# Edit .env to point to your running web API

# Start Expo dev server
npm start
```

Scan the QR code with **Expo Go** on your device, or press:
- `a` — Open Android emulator
- `i` — Open iOS simulator

## Prerequisites

- **Node.js** 18+
- **Expo Go** app on your phone ([iOS](https://apps.apple.com/app/expo-go/id982107779) / [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))
- The **web API** running at `http://localhost:3000` (or your network IP)

> **Tip**: For physical devices, set `EXPO_PUBLIC_API_URL` to your computer's local IP instead of `localhost`, e.g. `http://192.168.1.42:3000`

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Expo 54, React Native 0.81 |
| Navigation | Expo Router 6 (file-based) |
| Styling | NativeWind 4 (Tailwind for React Native) |
| Animations | React Native Reanimated 4.1 |
| Gradients | expo-linear-gradient |
| Forms | React Hook Form + Zod 4 |
| Storage | AsyncStorage, Expo Secure Store |
| Icons | Lucide React Native |
| Build | EAS (Expo Application Services) |

## Scripts

| Script | Description |
|---|---|
| `npm start` | Start Expo dev server |
| `npm run android` | Launch Android emulator |
| `npm run ios` | Launch iOS simulator |
| `npm run web` | Open in web browser |

## Project Structure

```
app/
+-- _layout.tsx              # Root: GestureHandler > Theme > Auth
+-- (auth)/                  # Auth screens
|   +-- login.tsx
|   +-- register.tsx
|   +-- forgot-password.tsx
+-- (tabs)/                  # Main tab navigation
    +-- _layout.tsx          # Tab bar with gradient Add button
    +-- index.tsx            # Dashboard / Home
    +-- groups/              # Group list and details
    +-- expenses/            # Expense list, create, detail
    +-- friends/             # Friends management
    +-- more.tsx             # Settings, theme, logout

src/
+-- components/ui/           # Reusable UI components
|   +-- Button.tsx           # Gradient + shine + glow
|   +-- Card.tsx
|   +-- Input.tsx
|   +-- Avatar.tsx
|   +-- Badge.tsx
|   +-- EmptyState.tsx
|   +-- LoadingScreen.tsx
+-- contexts/
|   +-- AuthContext.tsx       # JWT auth state
|   +-- ThemeContext.tsx      # Light/Dark/System
+-- api/
|   +-- client.ts            # API client (fetch wrapper)
+-- hooks/
|   +-- useApi.ts             # API hook with loading state
+-- utils/
    +-- constants.ts          # Colors, API URL
    +-- format.ts             # Currency, date formatting
```

## Features

### Theme System
- **Light**, **Dark**, and **System** (auto) modes
- Animated theme selector on the "More" tab with spring transitions
- Active state indicators with checkmark badges
- Persisted to AsyncStorage

### Gradient Buttons
- `default`, `destructive`, and `success` variants use `LinearGradient`
- **Shine animation**: White sweep on press (750ms, skewed 15deg)
- **Dark mode glow**: Pulsing shadow effect (2s cycle, oscillating opacity and radius)
- Non-gradient variants (`outline`, `secondary`, `ghost`) remain flat

### Tab Bar
- 5 tabs: Home, Groups, Add, Friends, More
- Center **Add** button: 3-color gradient with animated glow pulse
- Platform-specific heights and safe area padding

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | Backend API base URL | `http://localhost:3000` |

## Building for Production

```bash
# Install EAS CLI
npm install -g eas-cli

# Build for Android
eas build --platform android

# Build for iOS
eas build --platform ios
```

## License

MIT
