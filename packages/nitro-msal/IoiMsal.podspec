Pod::Spec.new do |s|
  s.name = 'IoiMsal'
  s.version = '0.1.0'
  s.summary = 'React Native nitro-msal with Nitro Modules'
  s.homepage = 'https://github.com/ElSierra/ioi'
  s.license = { :type => 'MIT', :file => 'LICENSE' }
  s.author = 'ElSierra'
  s.source = { :git => 'https://github.com/ElSierra/ioi.git', :tag => s.version.to_s }
  s.platforms = { :ios => '17.0' }
  s.static_framework = true
  s.source_files = 'ios/**/*.swift'
  s.dependency 'MSAL', '2.16.0'
  load File.join(__dir__, 'nitrogen/generated/ios/IoiMsal+autolinking.rb')
  add_nitrogen_files(s)
  install_modules_dependencies(s)
end
