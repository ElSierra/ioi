Pod::Spec.new do |s|
  s.name = 'IoiGoogle'
  s.version = '0.1.0'
  s.summary = 'React Native nitro-google-signin with Nitro Modules'
  s.homepage = 'https://github.com/ElSierra/ioi'
  s.license = { :type => 'MIT', :file => 'LICENSE' }
  s.author = 'ElSierra'
  s.source = { :git => 'https://github.com/ElSierra/ioi.git', :tag => s.version.to_s }
  s.platforms = { :ios => '17.0' }
  s.static_framework = true
  s.source_files = 'ios/**/*.swift'
  s.dependency 'GoogleSignIn', '10.0.0'
  s.dependency 'GoogleUtilities'
  s.dependency 'RecaptchaInterop'
  load File.join(__dir__, 'nitrogen/generated/ios/IoiGoogle+autolinking.rb')
  add_nitrogen_files(s)
  install_modules_dependencies(s)
end
