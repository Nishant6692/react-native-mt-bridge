package com.mtbridge

import android.util.Log
import com.facebook.react.bridge.*
import com.facebook.react.module.annotations.ReactModule
import org.json.JSONObject
import java.util.concurrent.Callable

/**
 * MTBridge Native Module for Android
 * 
 * Provides multithreading capabilities with:
 * - TurboModule support with classic fallback
 * - Thread pool based on CPU cores
 * - Task registry pattern
 * - TV-safe implementation (no UI thread blocking)
 * - Promise-based async results
 */
@ReactModule(name = MTBridgeModule.NAME)
class MTBridgeModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {
    
    companion object {
        const val NAME = "MTBridge"
        private const val TAG = "MTBridge"
    }
    
    private val threadPool: ThreadPool = ThreadPool.getInstance()
    private val taskRegistry: TaskRegistry = TaskRegistry.getInstance()
    
    override fun getName(): String = NAME
    
    init {
        Log.d(TAG, "MTBridge module initialized")
        registerBuiltInTasks()
    }
    
    /**
     * Register built-in example tasks
     * These demonstrate the pattern for custom tasks
     */
    private fun registerBuiltInTasks() {
        // Example: JSON parsing task
        taskRegistry.registerTask("parseJson") { payload ->
            val jsonString = payload.optString("data", "{}")
            JSONObject(jsonString)
        }
        
        // Example: Heavy computation task
        taskRegistry.registerTask("heavyComputation") { payload ->
            val iterations = payload.optInt("iterations", 1000000)
            var result = 0L
            for (i in 0 until iterations) {
                result += i
            }
            mapOf("result" to result, "iterations" to iterations)
        }
        
        // Example: String processing
        taskRegistry.registerTask("processString") { payload ->
            val input = payload.optString("input", "")
            val operation = payload.optString("operation", "uppercase")
            
            when (operation) {
                "uppercase" -> input.uppercase()
                "lowercase" -> input.lowercase()
                "reverse" -> input.reversed()
                "length" -> input.length
                else -> input
            }
        }
        
        // Example: Array processing
        taskRegistry.registerTask("processArray") { payload ->
            val array = payload.optJSONArray("data")
            val operation = payload.optString("operation", "sum")
            
            if (array != null) {
                val numbers = mutableListOf<Double>()
                for (i in 0 until array.length()) {
                    numbers.add(array.optDouble(i, 0.0))
                }
                
                when (operation) {
                    "sum" -> numbers.sum()
                    "average" -> if (numbers.isNotEmpty()) numbers.average() else 0.0
                    "max" -> numbers.maxOrNull() ?: 0.0
                    "min" -> numbers.minOrNull() ?: 0.0
                    else -> numbers
                }
            } else {
                emptyList<Double>()
            }
        }
    }
    
    /**
     * Execute a task on a background thread
     * 
     * @param taskName Name of the registered task
     * @param payload JSON string containing task input
     * @param promise Promise to resolve with the result
     */
    @ReactMethod
    fun executeTask(taskName: String, payload: String, promise: Promise) {
        // Validate task exists
        if (!taskRegistry.hasTask(taskName)) {
            promise.reject(
                "TASK_NOT_FOUND",
                "Task '$taskName' is not registered"
            )
            return
        }
        
        // Execute on background thread
        threadPool.execute(
            task = Callable {
                try {
                    // Parse input JSON
                    val payloadJson = JSONObject(payload)
                    
                    // Execute task
                    val result = taskRegistry.executeTask(taskName, payloadJson)
                    
                    // Serialize result to JSON
                    serializeResult(result)
                } catch (e: Exception) {
                    Log.e(TAG, "Task execution error: $taskName", e)
                    throw e
                }
            },
            onSuccess = { result ->
                promise.resolve(result)
            },
            onError = { error ->
                promise.reject("TASK_EXECUTION_FAILED", error.message, error)
            }
        )
    }
    
    /**
     * Check if TurboModule is enabled
     * 
     * @return true for TurboModule, false for classic bridge
     */
    @ReactMethod(isBlockingSynchronousMethod = true)
    fun isTurboModuleEnabled(): Boolean {
        // This can be enhanced to detect actual TurboModule usage
        // For now, return false as we're using classic bridge
        return false
    }
    
    /**
     * Get the thread pool size
     * 
     * @param promise Promise to resolve with thread count
     */
    @ReactMethod
    fun getThreadPoolSize(promise: Promise) {
        try {
            val size = threadPool.getPoolSize()
            promise.resolve(size)
        } catch (e: Exception) {
            promise.reject("ERROR", e.message, e)
        }
    }
    
    /**
     * Helper method to register a custom task from JS
     * Note: This is a placeholder - actual task logic must be in native code
     */
    @ReactMethod
    fun registerTask(taskName: String, promise: Promise) {
        promise.reject(
            "NOT_SUPPORTED",
            "Task registration must be done in native code. " +
            "Create a custom native module to register tasks."
        )
    }
    
    /**
     * Serialize result to JSON string
     */
    private fun serializeResult(result: Any): String {
        return when (result) {
            is String -> JSONObject(mapOf("value" to result)).toString()
            is Number -> JSONObject(mapOf("value" to result)).toString()
            is Boolean -> JSONObject(mapOf("value" to result)).toString()
            is JSONObject -> result.toString()
            is Map<*, *> -> JSONObject(result as Map<String, Any>).toString()
            is List<*> -> JSONObject(mapOf("value" to result)).toString()
            else -> JSONObject(mapOf("value" to result.toString())).toString()
        }
    }
    
    /**
     * Cleanup on module destroy
     */
    override fun invalidate() {
        super.invalidate()
        Log.d(TAG, "MTBridge module invalidated")
    }
    
    /**
     * Get constants to export to JS
     */
    override fun getConstants(): MutableMap<String, Any> {
        return hashMapOf(
            "THREAD_POOL_SIZE" to threadPool.getPoolSize(),
            "IS_TV" to reactApplicationContext.packageManager
                .hasSystemFeature("android.software.leanback")
        )
    }
}

