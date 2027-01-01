cmake_minimum_required(VERSION 3.13)
project(IoiGoogle)
set(CMAKE_CXX_STANDARD 20)
add_library(IoiGoogle SHARED src/main/cpp/cpp-adapter.cpp)
include(${CMAKE_SOURCE_DIR}/../nitrogen/generated/android/IoiGoogle+autolinking.cmake)

