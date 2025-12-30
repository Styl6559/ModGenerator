#include "../include/Food.h"
#include <cmath>
#include <sstream>

int Food::computeAutoCost(const std::string& health, const std::string& stamina) {
auto parse = [](const std::string& s) -> float {
if (s.empty()) return 0.0f;

std::string copy = s;
if (!copy.empty() && copy.back() == '%') {
copy.pop_back();
}

try {
return std::stof(copy);
} catch (...) {
return 0.0f;
}
};

bool hIsPct = !health.empty() && health.back() == '%';
bool sIsPct = !stamina.empty() && stamina.back() == '%';

if (hIsPct || sIsPct) {
float Q = parse(health) + parse(stamina);
float raw = 1.8509877119294913f
+ 3.0799502267268408f * Q
+ 0.005506299430873297f * Q * Q;
int result = std::max(5.0f, std::round(raw / 5) * 5);
return result;
} else {
float P = parse(health) * 4 + parse(stamina);
float raw = 11.730752595810944f
+ 0.15937212808821408f * P
+ 0.00010028276716300677f * P * P;
int result = std::max(5.0f, std::round(raw / 5) * 5);
return result;
}
}

void Food::generateXML() {
const std::string placeholderIcon = "meat";

for (const auto& food : foods) {
std::string displayName = formatDisplayName(food.name);

if (usePlaceholder) {
std::stringstream ss;
ss << "\t<item id=\"" << food.name << "\" type=\"food\" cost=\""
 << food.cost << "\" weight=\"" << food.weight << "\"";

if (!food.health.empty()) {
ss << " health=\"" << food.health << "\"";
}
if (!food.stamina.empty()) {
ss << " stamina=\"" << food.stamina << "\"";
}
ss << " icon=\"" << placeholderIcon << ".ico\" />";

itemEntries.push_back(ss.str());
} else {
tileEntries.push_back("\t<tile id=\"" + food.name + ".ico\" sheet=\"icons.png\" x=\"" 
 + std::to_string(tileIndex) + "\" />");
tileIndex++;

std::stringstream ss;
ss << "\t<item id=\"" << food.name << "\" type=\"food\" cost=\""
 << food.cost << "\" weight=\"" << food.weight << "\"";

if (!food.health.empty()) {
ss << " health=\"" << food.health << "\"";
}
if (!food.stamina.empty()) {
ss << " stamina=\"" << food.stamina << "\"";
}
ss << " icon=\"" << food.name << ".ico\" />";

itemEntries.push_back(ss.str());
}

langEntries.push_back("\t\t<text id=\"" + food.name + "\">" + displayName + "</text>");
}
}
