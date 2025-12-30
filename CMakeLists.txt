cmake_minimum_required(VERSION 3.16)
project(ModGenerator VERSION 1.0.0 LANGUAGES CXX)

# Set C++ standard
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Enable folder organization in IDE
set_property(GLOBAL PROPERTY USE_FOLDERS ON)

# Set output directory for executables
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY "${CMAKE_BINARY_DIR}/bin")

# Add source files
set(SOURCES
src/main.cpp
src/Food.cpp
src/Resource.cpp
src/Mod.cpp
src/Planet.cpp
src/System.cpp
src/PlanetInterior.cpp
)

# Add headers directory
set(HEADERS
include/FileUtils.h
include/Food.h
include/Resource.h
include/Mod.h
include/Planet.h
include/System.h
include/PlanetInterior.h
include/InputHandler.h
)

# Create executable
add_executable(ModGenerator ${SOURCES} ${HEADERS})

# Add include directories
target_include_directories(ModGenerator PRIVATE ${CMAKE_CURRENT_SOURCE_DIR})

# Compiler-specific settings for Windows
if(MSVC)
# Use multi-byte character set
target_compile_options(ModGenerator PRIVATE /EHsc /W4)

# Set warning level
if(CMAKE_CXX_FLAGS MATCHES "/W[0-4]")
string(REGEX REPLACE "/W[0-4]" "/W4" CMAKE_CXX_FLAGS "${CMAKE_CXX_FLAGS}")
else()
target_compile_options(ModGenerator PRIVATE /W4)
endif()
else()
# GCC/Clang settings
target_compile_options(ModGenerator PRIVATE -Wall -Wextra -Wpedantic)
endif()

# Message about build configuration
message(STATUS "ModGenerator build configuration:")
message(STATUS "Build type: ${CMAKE_BUILD_TYPE}")
message(STATUS "C++ Standard: ${CMAKE_CXX_STANDARD}")
message(STATUS "Output directory: ${CMAKE_RUNTIME_OUTPUT_DIRECTORY}")
