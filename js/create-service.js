import { AVAILABILITY_DATA } from './availability-data.js';
import { API_BASE_URL } from './config.js';
import { EVENTS } from './data.js';
import { createHttpService } from './http-service.js';
import { DEFAULT_MOCK_OPTIONS, createMockService, readMockOptions, } from './mock-service.js';
export function createService(source, search = '') {
    switch (source) {
        case 'api':
            return createHttpService(API_BASE_URL);
        case 'mock': {
            const options = search === '' ? DEFAULT_MOCK_OPTIONS : readMockOptions(search);
            return createMockService(options, EVENTS, AVAILABILITY_DATA);
        }
        default: {
            const exhaustive = source;
            throw new Error(`Невідоме джерело даних: ${String(exhaustive)}`);
        }
    }
}
//# sourceMappingURL=create-service.js.map