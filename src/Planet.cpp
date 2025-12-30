#include "../include/Planet.h"
#include <cmath>
#include <sstream>
#include <iomanip>

void Planet::hexToHSL(const std::string& hex, float& h, float& s, float& l) {
std::string hexValue = hex;
if (hexValue[0] == '#') {
hexValue = hexValue.substr(1);
}

float r = std::stoi(hexValue.substr(0, 2), nullptr, 16) / 255.0f;
float g = std::stoi(hexValue.substr(2, 2), nullptr, 16) / 255.0f;
float b = std::stoi(hexValue.substr(4, 2), nullptr, 16) / 255.0f;

float maxC = std::max({r, g, b});
float minC = std::min({r, g, b});
l = (maxC + minC) / 2.0f;

if (maxC == minC) {
h = s = 0.0f;
return;
}

float d = maxC - minC;
s = l > 0.5f ? d / (2.0f - maxC - minC) : d / (maxC + minC);

if (maxC == r) {
h = std::fmod((g - b) / d + (g < b ? 6.0f : 0.0f), 6.0f);
} else if (maxC == g) {
h = (b - r) / d + 2.0f;
} else {
h = (r - g) / d + 4.0f;
}
h /= 6.0f;

h *= 360.0f;
s *= 100.0f;
l *= 100.0f;
}

std::string Planet::hslToHex(float h, float s, float l) {
h /= 360.0f;
s /= 100.0f;
l /= 100.0f;

auto hue2rgb = [](float p, float q, float t) {
if (t < 0.0f) t += 1.0f;
if (t > 1.0f) t -= 1.0f;
if (t < 1.0f / 6.0f) return p + (q - p) * 6.0f * t;
if (t < 1.0f / 2.0f) return q;
if (t < 2.0f / 3.0f) return p + (q - p) * (2.0f / 3.0f - t) * 6.0f;
return p;
};

float r, g, b;
if (s == 0.0f) {
r = g = b = l;
} else {
float q = l < 0.5f ? l * (1.0f + s) : l + s - l * s;
float p = 2.0f * l - q;
r = hue2rgb(p, q, h + 1.0f / 3.0f);
g = hue2rgb(p, q, h);
b = hue2rgb(p, q, h - 1.0f / 3.0f);
}

auto toHex = [](float x) {
int val = static_cast<int>(std::round(x * 255.0f));
std::stringstream ss;
ss << std::hex << std::setfill('0') << std::setw(2) << val;
return ss.str();
};

return toHex(r) + toHex(g) + toHex(b);
}

std::string Planet::adjustColorHSL(const std::string& hex, int delta) {
float h, s, l;
hexToHSL(hex, h, s, l);
l = std::min(100.0f, std::max(0.0f, l + delta));
return hslToHex(h, s, l);
}

Planet::SizeConfig Planet::getSizeConfig(const std::string& sizeKey) {
static const std::map<std::string, SizeConfig> sizeMap = {
{"1", {128, 32}},
{"2", {192, 48}},
{"3", {256, 64}},
{"4", {512, 64}},
{"5", {1024, 96}},
{"6", {1536, 128}}
};

auto it = sizeMap.find(sizeKey);
if (it != sizeMap.end()) {
return it->second;
}
return {256, 64}; // default
}

std::string Planet::getGasTint(const std::string& tintName) const {
static const std::map<std::string, std::string> tintMap = {
{"hydrogen", "f0f7ff"},
{"methane", "76d4ff"},
{"ammonia", "e0e0ff"},
{"sulfuric", "ebe58b"},
{"neon", "ffd700"},
{"argon", "b0c4de"},
{"chlorine", "7fff00"},
{"crimson", "dc143c"},
{"plasma", "ff00ff"},
{"glacier", "aeefff"},
{"obsidian", "1c1c1c"}
};

auto it = tintMap.find(tintName);
if (it != tintMap.end()) {
return it->second;
}
return "f0f7ff"; // default
}

std::string Planet::generatePlanetXML(const std::string& planetName, 
const std::string& type, 
bool tidallyLocked) const {
std::stringstream ss;

ss << "\t<planet id=\"" << planetName << "\" type=\"" << type << "\"";
if (tidallyLocked) {
ss << " tidallyLocked=\"true\"";
}
ss << " />\n";

return ss.str();
}
