#import <React/RCTBridgeModule.h>

/**
 * MTBridge Objective-C bridge
 * This file exposes the Swift module to React Native
 */
@interface RCT_EXTERN_MODULE(MTBridge, NSObject)

/**
 * Execute a task on a background thread
 */
RCT_EXTERN_METHOD(executeTask:(NSString *)taskName
                  payload:(NSString *)payload
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)

/**
 * Check if TurboModule is enabled
 */
RCT_EXTERN__BLOCKING_SYNCHRONOUS_METHOD(isTurboModuleEnabled)

/**
 * Get the thread pool size
 */
RCT_EXTERN_METHOD(getThreadPoolSize:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)

+ (BOOL)requiresMainQueueSetup
{
    return NO;
}

@end

