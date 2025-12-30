#ifndef PLANET_H
#define PLANET_H

#include <string>
#include <vector>
#include <map>

class Planet {
private:
struct SizeConfig {
int width;
int height;
};

static constexpr int NUM_SIZE_OPTIONS = 6;

std::vector<std::string> gasTints = {
"hydrogen", // f0f7ff
"methane",// 76d4ff
"ammonia",// e0e0ff
"sulfuric", // ebe58b
"neon", // ffd700
"argon",// b0c4de
"chlorine", // 7fff00
"crimson",// dc143c
"plasma", // ff00ff
"glacier",// aeefff
"obsidian"// 1c1c1c
};

public:
Planet() = default;
virtual ~Planet() = default;

static void hexToHSL(const std::string& hex, float& h, float& s, float& l);

static std::string hslToHex(float h, float s, float l);

static std::string adjustColorHSL(const std::string& hex, int delta);

static SizeConfig getSizeConfig(const std::string& sizeKey);

std::string getGasTint(const std::string& tintName) const;

std::string generatePlanetXML(const std::string& planetName, 
const std::string& type, 
bool tidallyLocked) const;

const std::vector<std::string>& getGasTints() const {
return gasTints;
}
};

#endif // PLANET_H
