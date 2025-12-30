#ifndef MOD_H
#define MOD_H

#include <string>
#include <vector>

class Mod {
private:
std::string name;
std::string description;
std::string author;
std::string version;
std::vector<std::string> requires;
std::vector<std::string> loadAfter;
std::vector<std::string> addons;

public:
Mod() : version("1.0.0") {}
virtual ~Mod() = default;

void setName(const std::string& n) { name = n; }
void setDescription(const std::string& d) { description = d; }
void setAuthor(const std::string& a) { author = a; }
void setVersion(const std::string& v) { version = v; }

void addRequire(const std::string& mod) {
requires.push_back(mod);
}

void addLoadAfter(const std::string& mod) {
loadAfter.push_back(mod);
}

void addAddon(const std::string& addon) {
addons.push_back(addon);
if (loadAfter.empty() || loadAfter.back() != "Full Version") {
loadAfter.push_back(addon);
} else {
loadAfter.insert(loadAfter.end() - 1, addon);
}
}

std::string generateXML() const;

const std::vector<std::string>& getRequires() const { return requires; }
const std::vector<std::string>& getLoadAfter() const { return loadAfter; }
const std::vector<std::string>& getAddons() const { return addons; }
};

#endif // MOD_H
