/**
 * TurboModule spec for MTBridge
 * This file defines the interface between JS and native code
 */
import type {TurboModule} from 'react-native';
import {TurboModuleRegistry} from 'react-native';

export interface Spec extends TurboModule {
  executeTask(taskName: string, payload: string): Promise<string>;
  isTurboModuleEnabled(): boolean;
  getThreadPoolSize(): Promise<number>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('MTBridge');

