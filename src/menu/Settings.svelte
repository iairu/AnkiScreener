<script>
    import { showSettings, toggleSettings, settings, updateSettings, recentFiles, setCsvPath, statistics, currentTheme, themes, setTheme, loadWorkspace, clearWorkspace, autoSaveEnabled, saveWorkspace, notifySuccess, notifyInfo } from "../store";

    function handleSettingChange(key, value) {
        updateSettings({ [key]: value });
    }

    function selectRecentFile(path) {
        setCsvPath(path);
        toggleSettings();
    }

    function clearStatistics() {
        if (confirm('Are you sure you want to reset all statistics?')) {
            statistics.set({
                totalShots: 0,
                totalGroups: 0,
                totalCards: 0,
                sessionsCount: 0
            });
            localStorage.setItem('ankiscreener-stats', JSON.stringify({
                totalShots: 0,
                totalGroups: 0,
                totalCards: 0,
                sessionsCount: 0
            }));
        }
    }

    function handleThemeChange(themeName) {
        setTheme(themeName);
        notifySuccess('Theme changed!', 1500);
    }

    function handleRestoreWorkspace() {
        const timestamp = loadWorkspace();
        if (timestamp) {
            const date = new Date(timestamp);
            notifySuccess(`Workspace restored from ${date.toLocaleString()}`, 2500);
        } else {
            notifyInfo('No saved workspace found', 2000);
        }
    }

    function handleClearWorkspace() {
        if (confirm('Clear saved workspace? This cannot be undone.')) {
            clearWorkspace();
            notifySuccess('Workspace cleared', 1500);
        }
    }

    function handleAutoSaveToggle(e) {
        autoSaveEnabled.set(e.target.checked);
        if (e.target.checked) {
            saveWorkspace();
            notifySuccess('Auto-save enabled', 1500);
        }
    }
</script>

<style lang="scss">
    .settings-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.85);
        backdrop-filter: blur(8px);
        z-index: 1000;
        display: flex;
        align-items: center;
        justify-content: center;
        animation: fadeIn 0.3s ease;
        padding: 20px;

        .settings-content {
            background: var(--theme-gradient);
            border-radius: 16px;
            padding: 32px;
            max-width: 600px;
            max-height: 90vh;
            overflow-y: auto;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
            color: white;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;

            h2 {
                margin-top: 0;
                margin-bottom: 24px;
                font-size: 28px;
                font-weight: 700;
                text-align: center;
                text-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
            }

            .settings-section {
                background: rgba(255, 255, 255, 0.1);
                border-radius: 12px;
                padding: 20px;
                margin-bottom: 16px;
                backdrop-filter: blur(10px);

                h3 {
                    margin-top: 0;
                    margin-bottom: 16px;
                    font-size: 18px;
                    font-weight: 600;
                }

                .setting-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 12px 0;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.1);

                    &:last-child {
                        border-bottom: none;
                    }

                    label {
                        font-size: 15px;
                        opacity: 0.95;
                        flex: 1;
                    }

                    input[type="number"], input[type="range"] {
                        background: rgba(255, 255, 255, 0.15);
                        border: 1px solid rgba(255, 255, 255, 0.25);
                        color: white;
                        padding: 6px 10px;
                        border-radius: 6px;
                        font-size: 14px;
                        width: 80px;

                        &:focus {
                            outline: none;
                            border-color: rgba(255, 255, 255, 0.4);
                            box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.1);
                        }
                    }

                    input[type="checkbox"] {
                        width: 20px;
                        height: 20px;
                        cursor: pointer;
                    }
                }

                .recent-files {
                    list-style: none;
                    padding: 0;
                    margin: 0;

                    li {
                        padding: 10px;
                        margin-bottom: 8px;
                        background: rgba(0, 0, 0, 0.2);
                        border-radius: 6px;
                        font-size: 13px;
                        font-family: monospace;
                        cursor: pointer;
                        transition: all 0.2s ease;
                        word-break: break-all;

                        &:hover {
                            background: rgba(255, 255, 255, 0.15);
                            transform: translateX(4px);
                        }

                        &:last-child {
                            margin-bottom: 0;
                        }
                    }
                }

                .stat-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 12px;

                    .stat-item {
                        background: rgba(0, 0, 0, 0.2);
                        padding: 16px;
                        border-radius: 8px;
                        text-align: center;

                        .stat-value {
                            font-size: 32px;
                            font-weight: 700;
                            display: block;
                            margin-bottom: 8px;
                            text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
                        }

                        .stat-label {
                            font-size: 13px;
                            opacity: 0.9;
                            text-transform: uppercase;
                            letter-spacing: 0.5px;
                        }
                    }
                }

                .theme-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 12px;

                    .theme-option {
                        position: relative;
                        padding: 20px;
                        border-radius: 8px;
                        cursor: pointer;
                        transition: all 0.2s ease;
                        border: 2px solid transparent;
                        display: flex;
                        align-items: center;
                        justify-content: center;

                        &:hover {
                            transform: scale(1.05);
                            box-shadow: 0 8px 16px rgba(0, 0, 0, 0.3);
                        }

                        &.active {
                            border-color: rgba(255, 255, 255, 0.8);
                            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
                        }

                        .theme-name {
                            font-size: 13px;
                            font-weight: 600;
                            text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
                            text-align: center;
                        }

                        .theme-check {
                            position: absolute;
                            top: 6px;
                            right: 8px;
                            font-size: 18px;
                        }
                    }
                }

                .workspace-buttons {
                    display: flex;
                    gap: 8px;

                    button {
                        flex: 1;
                        padding: 10px;
                        margin-top: 0;
                        background: rgba(255, 255, 255, 0.1);
                        border: 1px solid rgba(255, 255, 255, 0.2);
                        border-radius: 6px;
                        color: white;
                        font-size: 13px;
                        font-weight: 600;
                        cursor: pointer;
                        transition: all 0.2s ease;

                        &:hover {
                            background: rgba(255, 255, 255, 0.2);
                        }

                        &.danger-btn {
                            background: rgba(231, 76, 60, 0.2);
                            border-color: rgba(231, 76, 60, 0.4);

                            &:hover {
                                background: rgba(231, 76, 60, 0.4);
                            }
                        }
                    }
                }

                .workspace-info {
                    margin: 12px 0 0 0;
                    padding: 10px;
                    background: rgba(0, 0, 0, 0.2);
                    border-radius: 6px;
                    font-size: 12px;
                    opacity: 0.9;
                    line-height: 1.5;
                }

                button {
                    width: 100%;
                    padding: 10px;
                    margin-top: 12px;
                    background: rgba(231, 76, 60, 0.3);
                    border: 1px solid rgba(231, 76, 60, 0.5);
                    border-radius: 6px;
                    color: white;
                    font-size: 14px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s ease;

                    &:hover {
                        background: rgba(231, 76, 60, 0.5);
                    }
                }
            }

            .close-button {
                width: 100%;
                padding: 12px;
                margin-top: 20px;
                background: rgba(255, 255, 255, 0.15);
                border: 1px solid rgba(255, 255, 255, 0.3);
                border-radius: 8px;
                color: white;
                font-size: 16px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.2s ease;

                &:hover {
                    background: rgba(255, 255, 255, 0.25);
                    transform: translateY(-2px);
                }

                &:active {
                    transform: translateY(0);
                }
            }
        }
    }

    @keyframes fadeIn {
        from {
            opacity: 0;
        }
        to {
            opacity: 1;
        }
    }
</style>

{#if $showSettings}
<div class="settings-overlay" on:click={toggleSettings}>
    <div class="settings-content" on:click|stopPropagation>
        <h2>⚙️ Settings & Info</h2>

        <div class="settings-section">
            <h3>📊 Statistics</h3>
            <div class="stat-grid">
                <div class="stat-item">
                    <span class="stat-value">{$statistics.totalShots}</span>
                    <span class="stat-label">Shots</span>
                </div>
                <div class="stat-item">
                    <span class="stat-value">{$statistics.totalGroups}</span>
                    <span class="stat-label">Groups</span>
                </div>
                <div class="stat-item">
                    <span class="stat-value">{$statistics.totalCards}</span>
                    <span class="stat-label">Cards Created</span>
                </div>
                <div class="stat-item">
                    <span class="stat-value">{$statistics.sessionsCount}</span>
                    <span class="stat-label">Sessions</span>
                </div>
            </div>
            <button on:click={clearStatistics}>Reset Statistics</button>
        </div>

        <div class="settings-section">
            <h3>🎨 Preferences</h3>
            <div class="setting-item">
                <label>Image Quality (1-100)</label>
                <input
                    type="number"
                    min="1"
                    max="100"
                    value={$settings.imageQuality}
                    on:input={(e) => handleSettingChange('imageQuality', parseInt(e.target.value))}
                />
            </div>
            <div class="setting-item">
                <label>Notification Duration (ms)</label>
                <input
                    type="number"
                    min="500"
                    max="10000"
                    step="500"
                    value={$settings.notificationDuration}
                    on:input={(e) => handleSettingChange('notificationDuration', parseInt(e.target.value))}
                />
            </div>
            <div class="setting-item">
                <label>Show Statistics</label>
                <input
                    type="checkbox"
                    checked={$settings.showStatistics}
                    on:change={(e) => handleSettingChange('showStatistics', e.target.checked)}
                />
            </div>
            <div class="setting-item">
                <label>Confirm Destructive Actions</label>
                <input
                    type="checkbox"
                    checked={$settings.confirmDestructive}
                    on:change={(e) => handleSettingChange('confirmDestructive', e.target.checked)}
                />
            </div>
            <div class="setting-item">
                <label>Enable Auto-Save</label>
                <input
                    type="checkbox"
                    checked={$autoSaveEnabled}
                    on:change={handleAutoSaveToggle}
                />
            </div>
        </div>

        <div class="settings-section">
            <h3>🎨 Theme</h3>
            <div class="theme-grid">
                {#each Object.entries(themes) as [key, theme]}
                <div
                    class="theme-option"
                    class:active={$currentTheme === key}
                    on:click={() => handleThemeChange(key)}
                    style="background: {theme.gradient}"
                >
                    <span class="theme-name">{theme.name}</span>
                    {#if $currentTheme === key}
                    <span class="theme-check">✓</span>
                    {/if}
                </div>
                {/each}
            </div>
        </div>

        <div class="settings-section">
            <h3>💾 Workspace</h3>
            <div class="workspace-buttons">
                <button on:click={handleRestoreWorkspace}>Restore Workspace</button>
                <button on:click={handleClearWorkspace} class="danger-btn">Clear Workspace</button>
            </div>
            <p class="workspace-info">Auto-save preserves your selections, groups, and settings between sessions.</p>
        </div>

        {#if $recentFiles.length > 0}
        <div class="settings-section">
            <h3>📁 Recent Files</h3>
            <ul class="recent-files">
                {#each $recentFiles as file}
                    <li on:click={() => selectRecentFile(file)}>
                        {file}
                    </li>
                {/each}
            </ul>
        </div>
        {/if}

        <button class="close-button" on:click={toggleSettings}>
            Close (ESC)
        </button>
    </div>
</div>
{/if}

<svelte:window on:keydown={(e) => {
    if ($showSettings && e.key === 'Escape') {
        toggleSettings();
    }
}} />
