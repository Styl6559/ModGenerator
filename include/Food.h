#ifndef FOOD_H
#define FOOD_H

#include <string>
#include <vector>
#include <regex>
#include <cmath>

class Food {
private:
struct FoodItem {
std::string name;
std::string weight;
std::string health;
std::string stamina;
std::string cost;
};

std::vector<FoodItem> foods;
std::vector<std::string> tileEntries;
std::vector<std::string> itemEntries;
std::vector<std::string> langEntries;
int tileIndex = 0;
bool usePlaceholder = true;

public:
Food() = default;
virtual ~Food() = default;

void addFood(const std::string& name, const std::string& weight,
 const std::string& health, const std::string& stamina,
 const std::string& cost) {
foods.push_back({name, weight, health, stamina, cost});
}

void setUsePlaceholder(bool use) {
usePlaceholder = use;
}

static int computeAutoCost(const std::string& health, const std::string& stamina);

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

#endif // FOOD_H
