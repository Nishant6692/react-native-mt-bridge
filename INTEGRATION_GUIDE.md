# Integration Guide

This guide will help you integrate `react-native-mt-bridge` into your React Native TV app.

## 📱 Prerequisites

- React Native 0.60+
- Android: API 21+ (Android 5.0+)
- iOS: 12.0+
- Node.js 16+

## 🚀 Installation

### Step 1: Install the Package

```bash
npm install react-native-mt-bridge
# or
yarn add react-native-mt-bridge
```

### Step 2: iOS Setup

```bash
cd ios
pod install
cd ..
```

### Step 3: Android Setup

No additional steps needed! Auto-linking handles everything.

## 🔧 Configuration

### Android Configuration (Optional)

If you need to customize the Android module, you can access it in your `MainApplication.kt`:

```kotlin
import com.mtbridge.TaskRegistry
import com.facebook.react.ReactApplication

class MainApplication : Application(), ReactApplication {
    override fun onCreate() {
        super.onCreate()
        
        // Register custom tasks
        TaskRegistry.getInstance().registerTask("myTask") { payload ->
            // Your task logic here
            mapOf("result" to "success")
        }
    }
}
```

### iOS Configuration (Optional)

For custom tasks in iOS, update your `AppDelegate.swift`:

```swift
import MTBridge

@UIApplicationMain
class AppDelegate: UIResponder, UIApplicationDelegate {
    
    func application(_ application: UIApplication, 
                    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        
        // Register custom tasks
        TaskRegistry.shared.registerTask(name: "myTask") { payload in
            // Your task logic here
            return ["result": "success"]
        }
        
        return true
    }
}
```

## 📝 Basic Usage

### Import the Package

```typescript
import {runInThread, getThreadPoolSize} from 'react-native-mt-bridge';
```

### Execute a Task

```typescript
async function processData() {
  try {
    const result = await runInThread('parseJson', {
      data: yourLargeJsonString,
    });
    console.log('Result:', result);
  } catch (error) {
    console.error('Error:', error);
  }
}
```

## 🎮 TV App Integration

### Android TV

#### Check if Running on TV

```typescript
import {Platform} from 'react-native';

if (Platform.isTV) {
  console.log('Running on Android TV');
}
```

#### Remote Control Optimization

```typescript
// Process heavy operations without blocking remote control responses
async function handleRemoteInput(videoData: any) {
  // This runs on background thread - remote stays responsive
  const processed = await runInThread('processVideo', videoData);
  return processed;
}
```

### Apple TV (tvOS)

#### Siri Remote Optimization

```typescript
// Keep Siri Remote responsive during heavy operations
async function handleTVOSGesture(gestureData: any) {
  const result = await runInThread('processGesture', gestureData);
  return result;
}
```

## 🎯 Common Use Cases

### 1. Video Frame Processing

```typescript
async function processVideoFrame(frameBuffer: number[]) {
  try {
    const result = await runInThread(
      'processArray',
      {
        data: frameBuffer,
        operation: 'average',
      },
      {timeout: 500} // 500ms timeout for real-time processing
    );
    return result;
  } catch (error) {
    console.error('Frame processing failed:', error);
    return null;
  }
}
```

### 2. DRM License Processing

First, register a custom task on the native side:

**Android (Kotlin):**

```kotlin
TaskRegistry.getInstance().registerTask("processDRM") { payload ->
    val licenseKey = payload.optString("license", "")
    
    // Your DRM processing logic
    val processedLicense = DRMProcessor.process(licenseKey)
    
    mapOf(
        "token" to processedLicense.token,
        "expiry" to processedLicense.expiry
    )
}
```

**iOS (Swift):**

```swift
TaskRegistry.shared.registerTask(name: "processDRM") { payload in
    let licenseKey = payload["license"] as? String ?? ""
    
    // Your DRM processing logic
    let processedLicense = DRMProcessor.process(licenseKey)
    
    return [
        "token": processedLicense.token,
        "expiry": processedLicense.expiry
    ]
}
```

**JavaScript:**

```typescript
interface DRMResult {
  token: string;
  expiry: number;
}

async function getDRMToken(licenseKey: string): Promise<DRMResult> {
  return await runInThread<DRMResult>('processDRM', {
    license: licenseKey,
  });
}
```

### 3. Analytics Batching

```typescript
interface AnalyticsEvent {
  event: string;
  timestamp: number;
  data: any;
}

async function processAnalyticsBatch(events: AnalyticsEvent[]) {
  const result = await runInThread('parseJson', {
    data: JSON.stringify({events}),
  });
  
  // Send to analytics service
  await sendToAnalytics(result);
}
```

### 4. Image Processing

First, register the task natively:

**Android (Kotlin):**

```kotlin
TaskRegistry.getInstance().registerTask("processImage") { payload ->
    val imageData = payload.optJSONArray("pixels")
    val filter = payload.optString("filter", "none")
    
    // Your image processing logic
    val processed = ImageProcessor.applyFilter(imageData, filter)
    
    mapOf("pixels" to processed)
}
```

**JavaScript:**

```typescript
async function applyImageFilter(imageData: number[], filter: string) {
  return await runInThread('processImage', {
    pixels: imageData,
    filter: filter,
  });
}
```

## 🔍 Debugging

### Enable Detailed Logging

**Android:**

```bash
adb logcat | grep MTBridge
```

**iOS:**

In Xcode, filter console for "MTBridge"

### Common Issues

#### Issue: "Native module not found"

**Solution:** Make sure you've run pod install (iOS) and rebuilt the app.

```bash
# iOS
cd ios && pod install && cd ..
npx react-native run-ios

# Android
npx react-native run-android
```

#### Issue: "Task not registered"

**Solution:** Register the task on the native side before calling from JS.

#### Issue: Task times out

**Solution:** Increase the timeout or optimize the task:

```typescript
await runInThread('myTask', data, {timeout: 10000}); // 10 seconds
```

## 📊 Performance Tips

1. **Batch Operations:** Process multiple items in one task instead of many small tasks
2. **Appropriate Timeouts:** Set realistic timeouts based on expected execution time
3. **Parallel Execution:** Use `Promise.all()` for independent tasks
4. **Avoid Over-Threading:** Don't spawn more tasks than available CPU cores

```typescript
// ❌ Bad - Too many small tasks
for (const item of items) {
  await runInThread('process', item);
}

// ✅ Good - Batch processing
await runInThread('processBatch', {items});

// ✅ Good - Parallel execution
await Promise.all(
  batches.map(batch => runInThread('process', batch))
);
```

## 🧪 Testing

### Unit Testing

```typescript
import {runInThread} from 'react-native-mt-bridge';

describe('Data Processing', () => {
  it('should process data on background thread', async () => {
    const result = await runInThread('processString', {
      input: 'test',
      operation: 'uppercase',
    });
    expect(result).toEqual({value: 'TEST'});
  });
});
```

### Integration Testing

Test on actual devices:
- Android TV device or emulator
- Apple TV device or simulator

## 📚 Next Steps

- Read the [API Reference](README.md#-api-reference)
- Check out [Example Usage](example-usage.ts)
- Explore [Contributing Guide](CONTRIBUTING.md)

## 💬 Support

If you encounter issues:
1. Check this guide
2. Search [existing issues](https://github.com/yourusername/react-native-mt-bridge/issues)
3. Create a new issue with details

Happy coding! 🚀

