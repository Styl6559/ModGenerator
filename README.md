# ModGenerator - Game Mod XML Generator

A command-line tool for generating mod configuration files (XML) for games. Originally written in JavaScript, this version is rewritten in C++ for better performance and cleaner resource management.

## What It Does

// Create game mod content quickly without manually writing XML
- **Food Items** - Add food to your game with auto-calculated prices
- **Resources** - Generate resource definitions with custom properties
- **Mod Configs** - Set up mod dependencies and load order
- **Planets** - Design planets with different characteristics
- **Star Systems** - Create star systems with multiple planets
- **Automatic XML** - All files are formatted correctly for you
- **Language Files** - Auto-generate and manage lang.xml entries

## How It's Organized

 
ModGenerator/
├── src/// Code that does the work
│ ├── main.cpp // App entry point & menu system
│ ├── Food.cpp // Food item generation
│ ├── Resource.cpp // Resource generation
│ ├── Mod.cpp// Mod configuration
│ ├── Planet.cpp // Planet generation & colors
│ ├── System.cpp // Star system generation
│ └── PlanetInterior.cpp // Atmosphere & parallax layers
│
├── include/ // Header files (interfaces)
│ ├── FileUtils.h // Read/write file operations
│ ├── InputHandler.h// Getting user input
│ ├── Food.h, Resource.h, Mod.h, Planet.h, System.h, PlanetInterior.h
│
├── build/ // Compiled files (auto-created)
├── CMakeLists.txt// Build configuration
├── run.bat // Build & run script
├── build.bat // Build only script
└── README.md // This file
 

## What You Need

 On Windows
- **CMake** version 3.16 or newer
- **Visual Studio** 2022 (with C++ workload)
- **C++17** compatible compiler

 Getting Set Up

1. **Install CMake**:
 - Go to https://cmake.org/download/
 - Download the installer and run it
 - Make sure to check "Add CMake to PATH" during installation

2. **Install Visual Studio**:
 - Visit https://visualstudio.microsoft.com/
 - Download Community Edition (it's free)
 - When installing, select "Desktop development with C++"

## Compiling & Running

 Quickest Way
 bash
// Builds everything and launches the app
run.bat
 

 Just Compile (Don't Run)
 bash
// Compiles only
build.bat
 

 Manual Compile (If You Prefer)
 bash
mkdir build
cd build
cmake .. -G "Visual Studio 17 2022" -A x64
cmake --build . --config Release
 

## How to Use It

Once compiled, run it:
 bash
.\build\bin\Release\ModGenerator.exe
 

You'll see a menu. Pick one of these options:

 Option 1: Food Items
Create food for your game:
- Give it a name
- Set the weight (how heavy)
- Optional: health and stamina values
- Cost: auto-calculated or set manually
- Choose: placeholder icon or custom icons

 Option 2: Resources
Generate resources (wood, metal, etc):
- Name it
- Set cost and weight
- Decide on icons

 Option 3: Mod Config
Set up your mod:
- Name, description, author, version
- Which mods it needs
- What loads before/after yours
- Any addon modules

 Option 4: Planets
Define planets:
- Planet name
- Type (barren, habitable, gas giant)
- Orbit size (1-6)
- Tidally locked or not

 Option 5: Star Systems
Create star systems:
- System name
- How many planets (1-5)

 Option 6: Exit
Finalizes everything. Creates data.xml that ties it all together.

## Files Created

When you run the tool, it creates these XML files in your directory:

- `food.xml` - All the food items you created
- `resource.xml` - Resource definitions
- `planet.xml` - Planet definitions
- `system.xml` - Star system setup
- `mod.xml` - Your mod's metadata
- `lang.xml` - Names and descriptions for everything
- `data.xml` - Master file that includes all of the above

## Tips

**Auto-Pricing**: For food, leave the cost blank and press Enter. The system calculates it for you based on health and stamina.

**Placeholder Icons**: Use the same icon for everything (faster setup). Or make each item unique with different icons.

**Language Support**: Everything gets added to lang.xml automatically with proper display names.

**Run Multiple Times**: You can run this tool over and over to create different XML files for different mods.

## Real Example: Creating an Apple

 
Enter food name: apple
Enter weight (default 1): 1
Enter health (optional, supports %): 25
Enter stamina (optional, supports %): 15
Enter cost (skip for auto pricing): [just press Enter]
 → auto-cost set to 10
Use a single placeholder icon? (Y/N): n
 

Boom! You've created an apple worth 10 gold with 25 health and 15 stamina boost.

## Problem Solving

**CMake says it's not found**
- Install it from https://cmake.org/download/ 
- Restart your terminal/command prompt after installing

**Build fails with compiler error**
- Make sure Visual Studio 2022 is installed with C++ tools
- Try deleting the `build` folder and running `build.bat` again

**Can't run the .exe**
- Run `build.bat` or `run.bat` first to compile it
- Check that `build/bin/Release/ModGenerator.exe` exists

**Permissions error**
- Try right-clicking cmd.exe and "Run as Administrator"

## Technical Details

- **Language**: C++17
- **Build System**: CMake 3.16+
- **Compiler**: Visual Studio 2022 MSVC
- **Dependencies**: None (uses only standard C++)
- **File Size**: Small, no runtime requirements
- **Performance**: Fast startup and file generation
