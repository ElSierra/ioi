Pod::Spec.new do |s|
  s.name = 'IoiWifi'
  s.version = '0.1.0'
  s.summary = 'React Native wifi-join with Nitro Modules'
  s.homepage = 'https://github.com/ElSierra/ioi'
  s.license = { :type => 'MIT', :file => 'LICENSE' }
  s.author = 'ElSierra'
  s.source = { :git => 'https://github.com/ElSierra/ioi.git', :tag => s.version.to_s }
  s.platforms = { :ios => '17.0' }
  s.static_framework = true
  s.source_files = 'ios/**/*.swift'
  s.frameworks = 'NetworkExtension'
  load File.join(__dir__, 'nitrogen/generated/ios/IoiWifi+autolinking.rb')
  add_nitrogen_files(s)
  install_modules_dependencies(s)
end
