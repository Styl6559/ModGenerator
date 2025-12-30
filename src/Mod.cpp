#include "../include/Mod.h"
#include <sstream>

std::string Mod::generateXML() const {
std::stringstream ss;

ss << "<?xml version=\"1.0\" encoding=\"utf-8\" ?>\n<mod>\n";
ss << "<name>" << name << "</name>\n";
ss << "<description>" << description << "</description>\n";
ss << "<author>" << author << "</author>\n";
ss << "<version>" << version << "</version>\n";

for (const auto& req : requires) {
ss << "<requires>" << req << "</requires>\n";
}

for (const auto& la : loadAfter) {
ss << "<loadAfter>" << la << "</loadAfter>\n";
}

ss << "<init>\n";

for (const auto& addon : addons) {
ss << "<section if=\"modEnabled('" << addon << "')\">\n";
ss << "<include id=\"" << addon << ".xml\" />\n";
ss << "</section>\n";
}

ss << "<include id=\"data.xml\" />\n";
ss << "</init>\n</mod>\n";

return ss.str();
}
