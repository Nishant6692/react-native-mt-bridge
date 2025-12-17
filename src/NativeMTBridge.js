/**
 * Codegen spec for TurboModule
 * This file is used by React Native's Codegen to generate native interfaces
 */
// @flow strict

import type {TurboModule} from 'react-native/Libraries/TurboModule/RCTExport';
import {TurboModuleRegistry} from 'react-native';

export interface Spec extends TurboModule {
  +executeTask: (taskName: string, payload: string) => Promise<string>;
  +isTurboModuleEnabled: () => boolean;
  +getThreadPoolSize: () => Promise<number>;
}

export default (TurboModuleRegistry.get<Spec>('MTBridge'): ?Spec);

