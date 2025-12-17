import Foundation

/**
 * Task handler type alias
 */
typealias TaskHandler = ([String: Any]) -> Any

/**
 * Thread pool manager using GCD (Grand Central Dispatch)
 *
 * Features:
 * - Quality of Service based dispatching
 * - Concurrent execution
 * - Thread-safe operations
 * - Apple TV compatible
 */
@objc(ThreadPool)
class ThreadPool: NSObject {
    static let shared = ThreadPool()
    
    // Use global concurrent queue with user-initiated QoS
    private let queue = DispatchQueue.global(qos: .userInitiated)
    
    // Concurrent queue for task management
    private let taskQueue = DispatchQueue(
        label: "com.mtbridge.taskqueue",
        attributes: .concurrent
    )
    
    // Get optimal thread count based on active processors
    @objc var threadPoolSize: Int {
        return ProcessInfo.processInfo.activeProcessorCount
    }
    
    private override init() {
        super.init()
        NSLog("[MTBridge.ThreadPool] Initialized with \(threadPoolSize) processors")
    }
    
    /**
     * Execute a task on a background thread
     *
     * @param task The closure to execute
     * @param completion Callback with result or error
     */
    func execute<T>(
        task: @escaping () throws -> T,
        completion: @escaping (Result<T, Error>) -> Void
    ) {
        queue.async {
            do {
                let result = try task()
                completion(.success(result))
            } catch {
                NSLog("[MTBridge.ThreadPool] Task execution failed: \(error)")
                completion(.failure(error))
            }
        }
    }
}

/**
 * Task registry for managing background tasks
 *
 * Features:
 * - Thread-safe task registration
 * - Type-safe handlers
 * - Automatic JSON serialization
 */
@objc(TaskRegistry)
class TaskRegistry: NSObject {
    static let shared = TaskRegistry()
    
    private var tasks: [String: TaskHandler] = [:]
    private let lock = NSLock()
    
    private override init() {
        super.init()
        NSLog("[MTBridge.TaskRegistry] Initialized")
        registerBuiltInTasks()
    }
    
    /**
     * Register built-in example tasks
     */
    private func registerBuiltInTasks() {
        // Example: JSON parsing
        registerTask(name: "parseJson") { payload in
            guard let jsonString = payload["data"] as? String,
                  let data = jsonString.data(using: .utf8),
                  let json = try? JSONSerialization.jsonObject(with: data) else {
                return [:]
            }
            return json
        }
        
        // Example: Heavy computation
        registerTask(name: "heavyComputation") { payload in
            let iterations = payload["iterations"] as? Int ?? 1_000_000
            var result: Int64 = 0
            for i in 0..<iterations {
                result += Int64(i)
            }
            return ["result": result, "iterations": iterations]
        }
        
        // Example: String processing
        registerTask(name: "processString") { payload in
            guard let input = payload["input"] as? String else {
                return ""
            }
            let operation = payload["operation"] as? String ?? "uppercase"
            
            switch operation {
            case "uppercase":
                return input.uppercased()
            case "lowercase":
                return input.lowercased()
            case "reverse":
                return String(input.reversed())
            case "length":
                return input.count
            default:
                return input
            }
        }
        
        // Example: Array processing
        registerTask(name: "processArray") { payload in
            guard let data = payload["data"] as? [Double] else {
                return []
            }
            let operation = payload["operation"] as? String ?? "sum"
            
            switch operation {
            case "sum":
                return data.reduce(0, +)
            case "average":
                return data.isEmpty ? 0.0 : data.reduce(0, +) / Double(data.count)
            case "max":
                return data.max() ?? 0.0
            case "min":
                return data.min() ?? 0.0
            default:
                return data
            }
        }
    }
    
    /**
     * Register a task handler
     *
     * @param name Unique task identifier
     * @param handler Function to process the task
     */
    @objc func registerTask(name: String, handler: @escaping TaskHandler) {
        lock.lock()
        defer { lock.unlock() }
        
        tasks[name] = handler
        NSLog("[MTBridge.TaskRegistry] Registered task: \(name)")
    }
    
    /**
     * Unregister a task handler
     *
     * @param name Task identifier to remove
     */
    @objc func unregisterTask(name: String) {
        lock.lock()
        defer { lock.unlock() }
        
        tasks.removeValue(forKey: name)
        NSLog("[MTBridge.TaskRegistry] Unregistered task: \(name)")
    }
    
    /**
     * Check if a task is registered
     *
     * @param name Task identifier
     * @return true if task exists
     */
    @objc func hasTask(name: String) -> Bool {
        lock.lock()
        defer { lock.unlock() }
        
        return tasks[name] != nil
    }
    
    /**
     * Execute a registered task
     *
     * @param name Task identifier
     * @param payload Input dictionary
     * @return Task result
     * @throws Error if task not found or execution fails
     */
    func executeTask(name: String, payload: [String: Any]) throws -> Any {
        lock.lock()
        guard let handler = tasks[name] else {
            lock.unlock()
            throw NSError(
                domain: "com.mtbridge",
                code: 404,
                userInfo: [NSLocalizedDescriptionKey: "Task '\(name)' is not registered"]
            )
        }
        lock.unlock()
        
        NSLog("[MTBridge.TaskRegistry] Executing task: \(name)")
        return handler(payload)
    }
    
    /**
     * Get all registered task names
     */
    @objc func getRegisteredTasks() -> [String] {
        lock.lock()
        defer { lock.unlock() }
        
        return Array(tasks.keys)
    }
    
    /**
     * Clear all registered tasks
     */
    @objc func clear() {
        lock.lock()
        defer { lock.unlock() }
        
        tasks.removeAll()
        NSLog("[MTBridge.TaskRegistry] Cleared all tasks")
    }
}

/**
 * MTBridge Native Module for iOS/tvOS
 *
 * Provides multithreading capabilities with:
 * - TurboModule compatible structure
 * - DispatchQueue based threading
 * - Task registry pattern
 * - Apple TV compatible
 * - Promise-based async results
 */
@objc(MTBridge)
class MTBridge: NSObject {
    
    private let threadPool = ThreadPool.shared
    private let taskRegistry = TaskRegistry.shared
    
    @objc static func requiresMainQueueSetup() -> Bool {
        return false
    }
    
    /**
     * Execute a task on a background thread
     *
     * @param taskName Name of the registered task
     * @param payload JSON string containing task input
     * @param resolve Promise resolver
     * @param reject Promise rejecter
     */
    @objc func executeTask(
        _ taskName: String,
        payload: String,
        resolve: @escaping RCTPromiseResolveBlock,
        reject: @escaping RCTPromiseRejectBlock
    ) {
        // Validate task exists
        guard taskRegistry.hasTask(name: taskName) else {
            reject(
                "TASK_NOT_FOUND",
                "Task '\(taskName)' is not registered",
                nil
            )
            return
        }
        
        // Execute on background thread
        threadPool.execute(
            task: {
                // Parse input JSON
                guard let data = payload.data(using: .utf8),
                      let json = try JSONSerialization.jsonObject(with: data) as? [String: Any] else {
                    throw NSError(
                        domain: "com.mtbridge",
                        code: 400,
                        userInfo: [NSLocalizedDescriptionKey: "Invalid JSON payload"]
                    )
                }
                
                // Execute task
                let result = try self.taskRegistry.executeTask(name: taskName, payload: json)
                
                // Serialize result
                return try self.serializeResult(result)
            },
            completion: { result in
                switch result {
                case .success(let data):
                    resolve(data)
                case .failure(let error):
                    reject(
                        "TASK_EXECUTION_FAILED",
                        error.localizedDescription,
                        error
                    )
                }
            }
        )
    }
    
    /**
     * Check if TurboModule is enabled
     *
     * @return false (classic bridge mode)
     */
    @objc func isTurboModuleEnabled() -> Bool {
        return false
    }
    
    /**
     * Get the thread pool size
     *
     * @param resolve Promise resolver
     * @param reject Promise rejecter
     */
    @objc func getThreadPoolSize(
        _ resolve: @escaping RCTPromiseResolveBlock,
        reject: @escaping RCTPromiseRejectBlock
    ) {
        resolve(threadPool.threadPoolSize)
    }
    
    /**
     * Serialize result to JSON string
     *
     * @param result The result to serialize
     * @return JSON string
     */
    private func serializeResult(_ result: Any) throws -> String {
        let jsonObject: Any
        
        // Wrap primitives in a dictionary
        if result is String || result is NSNumber || result is Bool {
            jsonObject = ["value": result]
        } else if JSONSerialization.isValidJSONObject(result) {
            jsonObject = result
        } else {
            jsonObject = ["value": String(describing: result)]
        }
        
        let data = try JSONSerialization.data(withJSONObject: jsonObject)
        guard let jsonString = String(data: data, encoding: .utf8) else {
            throw NSError(
                domain: "com.mtbridge",
                code: 500,
                userInfo: [NSLocalizedDescriptionKey: "Failed to serialize result"]
            )
        }
        
        return jsonString
    }
    
    /**
     * Get constants to export to JS
     */
    @objc func constantsToExport() -> [String: Any] {
        return [
            "THREAD_POOL_SIZE": threadPool.threadPoolSize,
            "IS_TV": isAppleTV()
        ]
    }
    
    /**
     * Check if running on Apple TV
     */
    private func isAppleTV() -> Bool {
        #if os(tvOS)
        return true
        #else
        return false
        #endif
    }
}

