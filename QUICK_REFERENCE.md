# Quick Guide - How to Use ModGenerator

// Keep this open while using the tool

## Getting Started

 bash
// First time? Do this:
cd ModGenerator-main
build.bat
run.bat
 

---

## What Each Option Does

| Pick | What It Does | Creates |
|------|-------------|---------|
| 1 | Make food items | food.xml |
| 2 | Make resources | resource.xml |
| 3 | Set up mod | mod.xml |
| 4 | Define planets | planet.xml |
| 5 | Create systems | system.xml |
| 6 | Finish & save | data.xml |

---

## Food Module

 What You Type
 
Food name:apple
Weight: 1
Health: 25
Stamina:15
Cost: [leave blank for auto]
Placeholder icon?:n
 

 What You Get
 xml
<item id="apple" type="food" cost="10" weight="1" 
health="25" stamina="15" icon="apple.ico" />
 

 Auto-Pricing Math
- With %: `1.85 + 3.08*Q + 0.0055*Q²`
- Raw: `11.73 + 0.159*P + 0.0001*P²`
- Always: Minimum 5, rounded to nearest 5

---

## Resource Module

 What You Type
 
Resource name:iron
Cost: 50
Weight: 5
Placeholder icon?:y
 

 What You Get
 xml
<item id="iron" type="resource" cost="50" weight="5" icon="coal.ico" />
 

---

## Mod Module

 What You Type
 
Mod name: My Mod
Description:Does cool stuff
Author: Your Name
Version:1.0.0
Needs:Base Game
Load after: Full Version
Addons: Extra Stuff
 

 What You Get
 xml
<mod>
<name>My Mod</name>
<author>Your Name</author>
<version>1.0.0</version>
<requires>Base Game</requires>
<loadAfter>Full Version</loadAfter>
</mod>
 

---

## Planet Module

 What You Type
 
Planet name:Earth
Type: habitable
Orbit size: 3
Tidally locked: n
 

 Size Choices
- 1 = tiny (128x32)
- 2 = small (192x48)
- 3 = standard (256x64)
- 4 = big (512x64)
- 5 = huge (1024x96)
- 6 = massive (1536x128)

 Types
- barren = rocky, dead
- habitable = has life
- gas = gas giant

---

## System Module

 What You Type
 
System name:Alpha Centauri
Planet count: 3
 

 Orbit Mapping
- 1 planet → orbit3
- 2 planets → orbit2, orbit4
- 3 planets → orbit2, orbit4, orbit5
- 4 planets → orbit1, orbit3, orbit4, orbit5
- 5 planets → orbit1, orbit2, orbit3, orbit3, orbit5

---

## Output Files

Your tool creates these automatically:

 
food.xml - All food items
resource.xml - All resources
planet.xml - All planets
system.xml - Star systems
mod.xml- Mod setup
lang.xml - Names for everything
data.xml - Master file that ties it all together
 

// Files auto-increment: food.xml, food(2).xml, food(3).xml, etc.

---

## Gas Giant Colors

| Name | Hex |
|------|-----|
| Hydrogen | f0f7ff |
| Methane | 76d4ff |
| Ammonia | e0e0ff |
| Sulfuric | ebe58b |
| Neon | ffd700 |
| Argon | b0c4de |
| Chlorine | 7fff00 |
| Crimson | dc143c |
| Plasma | ff00ff |
| Glacier | aeefff |
| Obsidian | 1c1c1c |

---

## Sky Colors

 For Dry Planets
orange, blue, purple, red, green, yellow, pink, mint, gold

 For Lushy Planets
violet, cyan, green, orange, red, blue, yellow, pink, mint

 For Water
blue, teal, navy

---

## Keyboard Shortcuts

| Press | Does What |
|-------|-----------|
| Enter | Skip or use default |
| 1-6 | Pick menu option |
| "exit" | Same as picking 6 |
| "quit" | Same as picking 6 |
| y/Y | Yes |
| n/N | No |

---

## Tricks & Tips

// Make your workflow faster
- **Auto-Cost**: Leave cost blank, press Enter → system calculates it
- **Placeholder Icon**: Use same icon for all items → faster setup
- **Batch Create**: Add multiple items in one session
- **Multiple Runs**: Run the tool again to create more mods
- **Copy XML**: Copy generated XML files to use elsewhere

---

## Problem & Fix

| Problem | Fix |
|---------|-----|
| "CMake not found" | Download from cmake.org |
| Build error | Install VS 2022 with C++ |
| Can't find .exe | Run build.bat first |
| Permission denied | Right-click cmd as admin |
| File already exists | Tool auto-names it food(2).xml |

---

## Build Commands

 bash
// Build & run
run.bat

// Just build
build.bat

// Manual build
cd build
cmake .. -G "Visual Studio 17 2022" -A x64
cmake --build . --config Release
 

---

## What Gets Created

 
ModGenerator-main/
├── food.xml// Your food items
├── resource.xml// Your resources
├── planet.xml// Your planets
├── system.xml// Your systems
├── mod.xml // Your mod setup
├── lang.xml// Display names
├── data.xml// Master file
├── build/// Compiled app
└── [other files]
 

---

// Check README.md for more details
// Check DEVELOPMENT.md to understand the code

Version 1.0.0 | Ready to go!
