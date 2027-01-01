# Yatharth AI Assistant (Android)

Futuristic Expo / React Native chat app with Hindi-English voice input and spoken AI replies.

## Requirements
- Node.js LTS and Android development environment
- Expo Go alone is not sufficient for native speech recognition; use an Expo development build or EAS APK.
- Internet access

## Run locally
```bash
cd android-app
npm install
npx expo prebuild
npx expo run:android
```

## Voice features
- Tap **बोलकर पूछें** and grant microphone permission to dictate a question.
- Speech recognition currently starts with Hindi (hi-IN). Recognition of mixed Hindi-English depends on the Android speech service installed on the phone.
- AI replies are spoken using the device text-to-speech engine: Hindi-script replies use hi-IN, otherwise en-IN.
- Use **आवाज़ चालू/बंद** for automatic spoken replies, or **Listen / Stop audio** under an answer to replay or stop it.

## AI backend
The app posts messages to `/api/chat` on the Yatharth Learns Vercel site. The server expects `GROQ_API_KEY` in Vercel Environment Variables. Never put this secret in the Android app.
Set `EXPO_PUBLIC_API_URL` to another full `/api/chat` URL if needed.

## Android APK build
After configuring Expo EAS:
```bash
npx eas-cli build:configure
npx eas-cli build --platform android --profile preview
```
The preview profile is configured for an installable APK. Test microphone permissions and Hindi/English speech on a real Android device before sharing. A Play Store release needs an AAB, store listing, privacy policy, and testing.
