# Run from PowerShell 7 with the Windows Android SDK, JDK 17, Node and Bun.
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
$env:CI = '1'
$env:NODE_ENV = 'production'
$env:EXPO_NO_TELEMETRY = '1'
$repo = Split-Path $PSScriptRoot
# A short path keeps CMake object names under the Windows limit.
$work = Join-Path ([IO.Path]::GetPathRoot($env:TEMP)) ('tmp/ioi-' + [IO.Path]::GetRandomFileName())
$null = New-Item -ItemType Directory -Path $work
Push-Location $repo
try {
    bun run pack:all
    Copy-Item demo/*.js,demo/*.jsx,demo/*.json,demo/bun.lock -Destination $work
    $null = New-Item -ItemType Directory -Path (Join-Path $work 'archives')
    Copy-Item archives/ioi-*.tgz -Destination (Join-Path $work 'archives')
    Set-Location $work
    # Local tarball hashes change when package sources or documentation change.
    bun install --linker hoisted
    node node_modules/expo/bin/cli prebuild --platform android --no-install
    Set-Location android
    Add-Content gradle.properties -Encoding utf8 -Value "`norg.gradle.jvmargs=-Xmx4096m -XX:MaxMetaspaceSize=1024m"
    Add-Content build.gradle -Encoding utf8 -Value "allprojects { repositories { maven { url 'https://pkgs.dev.azure.com/MicrosoftDeviceSDK/DuoSDK-Public/_packaging/Duo-SDK-Feed/maven/v1'; content { includeGroup 'com.microsoft.device.display' } } } }"
    .\gradlew.bat :app:assembleRelease "-PreactNativeArchitectures=x86_64,arm64-v8a" --max-workers=4
    Copy-Item app/build/outputs/apk/release/app-release.apk (Join-Path $repo 'archives/ioi-gallery.apk')
} finally {
    Pop-Location
    Write-Host "Android build directory: $work"
}
