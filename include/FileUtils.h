#ifndef FILE_UTILS_H
#define FILE_UTILS_H

#include <string>
#include <fstream>
#include <sstream>
#include <filesystem>

namespace fs = std::filesystem;

class FileUtils {
public:
static void writeFile(const std::string& filePath, const std::string& content) {
std::ofstream file(filePath);
if (!file.is_open()) {
throw std::runtime_error("Failed to open file: " + filePath);
}
file << content;
file.close();
}

static std::string readFile(const std::string& filePath) {
std::ifstream file(filePath);
if (!file.is_open()) {
throw std::runtime_error("Failed to open file: " + filePath);
}
std::stringstream buffer;
buffer << file.rdbuf();
return buffer.str();
}

static bool fileExists(const std::string& filePath) {
return fs::exists(filePath);
}

static std::string getUniqueFilename(const std::string& baseName, const std::string& ext) {
std::string filePath = baseName + ext;
int counter = 2;

while (fs::exists(filePath)) {
filePath = baseName + "(" + std::to_string(counter) + ")" + ext;
counter++;
}

return filePath;
}

static size_t findSection(const std::string& content, const std::string& sectionId) {
return content.find(sectionId);
}

static std::string insertContent(const std::string& content, size_t position,
 const std::string& insertText) {
return content.substr(0, position) + insertText + content.substr(position);
}
};

#endif // FILE_UTILS_H
