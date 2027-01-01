package com.margelo.nitro.ioigoogle

import com.facebook.react.BaseReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.module.model.ReactModuleInfoProvider

class IoiGooglePackage : BaseReactPackage() {
  override fun getModule(name: String, reactContext: ReactApplicationContext): NativeModule? =
    if (name == NativeRuntime.NAME) NativeRuntime(reactContext) else null

  override fun getReactModuleInfoProvider() =
    ReactModuleInfoProvider { mapOf(NativeRuntime.NAME to NativeRuntime.moduleInfo) }

  companion object {
    init { IoiGoogleOnLoad.initializeNative() }
  }
}
