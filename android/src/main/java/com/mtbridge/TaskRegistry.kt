package com.mtbridge

import android.util.Log
import com.facebook.react.bridge.ReadableMap
import com.facebook.react.bridge.WritableNativeMap
import org.json.JSONObject

/**
 * Task handler interface
 */
typealias TaskHandler = (JSONObject) -> Any

/**
 * Registry for managing background tasks
 * 
 * Features:
 * - Type-safe task registration
 * - Automatic JSON serialization/deserialization
 * - Thread-safe operations
 */
class TaskRegistry private constructor() {
    companion object {
        private const val TAG = "MTBridge.TaskRegistry"
        
        @Volatile
        private var instance: TaskRegistry? = null
        
        fun getInstance(): TaskRegistry {
            return instance ?: synchronized(this) {
                instance ?: TaskRegistry().also { instance = it }
            }
        }
    }
    
    private val tasks: MutableMap<String, TaskHandler> = ConcurrentHashMap()
    
    /**
     * Register a task handler
     * 
     * @param name Task name (unique identifier)
     * @param handler Function that processes the task
     */
    fun registerTask(name: String, handler: TaskHandler) {
        synchronized(tasks) {
            tasks[name] = handler
            Log.d(TAG, "Registered task: $name")
        }
    }
    
    /**
     * Unregister a task handler
     * 
     * @param name Task name to remove
     */
    fun unregisterTask(name: String) {
        synchronized(tasks) {
            tasks.remove(name)
            Log.d(TAG, "Unregistered task: $name")
        }
    }
    
    /**
     * Check if a task is registered
     * 
     * @param name Task name
     * @return true if task exists
     */
    fun hasTask(name: String): Boolean {
        return tasks.containsKey(name)
    }
    
    /**
     * Execute a registered task
     * 
     * @param name Task name
     * @param payload Input data as JSONObject
     * @return Task result
     * @throws IllegalArgumentException if task is not registered
     */
    fun executeTask(name: String, payload: JSONObject): Any {
        val handler = tasks[name]
            ?: throw IllegalArgumentException("Task '$name' is not registered")
        
        return try {
            Log.d(TAG, "Executing task: $name")
            handler(payload)
        } catch (e: Exception) {
            Log.e(TAG, "Task execution failed: $name", e)
            throw e
        }
    }
    
    /**
     * Get all registered task names
     */
    fun getRegisteredTasks(): List<String> {
        return tasks.keys.toList()
    }
    
    /**
     * Clear all registered tasks
     */
    fun clear() {
        synchronized(tasks) {
            tasks.clear()
            Log.d(TAG, "Cleared all registered tasks")
        }
    }
}

