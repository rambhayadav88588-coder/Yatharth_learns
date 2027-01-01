# Yatharth AI Assistant (Android)

A futuristic Expo / React Native starter app for Yatharth AI.

## Requirements
- Node.js LTS
- Expo Go on an Android phone for the first preview
- Internet access

## Run locally
```bash
cd android-app
npm install
npx expo start
```
Scan the QR code with Expo Go. For an Android emulator, run `npm run android`.

## AI backend
The app sends chat messages to `/api/chat` on the Yatharth Learns Vercel site. The Vercel server function expects the secret environment variable `GROQ_API_KEY`. Never put this secret in the Android app.

For a different API host, set `EXPO_PUBLIC_API_URL` in the Expo environment to the full `/api/chat` URL.

## Android install build
After configuring an Expo EAS account and app signing, use:
```bash
npx eas-cli build:configure
npx eas-cli build --platform android --profile preview
```
The preview profile can produce an installable APK when configured for internal distribution. A Play Store release needs a production Android App Bundle (AAB), store listing, privacy policy, and appropriate testing.

## Current scope
The first version includes a chat screen, suggested prompts, loading/error states, and a protected server-side AI integration point. Voice, image input, sign-in, saved chats, and multi-tool agents are planned follow-up features.
