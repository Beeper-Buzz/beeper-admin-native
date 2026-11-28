import type { DistributionConfig, FontAssets } from '../types';
import config from './distribution.json';

export const distribution: DistributionConfig = config;
export { theme } from './theme';

// Single weights by file; see FontAssets in ../types.ts. Loaded at runtime, so font changes ship
// as updates without changing the build's fingerprint.
export const fontAssets: FontAssets = {
  Michroma_400Regular: require('@expo-google-fonts/michroma/400Regular/Michroma_400Regular.ttf'),
  PressStart2P_400Regular: require('@expo-google-fonts/press-start-2p/400Regular/PressStart2P_400Regular.ttf'),
  IBMPlexMono_400Regular: require('@expo-google-fonts/ibm-plex-mono/400Regular/IBMPlexMono_400Regular.ttf'),
};
