// Error handling utilities

export class AppError extends Error {
    constructor(message, code, details = null) {
        super(message);
        this.name = 'AppError';
        this.code = code;
        this.details = details;
        this.timestamp = new Date();
    }
}

// Error codes
export const ErrorCodes = {
    STORAGE_ERROR: 'STORAGE_ERROR',
    SCREENSHOT_ERROR: 'SCREENSHOT_ERROR',
    EXPORT_ERROR: 'EXPORT_ERROR',
    FILE_ERROR: 'FILE_ERROR',
    VALIDATION_ERROR: 'VALIDATION_ERROR',
    UNKNOWN_ERROR: 'UNKNOWN_ERROR'
};

// Safe localStorage wrapper with error handling
export const SafeStorage = {
    get(key, defaultValue = null) {
        try {
            if (typeof localStorage === 'undefined') {
                console.warn('localStorage not available');
                return defaultValue;
            }
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error(`Error reading from localStorage (${key}):`, error);
            return defaultValue;
        }
    },

    set(key, value) {
        try {
            if (typeof localStorage === 'undefined') {
                console.warn('localStorage not available');
                return false;
            }
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error(`Error writing to localStorage (${key}):`, error);
            // Handle quota exceeded
            if (error.name === 'QuotaExceededError') {
                console.warn('localStorage quota exceeded, attempting cleanup...');
                // Could implement cleanup strategy here
            }
            return false;
        }
    },

    remove(key) {
        try {
            if (typeof localStorage === 'undefined') {
                console.warn('localStorage not available');
                return false;
            }
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error(`Error removing from localStorage (${key}):`, error);
            return false;
        }
    },

    clear() {
        try {
            if (typeof localStorage === 'undefined') {
                console.warn('localStorage not available');
                return false;
            }
            localStorage.clear();
            return true;
        } catch (error) {
            console.error('Error clearing localStorage:', error);
            return false;
        }
    }
};

// Validation utilities
export const Validators = {
    isValidPath(path) {
        return typeof path === 'string' && path.trim().length > 0;
    },

    isValidNumber(value, min = -Infinity, max = Infinity) {
        const num = Number(value);
        return !isNaN(num) && num >= min && num <= max;
    },

    isValidSelection(selection) {
        return selection &&
               typeof selection.x1 === 'number' &&
               typeof selection.x2 === 'number' &&
               typeof selection.y1 === 'number' &&
               typeof selection.y2 === 'number' &&
               selection.x2 > selection.x1 &&
               selection.y2 > selection.y1;
    },

    sanitizeString(str, maxLength = 1000) {
        if (typeof str !== 'string') return '';
        return str.slice(0, maxLength).trim();
    },

    isValidImageQuality(quality) {
        return this.isValidNumber(quality, 1, 100);
    }
};

// Retry utility for async operations
export async function retryAsync(fn, retries = 3, delay = 1000) {
    for (let i = 0; i < retries; i++) {
        try {
            return await fn();
        } catch (error) {
            if (i === retries - 1) throw error;
            console.warn(`Retry ${i + 1}/${retries} failed:`, error);
            await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
        }
    }
}

// Error logger
export const ErrorLogger = {
    errors: [],
    maxErrors: 100,

    log(error, context = '') {
        const errorEntry = {
            message: error.message,
            code: error.code || ErrorCodes.UNKNOWN_ERROR,
            context,
            timestamp: new Date(),
            stack: error.stack
        };

        this.errors.unshift(errorEntry);
        if (this.errors.length > this.maxErrors) {
            this.errors.pop();
        }

        console.error(`[${errorEntry.code}] ${context}:`, error);
        return errorEntry;
    },

    getErrors() {
        return [...this.errors];
    },

    clearErrors() {
        this.errors = [];
    },

    exportErrors() {
        return JSON.stringify(this.errors, null, 2);
    }
};

// Debounce utility
export function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Throttle utility
export function throttle(func, limit) {
    let inThrottle;
    return function executedFunction(...args) {
        if (!inThrottle) {
            func(...args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}
