#include "../include/PlanetInterior.h"
#include <map>
#include <sstream>

std::string PlanetInterior::getDrySkyColor(const std::string& colorName) {
static const std::map<std::string, std::string> colorMap = {
{"orange", "ff9933"},
{"blue", "3399ff"},
{"purple", "9933ff"},
{"red", "ff3333"},
{"green", "33ff99"},
{"yellow", "ffff33"},
{"pink", "ff66cc"},
{"mint", "66ffcc"},
{"gold", "ffd700"}
};

auto it = colorMap.find(colorName);
if (it != colorMap.end()) {
return it->second;
}
return "ff9933"; // default orange
}

std::string PlanetInterior::getLushySkyColor(const std::string& colorName) {
static const std::map<std::string, std::string> colorMap = {
{"violet", "7b62e8"},
{"cyan", "84e3d7"},
{"green", "7ed957"},
{"orange", "f4a261"},
{"red", "e76f51"},
{"blue", "0077b6"},
{"yellow", "fcd34d"},
{"pink", "ff8fa3"},
{"mint", "a4f9c8"}
};

auto it = colorMap.find(colorName);
if (it != colorMap.end()) {
return it->second;
}
return "7b62e8"; // default violet
}

std::string PlanetInterior::getWaterColor(const std::string& colorName) {
static const std::map<std::string, std::string> colorMap = {
{"blue", "0b3a5a"},
{"teal", "008080"},
{"navy", "000080"}
};

auto it = colorMap.find(colorName);
if (it != colorMap.end()) {
return it->second;
}
return "0b3a5a"; // default blue
}

std::string PlanetInterior::generateDryPlanetXML(const std::string& planetID, 
 const std::string& skyColor) {
std::stringstream ss;

ss << "\t<tile id=\"" << planetID << ".sky\" sheet=\"{core}/start/parallax/night_bg.png\" />\n";
ss << "\t<animation id=\"" << planetID << ".sky\" count=\"1\" color=\"" << skyColor 
 << "\" colorScale=\"1.5\" />\n";
ss << "\t<parallax id=\"" << planetID << "\" mapBG=\"0\" skyColor=\"0\">\n";
ss << "\t\t<layer p=\"0\" day=\"true\"><tile id=\"" << planetID 
 << ".sky\" animation=\"" << planetID << ".sky\" /></layer>\n";
ss << "\t\t<layer p=\"0\" day=\"false\" glow=\"true\"><tile sheet=\"{mod:full_version}/space/night_bg.png\" x=\"0\" y=\"0\" /></layer>\n";
ss << "\t\t<layer type=\"back\" />\n";
ss << "\t</parallax>\n";

return ss.str();
}

std::string PlanetInterior::generateLushyPlanetXML(const std::string& planetID,
bool hasWater) {
std::stringstream ss;

ss << "\t<parallax id=\"" << planetID << "\" mapBG=\"1b6a9d\" mapBGHeight=\"80\" waterLevel=\"0\">\n";
ss << "\t\t<layer p=\"0\" day=\"false\" glow=\"true\"><tile sheet=\"{mod:full_version}/space/night_bg.png\" x=\"0\" y=\"0\" /></layer>\n";
ss << "\t\t<layer p=\"0\" day=\"true\"><rect color=\"438a9e\" x=\"0\" y=\"80\" width=\"256\" height=\"64\" /></layer>\n";

if (hasWater) {
ss << "\t\t<layer type=\"water\" image=\"{core}/start/parallax/water.png\" max_depth=\"80\" background=\"0b3a5a\" offsetY=\"12\" />\n";
ss << "\t\t<layer type=\"waves\" image=\"{core}/start/parallax/waves.png\" wave_height=\"4\" />\n";
}

ss << "\t\t<layer type=\"back\" />\n";
ss << "\t</parallax>\n";

return ss.str();
}

std::string PlanetInterior::generateMountainLayer(const std::string& mountainType) {
std::stringstream ss;

if (mountainType == "start") {
ss << "\t\t<layer p=\"0.0625\" py=\"0.25\"><tile sheet=\"{core}/start/parallax/tiles256.png\" x=\"6\" loop=\"false\" offsetX=\"16\" /></layer>\n";
} else if (mountainType == "tall") {
ss << "\t\t<layer p=\"0.0625\" py=\"0.25\"><tile sheet=\"{core}/science1/parallax/bg320.png\" x=\"0\" y=\"0\" loop=\"false\" dy=\"-6\" /></layer>\n";
} else if (mountainType == "pointed") {
ss << "\t\t<layer p=\"0.0625\" py=\"0.25\"><tile sheet=\"{core}/magic1/parallax/mountains.png\" x=\"0\" y=\"0\" loop=\"false\" /></layer>\n";
} else if (mountainType == "brown") {
ss << "\t\t<layer p=\"0.0625\" py=\"0.25\"><tile sheet=\"{mod:full_version}/space/colony/parallax256.png\" x=\"1\" loop=\"false\" offsetX=\"128\" /></layer>\n";
} else if (mountainType == "gold") {
ss << "\t\t<layer p=\"0.0625\" py=\"0.25\"><tile sheet=\"{mod:full_version}/space/unnature/bg.1\" x=\"0\" loop=\"false\" offsetX=\"64\" /></layer>\n";
}

return ss.str();
}

std::string PlanetInterior::generateCloudLayers(const std::string& cloudType, 
 int speedScale) {
std::stringstream ss;

if (cloudType == "dark") {
float speeds[] = {0.03125f, 0.0625f, 0.125f, 0.25f};
for (int i = 0; i < 4; ++i) {
speeds[i] *= speedScale;
}

ss << "\t\t<layer p=\"0.0625\" py=\"0.2\" scroll=\"" << speeds[0] 
 << "\" x=\"-100\" width=\"328\"><tile sheet=\"{mod:full_version}/science2/parallax/clouds.png\" x=\"0\" dy=\"-64\" /></layer>\n";
ss << "\t\t<layer p=\"0.125\" py=\"0.4\" scroll=\"" << speeds[1] 
 << "\" x=\"-100\" width=\"328\"><tile sheet=\"{mod:full_version}/science2/parallax/clouds.png\" x=\"3\" dy=\"-128\" /></layer>\n";
}

return ss.str();
}

std::string PlanetInterior::generateForestLayer(const std::string& forestType) {
std::stringstream ss;

if (forestType == "pine") {
ss << "\t\t<layer p=\"0.25\" py=\"0.75\">\n";
ss << "\t\t\t<tile sheet=\"{core}/start/parallax/tiles512.png\" x=\"2\" offsetX=\"-256\" dy=\"32\" loop=\"false\" />\n";
ss << "\t\t\t<tile sheet=\"{core}/start/parallax/tiles256.png\" x=\"4\" offsetX=\"256\" dy=\"32\" loop=\"false\" />\n";
ss << "\t\t\t<tile sheet=\"{core}/start/parallax/tiles512.png\" x=\"1\" offsetX=\"512\" dy=\"32\" loop=\"false\" />\n";
ss << "\t\t</layer>\n";
} else if (forestType == "dense") {
ss << "\t\t<layer p=\"0.25\" py=\"0.75\"><tile sheet=\"{core}/science1/parallax/bg640.png\" x=\"1\" y=\"0\" offsetX=\"320\" dy=\"40\" loop=\"false\" /></layer>\n";
}

return ss.str();
}
