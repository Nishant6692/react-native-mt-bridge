/**
 * Example usage of react-native-mt-bridge
 * 
 * This file demonstrates how to use the package in your React Native app
 */

import {
  runInThread,
  isTurboModuleEnabled,
  getThreadPoolSize,
  MTBridgeInfo,
  type MTBridgeError,
  type MTBridgeTimeoutError,
} from 'react-native-mt-bridge';

// ============================================
// EXAMPLE 1: Simple JSON Parsing
// ============================================
async function example1_ParseJSON() {
  try {
    const largeJSON = JSON.stringify({
      users: Array.from({length: 10000}, (_, i) => ({
        id: i,
        name: `User ${i}`,
        email: `user${i}@example.com`,
      })),
    });

    console.log('Parsing large JSON on background thread...');
    const result = await runInThread('parseJson', {data: largeJSON});
    console.log('Parsed successfully:', result);
  } catch (error) {
    console.error('Failed to parse JSON:', error);
  }
}

// ============================================
// EXAMPLE 2: Heavy Computation
// ============================================
async function example2_HeavyComputation() {
  try {
    console.log('Running heavy computation...');
    const result = await runInThread('heavyComputation', {
      iterations: 10_000_000,
    });
    console.log('Computation result:', result);
  } catch (error) {
    console.error('Computation failed:', error);
  }
}

// ============================================
// EXAMPLE 3: String Processing
// ============================================
async function example3_StringProcessing() {
  try {
    const operations = ['uppercase', 'lowercase', 'reverse', 'length'];
    const input = 'Hello React Native Multithreading!';

    for (const operation of operations) {
      const result = await runInThread('processString', {
        input,
        operation,
      });
      console.log(`${operation}:`, result);
    }
  } catch (error) {
    console.error('String processing failed:', error);
  }
}

// ============================================
// EXAMPLE 4: Array Processing
// ============================================
async function example4_ArrayProcessing() {
  try {
    const data = Array.from({length: 1000}, () => Math.random() * 100);

    const sum = await runInThread('processArray', {
      data,
      operation: 'sum',
    });
    const average = await runInThread('processArray', {
      data,
      operation: 'average',
    });
    const max = await runInThread('processArray', {
      data,
      operation: 'max',
    });
    const min = await runInThread('processArray', {
      data,
      operation: 'min',
    });

    console.log('Array statistics:', {sum, average, max, min});
  } catch (error) {
    console.error('Array processing failed:', error);
  }
}

// ============================================
// EXAMPLE 5: With Timeout
// ============================================
async function example5_WithTimeout() {
  try {
    console.log('Running task with 5 second timeout...');
    const result = await runInThread(
      'heavyComputation',
      {iterations: 1_000_000},
      {timeout: 5000}
    );
    console.log('Completed within timeout:', result);
  } catch (error) {
    if (error.name === 'MTBridgeTimeoutError') {
      console.error('Task timed out!');
    } else {
      console.error('Task failed:', error);
    }
  }
}

// ============================================
// EXAMPLE 6: Typed Results
// ============================================
interface ComputationResult {
  result: number;
  iterations: number;
}

async function example6_TypedResults() {
  try {
    const result = await runInThread<ComputationResult>('heavyComputation', {
      iterations: 5_000_000,
    });

    // TypeScript knows the shape of result
    console.log(`Computed ${result.result} in ${result.iterations} iterations`);
  } catch (error) {
    console.error('Failed:', error);
  }
}

// ============================================
// EXAMPLE 7: Parallel Execution
// ============================================
async function example7_ParallelExecution() {
  try {
    console.log('Running multiple tasks in parallel...');

    const results = await Promise.all([
      runInThread('heavyComputation', {iterations: 1_000_000}),
      runInThread('processString', {input: 'parallel', operation: 'uppercase'}),
      runInThread('processArray', {data: [1, 2, 3, 4, 5], operation: 'sum'}),
    ]);

    console.log('All tasks completed:', results);
  } catch (error) {
    console.error('Parallel execution failed:', error);
  }
}

// ============================================
// EXAMPLE 8: Error Handling
// ============================================
async function example8_ErrorHandling() {
  try {
    // This will fail because the task doesn't exist
    await runInThread('nonExistentTask', {});
  } catch (error) {
    if (error.name === 'MTBridgeTaskNotFoundError') {
      console.error('Task not registered:', error.message);
    } else if (error.name === 'MTBridgeTimeoutError') {
      console.error('Task timed out:', error.message);
    } else if (error.name === 'MTBridgeError') {
      console.error('Task failed:', error.message);
      console.error('Original error:', error.originalError);
    }
  }
}

// ============================================
// EXAMPLE 9: Get Bridge Information
// ============================================
async function example9_BridgeInfo() {
  console.log('Platform:', MTBridgeInfo.platform);
  console.log('Is TV:', MTBridgeInfo.isTV);
  console.log('TurboModule enabled:', MTBridgeInfo.isTurboModule);

  const poolSize = await getThreadPoolSize();
  console.log('Thread pool size:', poolSize);
}

// ============================================
// EXAMPLE 10: TV App - Video Processing
// ============================================
async function example10_TVApp_VideoProcessing() {
  try {
    // Simulate video frame processing
    const frameData = new Array(1920 * 1080).fill(0).map(() => Math.random());

    console.log('Processing video frame on background thread...');
    const processedFrame = await runInThread(
      'processArray',
      {
        data: frameData,
        operation: 'average',
      },
      {timeout: 1000}
    );

    console.log('Frame processed, average value:', processedFrame);
  } catch (error) {
    console.error('Video processing failed:', error);
  }
}

// ============================================
// EXAMPLE 11: TV App - Analytics Batching
// ============================================
async function example11_TVApp_AnalyticsBatching() {
  try {
    const events = Array.from({length: 100}, (_, i) => ({
      event: 'video_play',
      timestamp: Date.now() + i,
      duration: Math.random() * 1000,
    }));

    console.log('Processing analytics batch...');
    const result = await runInThread('parseJson', {
      data: JSON.stringify({events}),
    });

    console.log('Analytics batch processed:', result);
  } catch (error) {
    console.error('Analytics processing failed:', error);
  }
}

// ============================================
// Main Demo Function
// ============================================
export async function runAllExamples() {
  console.log('='.repeat(50));
  console.log('React Native MT Bridge Examples');
  console.log('='.repeat(50));

  await example9_BridgeInfo();
  console.log('\n');

  await example1_ParseJSON();
  console.log('\n');

  await example2_HeavyComputation();
  console.log('\n');

  await example3_StringProcessing();
  console.log('\n');

  await example4_ArrayProcessing();
  console.log('\n');

  await example5_WithTimeout();
  console.log('\n');

  await example6_TypedResults();
  console.log('\n');

  await example7_ParallelExecution();
  console.log('\n');

  await example8_ErrorHandling();
  console.log('\n');

  if (MTBridgeInfo.isTV) {
    await example10_TVApp_VideoProcessing();
    console.log('\n');

    await example11_TVApp_AnalyticsBatching();
    console.log('\n');
  }

  console.log('='.repeat(50));
  console.log('All examples completed!');
  console.log('='.repeat(50));
}

