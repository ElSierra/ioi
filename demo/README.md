# ioi Gallery

An Android sample built from the same 13 package archives as the public guides. The JS bundle is embedded, so the installed app runs without Metro.

On Windows, install Bun, Node, PowerShell 7, JDK 17 and Android Studio with the Android SDK and NDK. Set ANDROID_HOME and JAVA_HOME. From the repository root run the following commands.

```powershell
bun install --frozen-lockfile
./demo/build.ps1
```

The build writes `archives/ioi-gallery.apk` for ARM64 phones and x86_64 emulators. This is a demo signed with the generated Android project's debug key. Use a private signing key for store distribution.

Tap any package to try it or open a deep link such as `ioigallery://voice-orb`. Use sample data only. Update Gate simulates a build change. Google and Microsoft checks show the unconfigured provider response until you configure your own OAuth clients. The Wi-Fi sample offers an open network to Android and can withdraw its suggestion. The recorder requests microphone access separately before recording and discards the clip on stop.
