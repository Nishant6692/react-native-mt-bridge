# Quick Start Guide

Get up and running with `react-native-mt-bridge` in 5 minutes!

## ⚡️ Installation

```bash
npm install react-native-mt-bridge
cd ios && pod install && cd ..
```

## 🎯 Basic Usage

```typescript
import {runInThread} from 'react-native-mt-bridge';

// Execute a task on background thread
const result = await runInThread('parseJson', {
  data: '{"hello": "world"}',
});

console.log(result); // Parsed JSON object
```

## 📋 Built-in Tasks

### Parse JSON

```typescript
const data = await runInThread('parseJson', {
  data: '{"large": "json"}',
});
```

### Heavy Computation

```typescript
const result = await runInThread('heavyComputation', {
  iterations: 1_000_000,
});
// Returns: { result: number, iterations: number }
```

### Process String

```typescript
const upper = await runInThread('processString', {
  input: 'hello',
  operation: 'uppercase', // 'lowercase' | 'reverse' | 'length'
});
```

### Process Array

```typescript
const sum = await runInThread('processArray', {
  data: [1, 2, 3, 4, 5],
  operation: 'sum', // 'average' | 'max' | 'min'
});
```

## ⏱ With Timeout

```typescript
try {
  const result = await runInThread(
    'heavyComputation',
    {iterations: 10_000_000},
    {timeout: 5000} // 5 second timeout
  );
} catch (error) {
  if (error.name === 'MTBridgeTimeoutError') {
    console.log('Task timed out!');
  }
}
```

## 🎮 TV App Example

```typescript
import {runInThread, MTBridgeInfo} from 'react-native-mt-bridge';

async function processVideoFrame(frameData: number[]) {
  if (MTBridgeInfo.isTV) {
    // Process on background thread - keeps remote responsive
    const result = await runInThread('processArray', {
      data: frameData,
      operation: 'average',
    });
    return result;
  }
}
```

## 🔧 Custom Tasks (Native)

### Android (Kotlin)

In your `MainApplication.kt`:

```kotlin
import com.mtbridge.TaskRegistry

TaskRegistry.getInstance().registerTask("myTask") { payload ->
    val input = payload.optString("input", "")
    mapOf("output" to input.uppercase())
}
```

### iOS (Swift)

In your `AppDelegate.swift`:

```swift
import MTBridge

TaskRegistry.shared.registerTask(name: "myTask") { payload in
    let input = payload["input"] as? String ?? ""
    return ["output": input.uppercased()]
}
```

### Use in JavaScript

```typescript
const result = await runInThread('myTask', {input: 'hello'});
console.log(result); // { output: "HELLO" }
```

## 📊 Check Thread Pool

```typescript
import {getThreadPoolSize} from 'react-native-mt-bridge';

const size = await getThreadPoolSize();
console.log(`Thread pool has ${size} threads`);
```

## 🚀 Parallel Execution

```typescript
// Run multiple tasks simultaneously
const results = await Promise.all([
  runInThread('task1', data1),
  runInThread('task2', data2),
  runInThread('task3', data3),
]);
```

## 🎯 TypeScript Support

```typescript
interface MyResult {
  value: number;
  status: string;
}

const result = await runInThread<MyResult>('myTask', {input: 123});
// TypeScript knows result has .value and .status properties
```

## 🐛 Error Handling

```typescript
try {
  const result = await runInThread('myTask', data);
} catch (error) {
  if (error.name === 'MTBridgeTaskNotFoundError') {
    console.error('Task not registered');
  } else if (error.name === 'MTBridgeTimeoutError') {
    console.error('Task timed out');
  } else {
    console.error('Task failed:', error.message);
  }
}
```

## 📚 Next Steps

- Read the [Full Documentation](README.md)
- Check [Integration Guide](INTEGRATION_GUIDE.md)
- See [Example Usage](example-usage.ts)
- Read [API Reference](README.md#-api-reference)

## 💡 Tips

1. **Always use try-catch** - Handle errors gracefully
2. **Set timeouts** - Prevent long-running tasks from hanging
3. **Batch operations** - Process multiple items in one task
4. **Use TypeScript** - Get full type safety
5. **Test on real devices** - Especially for TV apps

---

**Ready to build? Start coding!** 🚀

