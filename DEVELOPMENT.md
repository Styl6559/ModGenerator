# Developer Guide - Working with the Code

// Tips for programmers who want to hack on this project

## Before You Start

You need:
- Visual Studio 2022 with C++ tools
- CMake 3.16 or newer
- Basic C++ knowledge

## First Time Setup

 bash
// Open command prompt in the folder
cd ModGenerator

// Build everything
build.bat

// Run it
run.bat
 

That's it! You now have a working dev environment.

## The Folder Structure

 Source Files (src/)

**main.cpp**
- Where the app starts
- `mainLoop()` - Shows menu and lets you pick options
- `runFoodModule()` - Handles food creation
- `runResourceModule()` - Handles resources
- `runModModule()` - Handles mod setup
- `runPlanetModule()` - Handles planets
- `runSystemModule()` - Handles star systems
- `createLangFile()` - Sets up lang.xml template

**Food.cpp**
- Generates food items
- Calculates prices automatically
- Handles placeholder or custom icons
- Formats names nicely

**Resource.cpp**
- Like Food but for resources
- Same icon handling

**Mod.cpp**
- Creates mod.xml
- Tracks dependencies
- Manages load order

**Planet.cpp**
- Color space conversions (hex to HSL and back)
- Size configurations
- Gas giant color palette

**System.cpp**
- Orbit definitions
- Which planets go in which orbits
- Tile support per planet size

**PlanetInterior.cpp**
- Generates sky colors
- Water colors
- Mountains and forests layers

 Header Files (include/)

All `.h` files are class definitions. They show what methods exist and what private data each class has.

## Code Style

 Names
- **Classes**: PascalCase → `Food`, `ResourceItem`
- **Methods**: camelCase → `computeAutoCost()`
- **Constants**: UPPER_CASE → `MAX_PLANETS`
- **Variables**: camelCase → `filePath`, `tileIndex`

 How Headers Look
 cpp
#ifndef FOOD_H
#define FOOD_H

#include <string>
#include <vector>

class Food {
private:
// Private stuff
std::vector<std::string> items;

public:
// Public methods
void addFood(const std::string& name);
void generateXML();
};

#endif // FOOD_H
 

 Code Comments
Keep comments natural:
 cpp
// Keep complex logic explanations
// Skip obvious stuff like "set the value"
 

## Building & Testing

 Debug Build (for development)
 bash
cd build
cmake .. -G "Visual Studio 17 2022" -A x64
cmake --build . --config Debug
 

 Release Build (fast, for sharing)
 bash
cd build
cmake .. -G "Visual Studio 17 2022" -A x64
cmake --build . --config Release
 

 Quick Test Cycle
 bash
run.bat// Rebuilds and launches
[test in app]
run.bat// Again if you changed code
 

## Adding Your Own Module

 Step 1: Create the Header (include/NewModule.h)
 cpp
#ifndef NEWMODULE_H
#define NEWMODULE_H

class NewModule {
public:
void generateXML();
// Add your methods here
};

#endif
 

 Step 2: Create the Implementation (src/NewModule.cpp)
 cpp
#include "../include/NewModule.h"

void NewModule::generateXML() {
// Your code here
}
 

 Step 3: Update CMakeLists.txt
Find the section with other source files and add:
 
src/NewModule.cpp
 

 Step 4: Add to Main Menu (src/main.cpp)
 cpp
// Add at the top with other includes
#include "include/NewModule.h"

// In mainLoop(), add a new case:
if (choice == "7") {
runNewModuleModule();
} 

// Create the function:
void runNewModuleModule() {
// Your menu code here
}
 

## Common Code Patterns

 Build XML Entries
 cpp
std::stringstream ss;
ss << "\t<item id=\"" << itemName << "\" type=\"food\" cost=\"" 
 << cost << "\" />";
entries.push_back(ss.str());
 

 Read & Write Files
 cpp
// Read
std::string content = FileUtils::readFile("file.xml");

// Write
FileUtils::writeFile("file.xml", content);
 

 Get User Input
 cpp
std::string name = InputHandler::ask("Enter name: ");
bool confirm = InputHandler::askYesNo("Are you sure? (Y/N): ");
 

## Debugging

 In Visual Studio
1. Click on a line number to set a breakpoint
2. Press F5 to start debugging
3. Step through code with F10 (step over) or F11 (step into)
4. Check variable values in the Locals window

 Quick Debug Output
 cpp
std::cout << "Debug: value = " << value << std::endl;
 

 Check Generated Files
After running, look in your folder for:
- food.xml
- resource.xml
- mod.xml
- lang.xml
- data.xml

If they're malformed, something went wrong.

## Speeding Things Up

 Tips
- Use `std::string_view` when you don't need to copy strings
- Cache file contents if you read them multiple times
- Use `vector.reserve(size)` before adding lots of items

Example:
 cpp
// Instead of copying
std::string content = readFile(path);

// Just reference it
const std::string& content = getFileContent(path);
 

## Common Problems

 "CMake Configuration Failed"
- Make sure VS 2022 is installed
- Check C++ workload is selected in VS installer

 "Compilation Error: undefined reference"
- You probably added a .cpp file but forgot to add it to CMakeLists.txt
- Or you forgot to include a header file

 "The App Crashes"
- Check for null pointer dereferences
- Verify file paths actually exist
- Don't access empty vectors

## Before You Commit

// Checklist before submitting code
- Code follows the naming style (camelCase, PascalCase, UPPER_CASE)
- No unused #includes
- No leftover debug cout statements
- Comments explain the WHY, not the WHAT
- Everything still compiles with no errors
- You tested it with a few inputs
- XML output looks right

## Version Control

Add to .gitignore:
 
build/
.vs/
*.sln
*.exe
 

Good commit messages:
 
[FEATURE] Add new vegetable items
[BUGFIX] Fix color hex conversion
[REFACTOR] Simplify FileUtils class
 

## Resources

- C++ reference: https://cppreference.com/
- CMake docs: https://cmake.org/documentation/
- Visual Studio: https://visualstudio.microsoft.com/

## Getting Help

If something breaks:
1. Check error messages carefully
2. Search online for the error text
3. Try deleting the build folder and rebuild
4. Check that all dependencies are installed

---

Updated: 2024
C++ Version: C++17
Build System: CMake 3.16+
