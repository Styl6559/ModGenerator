#include <iostream>
#include <set>
#include <memory>
#include "include/InputHandler.h"
#include "include/FileUtils.h"
#include "include/Food.h"
#include "include/Resource.h"
#include "include/Mod.h"
#include "include/Planet.h"
#include "include/System.h"

std::set<std::string> usedModules;
bool langCreated = false;

void createLangFile() {
if (langCreated) return;

std::string langTemplate = 
R"(<?xml version="1.0" encoding="utf-8" ?>
<lang id="en_US">
	<section id="structure">

	</section>
	<section id="structure.tooltip">

	</section>
	<section id="item.names">

	</section>
	<section id="npc">

	</section>
	<section id="quests">

	</section>
	<section id="quest.description">

	</section>
	<section id="vehicle">

	</section>
	<section id="system">

	</section>
	<section id="system.desc">

	</section>
	<section id="system.planet">

	</section>
	<section id="system.planet.desc">

	</section>
</lang>
)";

std::string filePath = FileUtils::getUniqueFilename("lang", ".xml");
FileUtils::writeFile(filePath, langTemplate);
InputHandler::displaySuccess("Created " + filePath);
langCreated = true;
}

void runFoodModule() {
InputHandler::displayHeader("Food Item Mod XML Generator");
std::cout << "Press Enter to skip any optional field.\n\n";

Food food;

while (true) {
std::string name = InputHandler::ask("Enter food name: ");
if (name.empty()) break;

std::string weight = InputHandler::ask("Enter weight (default 1): ");
if (weight.empty()) weight = "1";

std::string health = InputHandler::ask("Enter health (optional, supports %): ");
std::string stamina = InputHandler::ask("Enter stamina (optional, supports %): ");

std::string cost = InputHandler::ask("Enter cost (skip for auto pricing): ");
if (cost.empty()) {
cost = std::to_string(Food::computeAutoCost(health, stamina));
std::cout << " → auto-cost set to " << cost << "\n";
}

food.addFood(name, weight, health, stamina, cost);

if (!InputHandler::askYesNo("Add another item? (Y/N): ")) break;
}

bool usePlaceholder = InputHandler::askYesNo("\nUse a single placeholder icon instead of real icons? (Y/N): ");
food.setUsePlaceholder(usePlaceholder);

if (usePlaceholder) {
std::cout << "\n→ All items will use placeholder: meat.ico\n\n";
} else {
std::cout << "\n→ Using real icons per food item.\n\n";
}

food.generateXML();

std::string filePath = FileUtils::getUniqueFilename("food", ".xml");

std::string xmlContent = "<?xml version=\"1.0\" encoding=\"utf-8\" ?>\n<data>\n";

if (!usePlaceholder) {
for (const auto& tile : food.getTileEntries()) {
xmlContent += tile + "\n";
}
}

for (const auto& item : food.getItemEntries()) {
xmlContent += item + "\n";
}

xmlContent += "</data>\n";

FileUtils::writeFile(filePath, xmlContent);
InputHandler::displaySuccess("XML file updated: " + filePath);
InputHandler::displaySuccess("lang.xml updated with " + 
std::to_string(food.getLangEntries().size()) + 
" food names.");

usedModules.insert("food.xml");
}

void runResourceModule() {
InputHandler::displayHeader("Resource Mod XML Generator");
std::cout << "Press Enter to accept the default where shown.\n\n";

Resource resource;

while (true) {
std::string name = InputHandler::ask("Enter resource name: ");
if (name.empty()) break;

std::string cost = InputHandler::ask("Enter cost: ");
std::string weight = InputHandler::ask("Enter weight (default 5): ");
if (weight.empty()) weight = "5";

resource.addResource(name, cost, weight);

if (!InputHandler::askYesNo("Add another resource? (Y/N): ")) break;
}

bool usePlaceholder = InputHandler::askYesNo("\nUse a single placeholder icon? (Y/N): ");
resource.setUsePlaceholder(usePlaceholder);

std::cout << (usePlaceholder ? "\n→ Placeholder: coal.ico for all\n\n" 
 : "\n→ Real icons per resource\n\n");

resource.generateXML();

std::string filePath = FileUtils::getUniqueFilename("resource", ".xml");

std::string xmlContent = "<?xml version=\"1.0\" encoding=\"utf-8\" ?>\n<data>\n";

if (!usePlaceholder) {
for (const auto& tile : resource.getTileEntries()) {
xmlContent += tile + "\n";
}
}

for (const auto& item : resource.getItemEntries()) {
xmlContent += item + "\n";
}

xmlContent += "</data>\n";

FileUtils::writeFile(filePath, xmlContent);
InputHandler::displaySuccess(filePath + " written");
InputHandler::displaySuccess("lang.xml updated with " + 
std::to_string(resource.getLangEntries().size()) + 
" resource names.");

usedModules.insert("resource.xml");
}

void runModModule() {
InputHandler::displayHeader("Mod.xml Creator");
std::cout << "Press Enter to accept the default where shown.\n\n";

Mod mod;

std::string name = InputHandler::ask("Enter mod name: ");
mod.setName(name);

std::string description = InputHandler::ask("Enter description: ");
mod.setDescription(description);

std::string author = InputHandler::ask("Enter author name: ");
mod.setAuthor(author);

std::string version = InputHandler::ask("Enter version (default 1.0.0): ");
mod.setVersion(version.empty() ? "1.0.0" : version);

std::cout << "\nEnter required mods (press Enter to skip), case sensitive:\n";
while (true) {
std::string req = InputHandler::ask(" → Require: ");
if (req.empty()) break;
mod.addRequire(req);
}

std::cout << "\nEnter mods to load after (press Enter to skip), case sensitive:\n";
while (true) {
std::string loadAfter = InputHandler::ask(" → Load After: ");
if (loadAfter.empty()) break;
mod.addLoadAfter(loadAfter);
}

mod.addLoadAfter("Full Version");

std::cout << "\nEnter addon mods (press Enter to skip), case sensitive:\n";
while (true) {
std::string addon = InputHandler::ask(" → Addon: ");
if (addon.empty()) break;
mod.addAddon(addon);
}

std::string xmlContent = mod.generateXML();
FileUtils::writeFile("mod.xml", xmlContent);
InputHandler::displaySuccess("Mod file created: mod.xml");
}

void runPlanetModule() {
InputHandler::displayHeader("Planet XML Generator");

Planet planet;
std::string xml = "<?xml version=\"1.0\" encoding=\"utf-8\" ?>\n<data>\n";

while (true) {
std::string name = InputHandler::ask("Enter planet name (type \"skip\" or \"done\" to finish): ");
if (name == "skip" || name == "done") break;

std::string type = InputHandler::ask("Type (barren, habitable, gas): ");
std::string sizeKey = InputHandler::ask("Orbit Size (1–6, default=3): ");
if (sizeKey.empty()) sizeKey = "3";

bool tidallyLocked = InputHandler::askYesNo("Tidally locked? (Y/N): ");

xml += planet.generatePlanetXML(name, type, tidallyLocked);
}

xml += "</data>\n";

std::string filePath = FileUtils::getUniqueFilename("planet", ".xml");
FileUtils::writeFile(filePath, xml);
InputHandler::displaySuccess("Planet XML file created: " + filePath);

usedModules.insert("planet.xml");
}

void runSystemModule() {
InputHandler::displayHeader("System XML Generator");

System system;
std::string systemName = InputHandler::ask("Enter system name: ");
std::string countStr = InputHandler::ask("Number of planets (1-5): ");

int planetCount = 3; // default
try {
planetCount = std::stoi(countStr);
if (planetCount < 1 || planetCount > 5) planetCount = 3;
} catch (...) {
planetCount = 3;
}

std::string xmlContent = system.generateSystemXML(systemName, planetCount);

std::string filePath = FileUtils::getUniqueFilename("system", ".xml");
FileUtils::writeFile(filePath, xmlContent);
InputHandler::displaySuccess("System XML file created: " + filePath);

usedModules.insert("system.xml");
}

void mainLoop();

void mainLoop() {
createLangFile();

std::cout << "\n🛠️Mod Generator Launcher\n\n";
std::cout << "Select a category:\n";
std::cout << "1. Food\n";
std::cout << "2. Resource\n";
std::cout << "3. Mod\n";
std::cout << "4. Planet\n";
std::cout << "5. System\n";
std::cout << "6. Exit (Must choose while exiting - Necessary for compilation)\n";

std::string choice = InputHandler::ask("\nEnter choice: ");

if (choice == "6" || choice == "exit" || choice == "quit") {
if (!usedModules.empty()) {
std::string includes;
for (const auto& module : usedModules) {
includes += "\t<include id=\"" + module + "\" />\n";
}
includes += "\t<include id=\"lang.xml\" includeRoot=\"true\" />\n";

std::string dataXml = "<?xml version=\"1.0\" encoding=\"utf-8\" ?>\n<data>\n"
+ includes + 
"</data>\n";

FileUtils::writeFile("data.xml", dataXml);
InputHandler::displaySuccess("Generated data.xml with used modules and lang.xml.");
} else {
InputHandler::displayWarning("No modules used. data.xml not created.");
}

std::cout << "Exiting.\n";
return;
}

try {
if (choice == "1") {
runFoodModule();
} else if (choice == "2") {
runResourceModule();
} else if (choice == "3") {
runModModule();
} else if (choice == "4") {
runPlanetModule();
} else if (choice == "5") {
runSystemModule();
} else {
InputHandler::displayError("Invalid choice. Try again.");
}

std::cout << "\nReturning to launcher...\n";
mainLoop();
} catch (const std::exception& e) {
InputHandler::displayError(std::string("Error: ") + e.what());
mainLoop();
}
}

int main() {
try {
mainLoop();
} catch (const std::exception& e) {
std::cerr << "Fatal error: " << e.what() << std::endl;
return 1;
}
return 0;
}
