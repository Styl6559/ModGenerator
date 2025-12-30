#include "../include/System.h"
#include <regex>
#include <fstream>
#include <sstream>

const std::map<std::string, System::OrbitOffset> System::ORBIT_OFFSETS = {
{"orbit1", {-6, -7, -54, -15}},
{"orbit2", {-8, -12, -23, -4}},
{"orbit3", {-20, -23, 13, 15}},
{"orbit4", {-25, 0, 63, 15}},
{"orbit5", {-24, 0, 115, 20}}
};

const std::map<int, std::vector<std::string>> System::COUNT_TO_ORBITS = {
{1, {"orbit3"}},
{2, {"orbit2", "orbit4"}},
{3, {"orbit2", "orbit4", "orbit5"}},
{4, {"orbit1", "orbit3", "orbit4", "orbit5"}},
{5, {"orbit1", "orbit2", "orbit3", "orbit3", "orbit5"}}
};

const std::map<int, std::vector<std::string>> System::TILE_SUPPORT = {
{1, {}},
{2, {}},
{3, {}},
{4, {"land", "clouds"}},
{5, {"land", "clouds", "rings"}}
};

std::string System::formatDisplayName(const std::string& id) {
std::string result = id;

std::regex pattern("[_\\.]+");
result = std::regex_replace(result, pattern, " ");

bool capitalizeNext = true;
for (char& c : result) {
if (capitalizeNext && std::isalpha(c)) {
c = std::toupper(c);
capitalizeNext = false;
} else if (c == ' ') {
capitalizeNext = true;
}
}

return result;
}

void System::appendLangEntry(const std::string& langPath, const std::string& sectionId,
const std::string& id, const std::string& text) {
std::ifstream file(langPath);
if (!file.is_open()) {
throw std::runtime_error("Cannot open lang file: " + langPath);
}

std::stringstream buffer;
buffer << file.rdbuf();
std::string content = buffer.str();
file.close();

std::string startTag = "<section id=\"" + sectionId + "\">";
size_t idx = content.find(startTag);
if (idx == std::string::npos) {
throw std::runtime_error("Section not found: " + sectionId);
}

size_t insertPos = content.find('\n', idx) + 1;
std::string entry = "\t\t<text id=\"" + id + "\">" + text + "</text>\n";

std::string updated = content.substr(0, insertPos) + entry + content.substr(insertPos);

std::ofstream outfile(langPath);
outfile << updated;
outfile.close();
}

const System::OrbitOffset& System::getOrbitOffset(const std::string& orbitName) {
return ORBIT_OFFSETS.at(orbitName);
}

const std::vector<std::string>& System::getOrbitsForCount(int planetCount) {
return COUNT_TO_ORBITS.at(planetCount);
}

const std::vector<std::string>& System::getTileSupportForSize(int size) {
return TILE_SUPPORT.at(size);
}

std::string System::generateSystemXML(const std::string& systemName, int planetCount) const {
std::stringstream ss;

ss << "<?xml version=\"1.0\" encoding=\"utf-8\" ?>\n";
ss << "<data>\n";
ss << "\t<system id=\"" << systemName << "\">\n";
ss << "\t\t<!-- " << planetCount << " planets -->\n";
ss << "\t</system>\n";
ss << "</data>\n";

return ss.str();
}
