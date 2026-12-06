import { USE_MOCK } from './config';
import { mockApi } from './mockApi';
import { realApi } from './realApi';

// Both implementations expose exactly the same functions, so slices never care which one is active.
export const api = USE_MOCK ? mockApi : realApi;
