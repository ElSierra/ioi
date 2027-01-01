import AVFoundation
import Foundation
import NitroModules

final class HybridIoiSpeech: HybridIoiSpeechSpec {
  private var recorder: AVAudioRecorder?

  func start() throws -> Promise<Void> {
    let promise = Promise<Void>()
    DispatchQueue.main.async {
      let session = AVAudioSession.sharedInstance()
      guard self.recorder == nil, AVAudioApplication.shared.recordPermission == .granted else {
        promise.reject(withError: RuntimeError.error(withMessage: "Already recording or microphone permission missing"))
        return
      }
      let url = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString + ".m4a")
      do {
        try session.setCategory(.record)
        try session.setActive(true)
        let input = try AVAudioRecorder(url: url, settings: [
          AVFormatIDKey: kAudioFormatMPEG4AAC, AVSampleRateKey: 44100,
          AVNumberOfChannelsKey: 1, AVEncoderBitRateKey: 96000
        ])
        guard input.record() else { throw RuntimeError.error(withMessage: "Recording failed") }
        self.recorder = input
        promise.resolve(withResult: ())
      } catch {
        try? FileManager.default.removeItem(at: url)
        try? session.setActive(false, options: .notifyOthersOnDeactivation)
        promise.reject(withError: error)
      }
    }
    return promise
  }

  private func finish(discard: Bool) -> String? {
    guard let input = recorder else { return nil }
    recorder = nil
    input.stop()
    if discard { input.deleteRecording() }
    try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
    return input.url.absoluteString
  }

  func stop() throws -> Promise<String> {
    let promise = Promise<String>()
    DispatchQueue.main.async {
      if let uri = self.finish(discard: false) { promise.resolve(withResult: uri) }
      else { promise.reject(withError: RuntimeError.error(withMessage: "No recording")) }
    }
    return promise
  }

  func cancel() throws -> Promise<Void> {
    let promise = Promise<Void>()
    DispatchQueue.main.async {
      _ = self.finish(discard: true)
      promise.resolve(withResult: ())
    }
    return promise
  }

  deinit { _ = finish(discard: true) }
}
