#include "../include/Resource.h"
#include <sstream>

void Resource::generateXML() {
const std::string placeholderIcon = "coal";

for (const auto& resource : resources) {
std::string displayName = formatDisplayName(resource.name);

if (usePlaceholder) {
std::stringstream ss;
ss << "\t<item id=\"" << resource.name << "\" type=\"resource\" cost=\""
 << resource.cost << "\" weight=\"" << resource.weight << "\" icon=\""
 << placeholderIcon << ".ico\" />";

itemEntries.push_back(ss.str());
} else {
tileEntries.push_back("\t<tile id=\"" + resource.name + ".ico\" sheet=\"icons.png\" x=\"" 
 + std::to_string(tileIndex) + "\" />");
tileIndex++;

std::stringstream ss;
ss << "\t<item id=\"" << resource.name << "\" type=\"resource\" cost=\""
 << resource.cost << "\" weight=\"" << resource.weight << "\" icon=\""
 << resource.name << ".ico\" />";

itemEntries.push_back(ss.str());
}

langEntries.push_back("\t\t<text id=\"" + resource.name + "\">" + displayName + "</text>");
}
}
