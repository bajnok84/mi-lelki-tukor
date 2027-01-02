# MI Android

Native Android app built with Kotlin, Jetpack Compose and Material 3. The app
uses edge-to-edge window layout, has an offline local mode and contains no
embedded API key, token, signing key or Firebase configuration file.

Use JDK 17, Android SDK 35 and Gradle 8.11.1. From this directory run:

```sh
gradle ktlintCheck detekt licensee testDebugUnitTest assembleDebug --no-daemon
```

The Android app now includes an encrypted DataStore PIN vault, lifecycle-based
auto-lock, five guided mirror-room flows, Hungarian speech input with keyboard
fallback, Markdown export/share, and a Gemini two-model Firebase AI Logic
gateway with a bounded 8-second timeout and deterministic offline fallback.
Remote AI and account sign-in require a Firebase project configured at runtime;
no project identifier or API key is embedded in this source tree. AI-generated
content is marked in the interface in line with EU AI Act Article 50.
