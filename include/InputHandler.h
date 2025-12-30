#ifndef INPUT_HANDLER_H
#define INPUT_HANDLER_H

#include <string>
#include <iostream>
#include <cstdlib>

class InputHandler {
public:
static std::string ask(const std::string& prompt) {
std::cout << prompt;
std::string input;
std::getline(std::cin, input);

size_t start = input.find_first_not_of(" \t\r\n");
size_t end = input.find_last_not_of(" \t\r\n");

if (start == std::string::npos) {
return "";
}

return input.substr(start, end - start + 1);
}

static bool askYesNo(const std::string& prompt) {
std::string response = ask(prompt);
return response.length() > 0 &&
 (response[0] == 'y' || response[0] == 'Y');
}

static std::string displayMenu(const std::string& title,
 const std::vector<std::string>& options) {
std::cout << "\n" << title << "\n";
for (size_t i = 0; i < options.size(); ++i) {
std::cout << "" << (i + 1) << ". " << options[i] << "\n";
}
return ask("\nEnter choice: ");
}

static void clearScreen() {
#ifdef _WIN32
system("cls");
#else
system("clear");
#endif
}

static void displayHeader(const std::string& text) {
std::cout << "\n🛠️" << text << "\n";
std::cout << std::string(text.length() + 4, '=') << "\n\n";
}

static void displaySuccess(const std::string& message) {
std::cout << "\n✅ " << message << "\n";
}

static void displayError(const std::string& message) {
std::cout << "\n❌ " << message << "\n";
}

static void displayWarning(const std::string& message) {
std::cout << "\n⚠️" << message << "\n";
}
};

#endif // INPUT_HANDLER_H
