<script>
    import { showHelp, toggleHelp } from "../store";
</script>

<style lang="scss">
    .help-overlay {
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

        .help-content {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 16px;
            padding: 32px;
            max-width: 700px;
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

            .help-section {
                background: rgba(255, 255, 255, 0.1);
                border-radius: 12px;
                padding: 20px;
                margin-bottom: 16px;
                backdrop-filter: blur(10px);

                h3 {
                    margin-top: 0;
                    margin-bottom: 12px;
                    font-size: 20px;
                    font-weight: 600;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }

                .shortcut-list {
                    list-style: none;
                    padding: 0;
                    margin: 0;

                    li {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        padding: 10px 0;
                        border-bottom: 1px solid rgba(255, 255, 255, 0.1);

                        &:last-child {
                            border-bottom: none;
                        }

                        .action {
                            font-size: 15px;
                            opacity: 0.95;
                        }

                        .key {
                            background: rgba(0, 0, 0, 0.3);
                            padding: 6px 12px;
                            border-radius: 6px;
                            font-weight: 600;
                            font-size: 13px;
                            font-family: monospace;
                            border: 1px solid rgba(255, 255, 255, 0.2);
                            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
                            min-width: 60px;
                            text-align: center;
                        }
                    }
                }

                p {
                    margin: 8px 0;
                    opacity: 0.95;
                    line-height: 1.6;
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

{#if $showHelp}
<div class="help-overlay" on:click={toggleHelp}>
    <div class="help-content" on:click|stopPropagation>
        <h2>📚 AnkiScreener Help</h2>

        <div class="help-section">
            <h3>🎯 Getting Started</h3>
            <p><strong>1.</strong> Press <strong>TAB</strong> to start capturing</p>
            <p><strong>2.</strong> Left-click and drag to create selections (red boxes)</p>
            <p><strong>3.</strong> Right-click and drag to create groups (blue/green boxes)</p>
            <p><strong>4.</strong> Press <strong>ENTER</strong> to export to CSV</p>
        </div>

        <div class="help-section">
            <h3>⌨️ Keyboard Shortcuts</h3>
            <ul class="shortcut-list">
                <li>
                    <span class="action">Start capturing</span>
                    <span class="key">TAB</span>
                </li>
                <li>
                    <span class="action">Stop capturing</span>
                    <span class="key">ESC</span>
                </li>
                <li>
                    <span class="action">Export to CSV</span>
                    <span class="key">ENTER</span>
                </li>
                <li>
                    <span class="action">Remove last selection</span>
                    <span class="key">X</span>
                </li>
                <li>
                    <span class="action">Remove last group</span>
                    <span class="key">C</span>
                </li>
                <li>
                    <span class="action">Undo</span>
                    <span class="key">CTRL+Z</span>
                </li>
                <li>
                    <span class="action">Redo</span>
                    <span class="key">CTRL+Y</span>
                </li>
                <li>
                    <span class="action">Toggle help</span>
                    <span class="key">F1</span>
                </li>
            </ul>
        </div>

        <div class="help-section">
            <h3>🎨 Modes</h3>
            <p><strong>Q&A Mode:</strong> Creates question-answer flashcards. Red selections are questions, green groups are answers.</p>
            <p><strong>Group Mode:</strong> Groups multiple selections into columns for multi-field Anki cards.</p>
        </div>

        <div class="help-section">
            <h3>💡 Tips</h3>
            <p>• Use prefix/suffix fields to add text before/after images</p>
            <p>• Add tags to categorize your flashcards</p>
            <p>• Choose a save path before exporting</p>
            <p>• Use undo/redo if you make mistakes</p>
        </div>

        <button class="close-button" on:click={toggleHelp}>
            Close (ESC)
        </button>
    </div>
</div>
{/if}

<svelte:window on:keydown={(e) => {
    if ($showHelp && e.key === 'Escape') {
        toggleHelp();
    }
}} />
