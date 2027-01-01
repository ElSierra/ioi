cmake_minimum_required(VERSION 3.13)
project(IoiMsal)
set(CMAKE_CXX_STANDARD 20)
add_library(IoiMsal SHARED src/main/cpp/cpp-adapter.cpp)
include(${CMAKE_SOURCE_DIR}/../nitrogen/generated/android/IoiMsal+autolinking.cmake)

