import { readable, writable } from "svelte/store";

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
    settings.update(s => ({...s, ...newSettings}));
    // Save to localStorage
    let _settings;
    settings.subscribe(s => _settings = s)();
    if (typeof localStorage !== 'undefined') {
        localStorage.setItem('ankiscreener-settings', JSON.stringify(_settings));
    }
};

export const loadSettings = () => {
    if (typeof localStorage !== 'undefined') {
        const saved = localStorage.getItem('ankiscreener-settings');
        if (saved) {
            settings.set(JSON.parse(saved));
        }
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

// Initialize on load
if (typeof window !== 'undefined') {
    loadSettings();
    loadRecentFiles();
    loadStatistics();
}
