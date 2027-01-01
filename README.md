# @ioi mobile packages

Thirteen independent packages adapted from Meetadesk. [Browse the documentation](https://elsierra.github.io/ioi/). Each link includes installation instructions and usage.

- [@ioi/progressive-blur](packages/progressive-blur/README.md) — A masked gradient fades a native blur at the top or bottom of a view.
- [@ioi/folding-tabs](packages/folding-tabs/README.md) — A controlled tab selection with a folding pill and an accessible expand button.
- [@ioi/voice-orb](packages/voice-orb/README.md) — A two-layer Skia shader with a slot for your own mark.
- [@ioi/liquid-refresh](packages/liquid-refresh/README.md) — A native refresh control with optional protection against duplicate refresh requests.
- [@ioi/animated-splash](packages/animated-splash/README.md) — A Lottie overlay that waits for the app and intro animation to finish.
- [@ioi/pulse-loader](packages/pulse-loader/README.md) — An animated ring with a static reduced-motion state.
- [@ioi/branded-qr](packages/branded-qr/README.md) — Rounded SVG QR codes with UTF-8 support and optional center artwork.

- [@ioi/nitro-google-signin](packages/nitro-google-signin/README.md) — Sign in with Google using Credential Manager and Google Sign-In.
- [@ioi/nitro-msal](packages/nitro-msal/README.md) — Sign in with Microsoft using MSAL.
- [@ioi/nitro-speech](packages/nitro-speech/README.md) — Record microphone audio to a temporary M4A file.
- [@ioi/update-gate](packages/update-gate/README.md) — Show a required or optional update prompt based on build numbers.
- [@ioi/wifi-join](packages/wifi-join/README.md) — Offer a Wi-Fi network and withdraw the app’s configuration.
- [@ioi/wifi-qr](packages/wifi-qr/README.md) — Encode and parse Wi-Fi QR payloads in TypeScript.

## Android gallery

[Download the demo APK](https://github.com/ElSierra/ioi/releases/download/gallery-v0.1.0/ioi-gallery.apk) or [build it locally](demo/README.md). Each [package guide](https://elsierra.github.io/ioi/#packages) includes a silent emulator recording. Authentication demos show setup checks without OAuth credentials. The Wi-Fi and speech previews stop before connecting or recording audio.

## Local development

```sh
bun install --frozen-lockfile
bun run lint
bun run typecheck
bun run test
bun run pack:all
bun run docs
```

The pack command builds and verifies each tarball in isolation without peers. Copy the desired archive from `archives/` to your app before following its README. Run `bun run generate` with Node installed after changing Nitro specs. Regenerate the HTML after editing package guides. Native services use mocked bridges in tests. Verify Wi-Fi cleanup, provider sign-in, sign-out and microphone permissions on physical devices.

The test script builds all packages before running React tests with mocked native views and rasterized QR decoding checks. To create a local archive after building, run `bun pm pack` inside a package directory. Install the resulting .tgz in a test app with `bun add <path-to-archive>` and install its peer dependencies.

## Release checks

Verify on Android and iOS with reduced motion enabled and disabled. Check blur over scrolling content, shader rendering and frame rate, splash handoff on cold launch, folding with large text, refresh gestures, loader lifecycle and QR scanning. Confirm npm scope ownership before publishing.

## License

[MIT](LICENSE)
