#ifndef SYSTEM_H
#define SYSTEM_H

#include <string>
#include <vector>
#include <map>

class System {
private:
struct OrbitOffset {
int orbitOffX;
int orbitOffY;
int offsetX;
int offsetY;
};

struct TileSupport {
int planetSize;
std::vector<std::string> layers;
};

static constexpr int MAX_PLANETS = 5;

// Orbit offset configurations
static const std::map<std::string, OrbitOffset> ORBIT_OFFSETS;

// Planet count to orbit assignments
static const std::map<int, std::vector<std::string>> COUNT_TO_ORBITS;

// Tile support per planet size
static const std::map<int, std::vector<std::string>> TILE_SUPPORT;

public:
System() = default;
virtual ~System() = default;

static std::string formatDisplayName(const std::string& id);

static void appendLangEntry(const std::string& langPath, const std::string& sectionId,
 const std::string& id, const std::string& text);

static const OrbitOffset& getOrbitOffset(const std::string& orbitName);

static const std::vector<std::string>& getOrbitsForCount(int planetCount);

static const std::vector<std::string>& getTileSupportForSize(int size);

std::string generateSystemXML(const std::string& systemName, int planetCount) const;
};

#endif // SYSTEM_H
