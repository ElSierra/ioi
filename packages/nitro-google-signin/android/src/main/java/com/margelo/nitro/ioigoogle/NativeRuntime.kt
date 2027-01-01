package com.margelo.nitro.ioigoogle

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.turbomodule.core.interfaces.TurboModule
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.isActive

// React invalidates this module on reload or teardown, just as Expo cancelled its module scope.
// React only invalidates modules it has created and JS never asks for this one, so it must stay an
// eagerly created TurboModule (see `moduleInfo`) or `invalidate` never runs.
internal class NativeRuntime(context: ReactApplicationContext) :
  ReactContextBaseJavaModule(context), TurboModule {
  private val runtimeScope = newScope()

  init { current = runtimeScope }

  override fun getName() = NAME
  override fun invalidate() {
    // An older React context may finish invalidating after its replacement has started.
    runtimeScope.cancel()
    super.invalidate()
  }

  companion object {
    const val NAME = "IoiGoogleLifecycle"

    val moduleInfo = ReactModuleInfo(
      NAME,
      NativeRuntime::class.java.name,
      false, // canOverrideExistingModule
      true, // needsEagerInit
      false, // isCxxModule
      true, // isTurboModule
    )

    @Volatile private var current = newScope()

    // A cancelled scope never starts its work, which would leave a Nitro promise unsettled.
    val scope: CoroutineScope
      @Synchronized get() = current.takeIf { it.isActive } ?: newScope().also { current = it }

    private fun newScope() = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
  }
}
