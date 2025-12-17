/**
 * React Native MT Bridge
 * 
 * Production-ready multithreading bridge for React Native
 * Supports Android TV and iOS/Apple TV with TurboModule
 * 
 * @packageDocumentation
 */

import {NativeModules, Platform} from 'react-native';
import type {MTBridgeModule, ThreadOptions} from './types';
import {
  MTBridgeError,
  MTBridgeTimeoutError,
  MTBridgeTaskNotFoundError,
} from './types';

// Export types
export * from './types';

// Try to import TurboModule first, fallback to classic NativeModule
let MTBridgeNative: MTBridgeModule | null = null;

try {
  // Try TurboModule
  const TurboModule = require('./NativeMTBridge').default;
  if (TurboModule) {
    MTBridgeNative = TurboModule;
    console.log('[MTBridge] Running with TurboModule');
  }
} catch (e) {
  // Fallback to classic NativeModule
  if (NativeModules.MTBridge) {
    MTBridgeNative = NativeModules.MTBridge;
    console.log('[MTBridge] Running with Classic NativeModule');
  }
}

if (!MTBridgeNative) {
  throw new Error(
    '[MTBridge] Native module not found. Make sure you have run pod install (iOS) and rebuilt the app.'
  );
}

/**
 * Internal wrapper for native module with proper serialization
 */
class MTBridgeWrapper {
  private native: MTBridgeModule;

  constructor(nativeModule: MTBridgeModule) {
    this.native = nativeModule;
  }

  /**
   * Execute a task on a background thread with timeout support
   */
  async executeTask<T = any>(
    taskName: string,
    payload: any,
    options?: ThreadOptions
  ): Promise<T> {
    try {
      // Serialize payload to JSON string
      const serializedPayload = JSON.stringify(payload);

      // Create promise for the native call
      const taskPromise = this.native.executeTask(taskName, serializedPayload);

      // Handle timeout if specified
      if (options?.timeout) {
        const timeoutPromise = new Promise<never>((_, reject) => {
          setTimeout(() => {
            reject(new MTBridgeTimeoutError(taskName, options.timeout!));
          }, options.timeout);
        });

        const result = await Promise.race([taskPromise, timeoutPromise]);
        return JSON.parse(result as string) as T;
      }

      // No timeout - just execute
      const result = await taskPromise;
      return JSON.parse(result as string) as T;
    } catch (error: any) {
      // Handle specific error types
      if (error instanceof MTBridgeTimeoutError) {
        throw error;
      }

      if (error.message?.includes('not registered')) {
        throw new MTBridgeTaskNotFoundError(taskName);
      }

      // Generic error
      throw new MTBridgeError(
        error.message || 'Task execution failed',
        taskName,
        error
      );
    }
  }

  /**
   * Check if TurboModule is enabled
   */
  isTurboModuleEnabled(): boolean {
    try {
      return this.native.isTurboModuleEnabled();
    } catch {
      return false;
    }
  }

  /**
   * Get thread pool size
   */
  async getThreadPoolSize(): Promise<number> {
    return this.native.getThreadPoolSize();
  }
}

// Create singleton instance
const bridge = new MTBridgeWrapper(MTBridgeNative);

/**
 * Execute a task on a native background thread
 * 
 * @example
 * ```typescript
 * // Simple usage
 * const result = await runInThread('parseJson', { data: largeJsonString });
 * 
 * // With timeout
 * const result = await runInThread('heavyComputation', input, { timeout: 5000 });
 * 
 * // With type safety
 * interface MyResult { value: number }
 * const result = await runInThread<MyResult>('calculate', { x: 10, y: 20 });
 * ```
 * 
 * @param taskName - Name of the registered task on the native side
 * @param payload - Input data (must be JSON serializable)
 * @param options - Optional execution options (timeout, priority)
 * @returns Promise that resolves with the task result
 * @throws {MTBridgeTaskNotFoundError} If the task is not registered
 * @throws {MTBridgeTimeoutError} If the task exceeds the timeout
 * @throws {MTBridgeError} If the task execution fails
 */
export async function runInThread<T = any>(
  taskName: string,
  payload: any,
  options?: ThreadOptions
): Promise<T> {
  return bridge.executeTask<T>(taskName, payload, options);
}

/**
 * Check if TurboModule is enabled
 * @returns true if using TurboModule, false if using classic bridge
 */
export function isTurboModuleEnabled(): boolean {
  return bridge.isTurboModuleEnabled();
}

/**
 * Get the size of the native thread pool
 * @returns Number of threads in the pool
 */
export async function getThreadPoolSize(): Promise<number> {
  return bridge.getThreadPoolSize();
}

/**
 * Get platform information
 */
export const MTBridgeInfo = {
  platform: Platform.OS,
  isTurboModule: bridge.isTurboModuleEnabled(),
  isTV: Platform.isTV,
};

// Default export
export default {
  runInThread,
  isTurboModuleEnabled,
  getThreadPoolSize,
  MTBridgeInfo,
};

