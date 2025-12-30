#ifndef PLANET_INTERIOR_H
#define PLANET_INTERIOR_H

#include <string>
#include <map>

class PlanetInterior {
private:
struct LayerConfig {
std::string type;
std::string sheet;
std::string x;
std::string y;
std::string additional;
};

public:
PlanetInterior() = default;
virtual ~PlanetInterior() = default;

static std::string getDrySkyColor(const std::string& colorName);

static std::string getLushySkyColor(const std::string& colorName);

static std::string getWaterColor(const std::string& colorName);

static std::string generateDryPlanetXML(const std::string& planetID, 
 const std::string& skyColor);

static std::string generateLushyPlanetXML(const std::string& planetID,
 bool hasWater);

static std::string generateMountainLayer(const std::string& mountainType);

static std::string generateCloudLayers(const std::string& cloudType, 
int speedScale);

static std::string generateForestLayer(const std::string& forestType);
};

#endif // PLANET_INTERIOR_H
