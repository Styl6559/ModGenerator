#ifndef RESOURCE_H
#define RESOURCE_H

#include <string>
#include <vector>
#include <regex>

class Resource {
private:
struct ResourceItem {
std::string name;
std::string cost;
std::string weight;
};

std::vector<ResourceItem> resources;
std::vector<std::string> tileEntries;
std::vector<std::string> itemEntries;
std::vector<std::string> langEntries;
int tileIndex = 0;
bool usePlaceholder = true;

public:
Resource() = default;
virtual ~Resource() = default;

void addResource(const std::string& name, const std::string& cost,
const std::string& weight) {
resources.push_back({name, cost, weight});
}

void setUsePlaceholder(bool use) {
usePlaceholder = use;
}

static std::string formatDisplayName(const std::string& name) {
std::string result = name;
std::regex underscore("_");
result = std::regex_replace(result, underscore, " ");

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

void generateXML();

const std::vector<std::string>& getTileEntries() const {
return tileEntries;
}

const std::vector<std::string>& getItemEntries() const {
return itemEntries;
}

const std::vector<std::string>& getLangEntries() const {
return langEntries;
}

int getTileIndex() const {
return tileIndex;
}
};

#endif // RESOURCE_H
