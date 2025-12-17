# Contributing to react-native-mt-bridge

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to this project.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [How to Contribute](#how-to-contribute)
- [Code Style](#code-style)
- [Testing](#testing)
- [Pull Request Process](#pull-request-process)

## 📜 Code of Conduct

Please be respectful and constructive in all interactions.

## 🚀 Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/yourusername/react-native-mt-bridge.git`
3. Create a branch: `git checkout -b feature/my-feature`

## 🛠 Development Setup

### Prerequisites

- Node.js 16+
- React Native development environment
- Xcode (for iOS development)
- Android Studio (for Android development)

### Install Dependencies

```bash
yarn install
```

### Build the Package

```bash
yarn prepare
```

## 🤝 How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported
2. Create a new issue with:
   - Clear title
   - Detailed description
   - Steps to reproduce
   - Expected vs actual behavior
   - Platform and version info

### Suggesting Features

1. Check if the feature has been requested
2. Create a new issue with:
   - Clear description
   - Use cases
   - Expected behavior
   - Potential implementation approach

### Submitting Code

1. Make your changes
2. Write/update tests
3. Update documentation
4. Commit with clear messages
5. Push to your fork
6. Open a Pull Request

## 🎨 Code Style

### TypeScript/JavaScript

- Use TypeScript for all new code
- Follow ESLint rules
- Use Prettier for formatting
- Write JSDoc comments for public APIs

### Kotlin (Android)

- Follow Kotlin coding conventions
- Use meaningful variable names
- Add KDoc comments for public methods

### Swift (iOS)

- Follow Swift API Design Guidelines
- Use meaningful variable names
- Add documentation comments

### Run Linters

```bash
yarn lint
yarn typescript
```

## 🧪 Testing

### Run Tests

```bash
yarn test
```

### Manual Testing

Test on:
- Android phone
- Android TV
- iOS phone
- Apple TV

## 📝 Pull Request Process

1. **Update Documentation** - Update README if needed
2. **Add Tests** - Include tests for new features
3. **Update Changelog** - Add entry to CHANGELOG.md
4. **Clear Description** - Explain what and why
5. **Link Issues** - Reference related issues
6. **CI Checks** - Ensure all checks pass

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
How was this tested?

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-reviewed
- [ ] Commented hard-to-understand areas
- [ ] Updated documentation
- [ ] No new warnings
- [ ] Added tests
- [ ] All tests pass
```

## 🏗 Project Structure

```
react-native-mt-bridge/
├── src/              # TypeScript source
├── android/          # Android (Kotlin) implementation
├── ios/              # iOS (Swift) implementation
├── example/          # Example app
└── docs/             # Additional documentation
```

## 📚 Resources

- [React Native Documentation](https://reactnative.dev)
- [TurboModules Guide](https://reactnative.dev/docs/the-new-architecture/pillars-turbomodules)
- [Kotlin Documentation](https://kotlinlang.org/docs/)
- [Swift Documentation](https://swift.org/documentation/)

## ❓ Questions?

Feel free to open a discussion or reach out via email.

Thank you for contributing! 🎉

