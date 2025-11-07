import { readable, writable } from "svelte/store";
import { SafeStorage, Validators, ErrorLogger, ErrorCodes } from './utils.js';

const DEV = true;

export const isDev = readable(DEV);
export const isCapturing = writable(false);
export const startCapturing = ()=>{isCapturing.set(true)}
export const stopCapturing = ()=>{
    isCapturing.set(false);
    resetSelections();
}

export const hasMenuHidden = writable(false);
export const hideMenu = ()=>{hasMenuHidden.set(true)}
export const showMenu = ()=>{hasMenuHidden.set(false)}

export const isScreenshotting = writable(false);
export const screenshotStart = ()=>{isScreenshotting.set(true);}
export const screenshotDone = ()=>{isScreenshotting.set(false);}

export const tags = writable("");
export const setTags = (_tags)=>{tags.set(_tags);}
export const getTags = ()=>{
    let _tags = "";
    tags.subscribe(t => {_tags = t})(); // unsub right after
    return _tags;
}

export const csvPath = writable("");
export const setCsvPath = (path)=>{csvPath.set(path);}
export const getCsvPath = ()=>{
    let path = "";
    csvPath.subscribe(p => {path = p})(); // unsub right after
    return path;
}

export const screenshotElm = writable({});
export const setScreenshotElm = (elm)=>{screenshotElm.set(elm)};
export const getScreenshotElm = ()=>{
    let elm = "";
    screenshotElm.subscribe(e => {elm = e})(); // unsub right after
    return elm;
};

export const notifications = writable([]);
export const notify = (text, isImgSrc=false, ms=2000)=>{ // settings for default ms
    notifications.update(n => {
        const ntf = {
            text: text,
            isImgSrc: isImgSrc,
            ms: ms,
            onFinish: ()=>{removeNotification(ntf)}
        }
        return [...n,ntf];
    })
}
export const removeNotification = (obj)=>{
    // can't easily rely on indexes
    notifications.update(n => n.filter(_n => _n !== obj))
}

export const isQAmode = writable(true);
export const turnQAon = ()=>{isQAmode.set(true)}
export const turnQAoff = ()=>{isQAmode.set(false)}
export const getQAmode = ()=>{
    let mode;
    isQAmode.subscribe(qa => mode = qa)(); // () to unsub right afterwards
    return mode;
}

export const QAaffixes = writable({
    question: {
        prefix: "",
        suffix: ""
    },
    answer: {
        prefix: "",
        suffix: ""
    }
});
export const setQAaffixes = (setter)=>{
    QAaffixes.update((qa)=>{
        if (setter.question.prefix !== undefined) qa.question.prefix = setter.question.prefix;
        if (setter.question.suffix !== undefined) qa.question.suffix = setter.question.suffix;
        if (setter.answer.prefix !== undefined) qa.answer.prefix = setter.answer.prefix;
        if (setter.answer.suffix !== undefined) qa.answer.suffix = setter.answer.suffix;
        return qa;
    })
}
export const getQAaffixes = ()=>{
    let affixes;
    QAaffixes.subscribe(qa => affixes = qa)(); // () to unsub right afterwards
    return affixes;
}

export const groups = writable([]);
export const shots = writable([]);

export const createSelection = (isGroup, x1, x2, y1, y2)=>{
    const option = (isGroup) ? groups : shots;
    // option.update(w=>[...w,[x1, x2, y1, y2, "", "", ""]])
    option.update(w=>[...w,{
        x1: x1,
        x2: x2,
        y1: y1,
        y2: y1,
        name: "",
        prefix: "",
        suffix: "",
        children: [],
        parent: undefined,
        b64jpg: ""
    }])
}
export const updateLastSelection = (isGroup, x2, y2)=>{
    const option = (isGroup) ? groups : shots;
    option.update(w=>{
        const l = w.length-1;
        w[l].x2 = x2;
        w[l].y2 = y2;
        return w;
    })
}
export const removeLastSelection = (isGroup)=>{
    const option = (isGroup) ? groups : shots;
    option.update(w=>{
        w.pop();
        return w;
    })
}
export const resetSelections = ()=>{
    groups.set([]);
    shots.set([]);
}
export const assignSelections = (skipAssignments=false)=>{
    let _groups;
    let _shots;
    groups.subscribe(c => _groups = c)(); // () to unsub right afterwards
    shots.subscribe(c => _shots = c)(); // ^^^

    if (!skipAssignments) {
        _groups.forEach((group) => {
        _shots.forEach((shot) => {
            if (shot.x1 >= group.x1 && shot.x2 <= group.x2 && 
                shot.y1 >= group.y1 && shot.y2 <= group.y2) {
                group.children.push(shot);
                shot.parent = group;
            }
        })
        }) // todo: there may be a problem with groups not being in order
    }

    return {groups: _groups, shots: _shots};
}
export const modifySelection = (isGroup,i,mergeObj)=>{
    const option = (isGroup) ? groups : shots;
    option.update(w=>{
        if (mergeObj.name !== undefined) w[i].name = mergeObj.name;
        if (mergeObj.prefix !== undefined) w[i].prefix = mergeObj.prefix;
        if (mergeObj.suffix !== undefined) w[i].suffix = mergeObj.suffix;
        if (mergeObj.b64jpg !== undefined) w[i].b64jpg = mergeObj.b64jpg;
        return w;
    })
}



// UNDO/REDO SYSTEM
const MAX_HISTORY = 50;
export const history = writable([]);
export const historyIndex = writable(-1);

function saveToHistory() {
    let _groups, _shots, _index;
    groups.subscribe(g => _groups = g)();
    shots.subscribe(s => _shots = s)();
    historyIndex.subscribe(i => _index = i)();

    history.update(h => {
        // Remove any future history if we're not at the end
        const newHistory = h.slice(0, _index + 1);
        // Add current state
        newHistory.push({
            groups: JSON.parse(JSON.stringify(_groups)),
            shots: JSON.parse(JSON.stringify(_shots))
        });
        // Limit history size
        if (newHistory.length > MAX_HISTORY) {
            newHistory.shift();
        }
        historyIndex.set(newHistory.length - 1);
        return newHistory;
    });
}

export const undo = () => {
    let _history, _index;
    history.subscribe(h => _history = h)();
    historyIndex.subscribe(i => _index = i)();

    if (_index > 0) {
        historyIndex.set(_index - 1);
        const state = _history[_index - 1];
        groups.set(JSON.parse(JSON.stringify(state.groups)));
        shots.set(JSON.parse(JSON.stringify(state.shots)));
        notify("Undo", false, 1000);
    }
};

export const redo = () => {
    let _history, _index;
    history.subscribe(h => _history = h)();
    historyIndex.subscribe(i => _index = i)();

    if (_index < _history.length - 1) {
        historyIndex.set(_index + 1);
        const state = _history[_index + 1];
        groups.set(JSON.parse(JSON.stringify(state.groups)));
        shots.set(JSON.parse(JSON.stringify(state.shots)));
        notify("Redo", false, 1000);
    }
};

// Wrap existing functions to save history
const originalCreateSelection = createSelection;
const originalRemoveLastSelection = removeLastSelection;
const originalResetSelections = resetSelections;

export const createSelectionWithHistory = (isGroup, x1, x2, y1, y2) => {
    originalCreateSelection(isGroup, x1, x2, y1, y2);
    saveToHistory();
};

export const removeLastSelectionWithHistory = (isGroup) => {
    originalRemoveLastSelection(isGroup);
    saveToHistory();
};

export const clearAllSelections = () => {
    originalResetSelections();
    saveToHistory();
    notify("Cleared all selections", false, 1500);
};

// SETTINGS SYSTEM
export const settings = writable({
    imageQuality: 80,
    autoSave: false,
    notificationDuration: 2000,
    showStatistics: true,
    confirmDestructive: true
});

export const updateSettings = (newSettings) => {
    try {
        settings.update(s => ({...s, ...newSettings}));
        let _settings;
        settings.subscribe(s => _settings = s)();
        SafeStorage.set('ankiscreener-settings', _settings);
    } catch (error) {
        ErrorLogger.log(error, 'updateSettings');
        notifyError('Failed to save settings');
    }
};

export const loadSettings = () => {
    try {
        const saved = SafeStorage.get('ankiscreener-settings');
        if (saved) {
            settings.set(saved);
        }
    } catch (error) {
        ErrorLogger.log(error, 'loadSettings');
        console.warn('Failed to load settings, using defaults');
    }
};

export const showSettings = writable(false);
export const toggleSettings = () => {
    showSettings.update(v => !v);
};

// RECENT FILES
export const recentFiles = writable([]);
export const MAX_RECENT_FILES = 10;

export const addRecentFile = (filePath) => {
    recentFiles.update(files => {
        const filtered = files.filter(f => f !== filePath);
        filtered.unshift(filePath);
        const limited = filtered.slice(0, MAX_RECENT_FILES);
        // Save to localStorage
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem('ankiscreener-recent', JSON.stringify(limited));
        }
        return limited;
    });
};

export const loadRecentFiles = () => {
    if (typeof localStorage !== 'undefined') {
        const saved = localStorage.getItem('ankiscreener-recent');
        if (saved) {
            recentFiles.set(JSON.parse(saved));
        }
    }
};

// STATISTICS
export const statistics = writable({
    totalShots: 0,
    totalGroups: 0,
    totalCards: 0,
    sessionsCount: 0
});

export const updateStatistics = () => {
    let _shots, _groups;
    shots.subscribe(s => _shots = s)();
    groups.subscribe(g => _groups = g)();

    statistics.update(stats => ({
        ...stats,
        totalShots: _shots.length,
        totalGroups: _groups.length
    }));
};

export const incrementCardsCreated = (count) => {
    statistics.update(stats => ({
        ...stats,
        totalCards: stats.totalCards + count
    }));
    // Save to localStorage
    let _stats;
    statistics.subscribe(s => _stats = s)();
    if (typeof localStorage !== 'undefined') {
        localStorage.setItem('ankiscreener-stats', JSON.stringify(_stats));
    }
};

export const loadStatistics = () => {
    if (typeof localStorage !== 'undefined') {
        const saved = localStorage.getItem('ankiscreener-stats');
        if (saved) {
            statistics.set(JSON.parse(saved));
        }
    }
};

// HELP OVERLAY
export const showHelp = writable(false);
export const toggleHelp = () => {
    showHelp.update(v => !v);
};

// TEMPLATES SYSTEM
export const templates = writable([]);
export const MAX_TEMPLATES = 20;

export const saveTemplate = (name, template) => {
    templates.update(temps => {
        const newTemplate = { name, ...template, createdAt: Date.now() };
        const filtered = temps.filter(t => t.name !== name);
        filtered.unshift(newTemplate);
        const limited = filtered.slice(0, MAX_TEMPLATES);

        if (typeof localStorage !== 'undefined') {
            localStorage.setItem('ankiscreener-templates', JSON.stringify(limited));
        }
        return limited;
    });
};

export const deleteTemplate = (name) => {
    templates.update(temps => {
        const filtered = temps.filter(t => t.name !== name);
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem('ankiscreener-templates', JSON.stringify(filtered));
        }
        return filtered;
    });
};

export const loadTemplates = () => {
    if (typeof localStorage !== 'undefined') {
        const saved = localStorage.getItem('ankiscreener-templates');
        if (saved) {
            templates.set(JSON.parse(saved));
        }
    }
};

// THEME SYSTEM
export const currentTheme = writable('purple');
export const themes = {
    purple: {
        name: 'Purple Dream',
        gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        primary: '#667eea',
        secondary: '#764ba2'
    },
    ocean: {
        name: 'Ocean Blue',
        gradient: 'linear-gradient(135deg, #2E3192 0%, #1BFFFF 100%)',
        primary: '#2E3192',
        secondary: '#1BFFFF'
    },
    sunset: {
        name: 'Sunset Orange',
        gradient: 'linear-gradient(135deg, #FA709A 0%, #FEE140 100%)',
        primary: '#FA709A',
        secondary: '#FEE140'
    },
    forest: {
        name: 'Forest Green',
        gradient: 'linear-gradient(135deg, #134E5E 0%, #71B280 100%)',
        primary: '#134E5E',
        secondary: '#71B280'
    },
    midnight: {
        name: 'Midnight Dark',
        gradient: 'linear-gradient(135deg, #232526 0%, #414345 100%)',
        primary: '#232526',
        secondary: '#414345'
    },
    cherry: {
        name: 'Cherry Blossom',
        gradient: 'linear-gradient(135deg, #eb3349 0%, #f45c43 100%)',
        primary: '#eb3349',
        secondary: '#f45c43'
    }
};

export const setTheme = (themeName) => {
    currentTheme.set(themeName);
    if (typeof localStorage !== 'undefined') {
        localStorage.setItem('ankiscreener-theme', themeName);
    }
};

export const loadTheme = () => {
    if (typeof localStorage !== 'undefined') {
        const saved = localStorage.getItem('ankiscreener-theme');
        if (saved && themes[saved]) {
            currentTheme.set(saved);
        }
    }
};

// ZOOM CONTROLS
export const zoomLevel = writable(1.0);
export const MIN_ZOOM = 0.5;
export const MAX_ZOOM = 3.0;
export const ZOOM_STEP = 0.1;

export const zoomIn = () => {
    zoomLevel.update(z => Math.min(z + ZOOM_STEP, MAX_ZOOM));
};

export const zoomOut = () => {
    zoomLevel.update(z => Math.max(z - ZOOM_STEP, MIN_ZOOM));
};

export const resetZoom = () => {
    zoomLevel.set(1.0);
};

// AUTO-SAVE SYSTEM
export const autoSaveEnabled = writable(true);
export const lastAutoSave = writable(null);

export const saveWorkspace = () => {
    let _groups, _shots, _tags, _csvPath, _isQAmode, _QAaffixes;
    groups.subscribe(g => _groups = g)();
    shots.subscribe(s => _shots = s)();
    tags.subscribe(t => _tags = t)();
    csvPath.subscribe(p => _csvPath = p)();
    isQAmode.subscribe(q => _isQAmode = q)();
    QAaffixes.subscribe(qa => _QAaffixes = qa)();

    const workspace = {
        groups: _groups,
        shots: _shots,
        tags: _tags,
        csvPath: _csvPath,
        isQAmode: _isQAmode,
        QAaffixes: _QAaffixes,
        timestamp: Date.now()
    };

    if (typeof localStorage !== 'undefined') {
        localStorage.setItem('ankiscreener-autosave', JSON.stringify(workspace));
        lastAutoSave.set(new Date());
    }
};

export const loadWorkspace = () => {
    if (typeof localStorage !== 'undefined') {
        const saved = localStorage.getItem('ankiscreener-autosave');
        if (saved) {
            const workspace = JSON.parse(saved);
            groups.set(workspace.groups || []);
            shots.set(workspace.shots || []);
            tags.set(workspace.tags || "");
            csvPath.set(workspace.csvPath || "");
            isQAmode.set(workspace.isQAmode !== undefined ? workspace.isQAmode : true);
            if (workspace.QAaffixes) {
                QAaffixes.set(workspace.QAaffixes);
            }
            return workspace.timestamp;
        }
    }
    return null;
};

export const clearWorkspace = () => {
    if (typeof localStorage !== 'undefined') {
        localStorage.removeItem('ankiscreener-autosave');
        lastAutoSave.set(null);
    }
};

// SELECTION INFO
export const selectedForInfo = writable(null);
export const showSelectionInfo = writable(false);

export const selectForInfo = (selection, isGroup) => {
    selectedForInfo.set({ selection, isGroup });
    showSelectionInfo.set(true);
};

export const clearSelectionInfo = () => {
    selectedForInfo.set(null);
    showSelectionInfo.set(false);
};

// EXPORT PREVIEW
export const showExportPreview = writable(false);
export const exportPreviewData = writable(null);

export const openExportPreview = (data) => {
    exportPreviewData.set(data);
    showExportPreview.set(true);
};

export const closeExportPreview = () => {
    showExportPreview.set(false);
    exportPreviewData.set(null);
};

// BATCH OPERATIONS
export const showBatchOps = writable(false);
export const toggleBatchOps = () => {
    showBatchOps.update(v => !v);
};

// NOTIFICATION TYPES
export const notifySuccess = (text, ms = 2000) => {
    notify('✓ ' + text, false, ms);
};

export const notifyError = (text, ms = 3000) => {
    notify('✗ ' + text, false, ms);
};

export const notifyWarning = (text, ms = 2500) => {
    notify('⚠ ' + text, false, ms);
};

export const notifyInfo = (text, ms = 2000) => {
    notify('ℹ ' + text, false, ms);
};

// Initialize on load
if (typeof window !== 'undefined') {
    loadSettings();
    loadRecentFiles();
    loadStatistics();
    loadTemplates();
    loadTheme();
}
