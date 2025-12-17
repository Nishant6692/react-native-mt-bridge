/**
 * Task handler function type
 * @param payload - The input data for the task
 * @returns The result of the task execution
 */
export type TaskHandler<TInput = any, TOutput = any> = (
  payload: TInput
) => TOutput | Promise<TOutput>;

/**
 * Task registry type
 */
export type TaskRegistry = {
  [taskName: string]: TaskHandler;
};

/**
 * MTBridge native module interface
 */
export interface MTBridgeModule {
  /**
   * Execute a task on a background thread
   * @param taskName - The name of the registered task
   * @param payload - The input data (must be JSON serializable)
   * @returns Promise that resolves with the task result
   */
  executeTask(taskName: string, payload: any): Promise<any>;

  /**
   * Check if running with TurboModule support
   * @returns true if TurboModule is enabled, false for classic bridge
   */
  isTurboModuleEnabled(): boolean;

  /**
   * Get the number of available threads in the pool
   * @returns Number of threads
   */
  getThreadPoolSize(): Promise<number>;
}

/**
 * Thread execution options
 */
export interface ThreadOptions {
  /**
   * Timeout in milliseconds (default: no timeout)
   */
  timeout?: number;

  /**
   * Priority level (not implemented yet, reserved for future use)
   */
  priority?: 'low' | 'normal' | 'high';
}

/**
 * Error thrown when a task execution fails
 */
export class MTBridgeError extends Error {
  constructor(
    message: string,
    public readonly taskName: string,
    public readonly originalError?: any
  ) {
    super(message);
    this.name = 'MTBridgeError';
  }
}

/**
 * Error thrown when a task times out
 */
export class MTBridgeTimeoutError extends MTBridgeError {
  constructor(taskName: string, timeout: number) {
    super(
      `Task '${taskName}' timed out after ${timeout}ms`,
      taskName
    );
    this.name = 'MTBridgeTimeoutError';
  }
}

/**
 * Error thrown when a task is not registered
 */
export class MTBridgeTaskNotFoundError extends MTBridgeError {
  constructor(taskName: string) {
    super(
      `Task '${taskName}' is not registered. Make sure to register it on the native side.`,
      taskName
    );
    this.name = 'MTBridgeTaskNotFoundError';
  }
}

