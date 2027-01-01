cmake_minimum_required(VERSION 3.13)
project(IoiSpeech)
set(CMAKE_CXX_STANDARD 20)
add_library(IoiSpeech SHARED src/main/cpp/cpp-adapter.cpp)
include(${CMAKE_SOURCE_DIR}/../nitrogen/generated/android/IoiSpeech+autolinking.cmake)

