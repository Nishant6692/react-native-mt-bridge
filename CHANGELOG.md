# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-01-XX

### 🎉 Initial Release

#### Added

- Core multithreading bridge functionality
- TurboModule support with classic bridge fallback
- Android implementation with Kotlin
  - Thread pool based on CPU cores
  - Task registry pattern
  - TV-safe execution
- iOS implementation with Swift
  - DispatchQueue-based threading
  - Task registry pattern
  - Apple TV compatible
- TypeScript API
  - `runInThread<T>()` function
  - `isTurboModuleEnabled()` function
  - `getThreadPoolSize()` function
  - Full type safety
- Built-in example tasks
  - `parseJson` - JSON parsing
  - `heavyComputation` - CPU-intensive calculations
  - `processString` - String operations
  - `processArray` - Array processing
- Error handling
  - `MTBridgeError` base class
  - `MTBridgeTimeoutError` for timeouts
  - `MTBridgeTaskNotFoundError` for missing tasks
- Timeout support for long-running tasks
- Promise-based async API
- Comprehensive documentation
  - README with examples
  - API reference
  - Contributing guide
  - Example usage file
- Platform support
  - Android TV (API 21+)
  - iOS (12.0+)
  - Apple TV / tvOS (12.0+)
- Auto-linking support
- NPM package ready

#### Features

- ✅ Zero JS thread blocking
- ✅ Zero UI thread blocking
- ✅ CPU core-based thread pool sizing
- ✅ JSON serialization/deserialization
- ✅ Type-safe TypeScript API
- ✅ TV-optimized architecture
- ✅ Production-ready error handling
- ✅ Parallel execution support
- ✅ Comprehensive logging

#### Documentation

- Complete README with usage examples
- TV-specific considerations
- Performance benchmarks
- Architecture diagram
- API reference
- Contributing guidelines

---

## [Unreleased]

### Planned Features

- JSI direct binding for zero-copy operations
- SharedArrayBuffer support
- Task priority queue
- Task cancellation support
- Progress callback support
- Web Workers API compatibility
- Performance profiling tools
- More built-in tasks

### Potential Improvements

- Reduce bridge overhead further
- Add more granular error types
- Support for binary data (Images, Video)
- Task scheduling and queuing
- Memory usage monitoring

---

For migration guides and detailed changes, see [MIGRATION.md](MIGRATION.md)

