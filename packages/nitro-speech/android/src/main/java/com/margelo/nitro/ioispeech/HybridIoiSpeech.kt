package com.margelo.nitro.ioispeech

import android.media.MediaRecorder
import android.net.Uri
import com.margelo.nitro.NitroModules
import com.margelo.nitro.core.Promise
import java.io.File

class HybridIoiSpeech : HybridIoiSpeechSpec() {
  private var recording: Pair<MediaRecorder, File>? = null

  @Suppress("DEPRECATION")
  override fun start(): Promise<Unit> = Promise.async(NativeRuntime.scope) {
    check(recording == null) { "Already recording" }
    val context = checkNotNull(NitroModules.applicationContext)
    val file = File.createTempFile("voice-", ".m4a", context.cacheDir)
    val recorder = MediaRecorder()
    try {
      recorder.setAudioSource(MediaRecorder.AudioSource.MIC)
      recorder.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4)
      recorder.setAudioEncoder(MediaRecorder.AudioEncoder.AAC)
      recorder.setAudioSamplingRate(44100)
      recorder.setAudioEncodingBitRate(96000)
      recorder.setOutputFile(file.absolutePath)
      recorder.prepare()
      recorder.start()
      recording = recorder to file
    } catch (e: Exception) {
      recorder.release()
      file.delete()
      throw e
    }
  }

  override fun stop(): Promise<String> = Promise.async(NativeRuntime.scope) {
    val (recorder, file) = checkNotNull(recording) { "No recording" }
    recording = null
    try {
      recorder.stop()
      Uri.fromFile(file).toString()
    } catch (e: Exception) {
      file.delete()
      throw e
    } finally { recorder.release() }
  }

  override fun cancel(): Promise<Unit> = Promise.async(NativeRuntime.scope) { discard() }

  private fun discard() {
    val (recorder, file) = recording ?: return
    recording = null
    recorder.release()
    file.delete()
  }

  override fun dispose() {
    discard()
    super.dispose()
  }
}
