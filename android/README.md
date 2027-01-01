# MI Android

Native Android app built with Kotlin, Jetpack Compose and Material 3. The app
uses edge-to-edge window layout, has an offline local mode and contains no
embedded API key, token, signing key or Firebase configuration file.

Use JDK 17, Android SDK 35 and Gradle 8.11.1. From this directory run:

```sh
gradle ktlintCheck detekt licensee testDebugUnitTest assembleDebug --no-daemon
```

The local mentor is deterministic and offline by default. Remote AI and account
sign-in require an explicitly configured Firebase project through runtime
configuration; no project identifier is embedded in this source tree.
