package com.mtbridge

import android.util.Log
import java.util.concurrent.*
import kotlin.math.max

/**
 * Thread pool manager for executing tasks on background threads
 * 
 * Features:
 * - Thread pool size based on CPU cores
 * - TV-safe (no UI thread access)
 * - Proper error handling
 * - Thread naming for debugging
 */
class ThreadPool private constructor() {
    companion object {
        private const val TAG = "MTBridge.ThreadPool"
        
        @Volatile
        private var instance: ThreadPool? = null
        
        fun getInstance(): ThreadPool {
            return instance ?: synchronized(this) {
                instance ?: ThreadPool().also { instance = it }
            }
        }
    }
    
    // Calculate optimal thread count based on CPU cores
    private val threadCount: Int = max(2, Runtime.getRuntime().availableProcessors())
    
    // Thread factory for custom thread naming
    private val threadFactory = ThreadFactory { runnable ->
        Thread(runnable, "MTBridge-Worker-${System.currentTimeMillis()}").apply {
            isDaemon = false
            priority = Thread.NORM_PRIORITY
        }
    }
    
    // Fixed thread pool executor
    private val executor: ExecutorService = Executors.newFixedThreadPool(
        threadCount,
        threadFactory
    )
    
    init {
        Log.d(TAG, "Initialized thread pool with $threadCount threads")
    }
    
    /**
     * Execute a task on a background thread
     * 
     * @param task The task to execute
     * @return Future that can be used to retrieve the result
     */
    fun <T> execute(task: Callable<T>): Future<T> {
        return executor.submit(task)
    }
    
    /**
     * Execute a task with a custom executor callback
     * 
     * @param task The task to execute
     * @param onSuccess Callback for successful execution
     * @param onError Callback for errors
     */
    fun <T> execute(
        task: Callable<T>,
        onSuccess: (T) -> Unit,
        onError: (Throwable) -> Unit
    ) {
        executor.submit {
            try {
                val result = task.call()
                onSuccess(result)
            } catch (e: Throwable) {
                Log.e(TAG, "Task execution failed", e)
                onError(e)
            }
        }
    }
    
    /**
     * Get the thread pool size
     */
    fun getPoolSize(): Int = threadCount
    
    /**
     * Get the number of active threads
     */
    fun getActiveCount(): Int {
        return if (executor is ThreadPoolExecutor) {
            executor.activeCount
        } else {
            0
        }
    }
    
    /**
     * Shutdown the thread pool (for cleanup)
     */
    fun shutdown() {
        Log.d(TAG, "Shutting down thread pool")
        executor.shutdown()
        try {
            if (!executor.awaitTermination(5, TimeUnit.SECONDS)) {
                executor.shutdownNow()
            }
        } catch (e: InterruptedException) {
            executor.shutdownNow()
            Thread.currentThread().interrupt()
        }
    }
}

