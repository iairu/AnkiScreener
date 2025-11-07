<script>
    import { showExportPreview, closeExportPreview, exportPreviewData, groups, shots, isQAmode, QAaffixes, tags } from "../store";
    import { exportSelections } from "../controller";

    function handleExport() {
        closeExportPreview();
        exportSelections();
    }

    $: previewData = (() => {
        if (!$isQAmode) {
            // Group mode
            let maxShots = 0;
            $groups.forEach(group => {
                const shotsInGroup = $shots.filter(shot =>
                    shot.x1 >= group.x1 && shot.x2 <= group.x2 &&
                    shot.y1 >= group.y1 && shot.y2 <= group.y2
                );
                maxShots = Math.max(maxShots, shotsInGroup.length);
            });
            return {
                mode: 'Group',
                columns: $groups.length,
                rows: maxShots,
                totalCards: $groups.reduce((sum, group) => {
                    const shotsInGroup = $shots.filter(shot =>
                        shot.x1 >= group.x1 && shot.x2 <= group.x2 &&
                        shot.y1 >= group.y1 && shot.y2 <= group.y2
                    );
                    return sum + shotsInGroup.length;
                }, 0)
            };
        } else {
            // QA mode
            return {
                mode: 'Q&A',
                questions: $shots.length,
                answers: $groups.length,
                totalCards: Math.min($shots.length, $groups.length)
            };
        }
    })();
</script>

<style lang="scss">
    .preview-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.9);
        backdrop-filter: blur(8px);
        z-index: 1100;
        display: flex;
        align-items: center;
        justify-content: center;
        animation: fadeIn 0.3s ease;
        padding: 20px;

        .preview-content {
            background: var(--theme-gradient);
            border-radius: 16px;
            padding: 32px;
            max-width: 500px;
            width: 100%;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
            color: white;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;

            h2 {
                margin-top: 0;
                margin-bottom: 24px;
                font-size: 24px;
                font-weight: 700;
                text-align: center;
            }

            .preview-section {
                background: rgba(0, 0, 0, 0.2);
                border-radius: 12px;
                padding: 20px;
                margin-bottom: 16px;

                h3 {
                    margin: 0 0 12px 0;
                    font-size: 16px;
                    opacity: 0.9;
                }

                .preview-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 12px;

                    .preview-item {
                        background: rgba(255, 255, 255, 0.1);
                        padding: 12px;
                        border-radius: 8px;
                        text-align: center;

                        .preview-value {
                            font-size: 28px;
                            font-weight: 700;
                            display: block;
                            margin-bottom: 4px;
                        }

                        .preview-label {
                            font-size: 12px;
                            opacity: 0.9;
                            text-transform: uppercase;
                            letter-spacing: 0.5px;
                        }
                    }
                }

                .preview-detail {
                    padding: 8px 12px;
                    background: rgba(255, 255, 255, 0.1);
                    border-radius: 6px;
                    margin-bottom: 8px;
                    display: flex;
                    justify-content: space-between;
                    font-size: 13px;

                    .label {
                        opacity: 0.9;
                    }

                    .value {
                        font-weight: 600;
                    }

                    &:last-child {
                        margin-bottom: 0;
                    }
                }
            }

            .warning-box {
                background: rgba(255, 193, 7, 0.2);
                border: 1px solid rgba(255, 193, 7, 0.5);
                border-radius: 8px;
                padding: 12px;
                margin-bottom: 16px;
                font-size: 13px;
                line-height: 1.5;

                strong {
                    display: block;
                    margin-bottom: 4px;
                }
            }

            .button-group {
                display: flex;
                gap: 12px;

                button {
                    flex: 1;
                    padding: 12px;
                    border-radius: 8px;
                    border: none;
                    font-size: 15px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s ease;

                    &.cancel {
                        background: rgba(255, 255, 255, 0.15);
                        color: white;
                        border: 1px solid rgba(255, 255, 255, 0.3);

                        &:hover {
                            background: rgba(255, 255, 255, 0.25);
                        }
                    }

                    &.confirm {
                        background: rgba(76, 175, 80, 0.8);
                        color: white;

                        &:hover {
                            background: rgba(76, 175, 80, 1);
                            transform: translateY(-2px);
                            box-shadow: 0 4px 12px rgba(76, 175, 80, 0.5);
                        }
                    }
                }
            }
        }
    }

    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }
</style>

{#if $showExportPreview}
<div class="preview-overlay" on:click={closeExportPreview}>
    <div class="preview-content" on:click|stopPropagation>
        <h2>📤 Export Preview</h2>

        <div class="preview-section">
            <h3>Export Summary</h3>
            <div class="preview-grid">
                <div class="preview-item">
                    <span class="preview-value">{previewData.mode}</span>
                    <span class="preview-label">Mode</span>
                </div>
                <div class="preview-item">
                    <span class="preview-value">{previewData.totalCards}</span>
                    <span class="preview-label">Cards</span>
                </div>
            </div>
        </div>

        <div class="preview-section">
            <h3>Details</h3>
            {#if $isQAmode}
                <div class="preview-detail">
                    <span class="label">Questions</span>
                    <span class="value">{previewData.questions}</span>
                </div>
                <div class="preview-detail">
                    <span class="label">Answers</span>
                    <span class="value">{previewData.answers}</span>
                </div>
                <div class="preview-detail">
                    <span class="label">Question Prefix</span>
                    <span class="value">{$QAaffixes.question.prefix || '(none)'}</span>
                </div>
                <div class="preview-detail">
                    <span class="label">Answer Prefix</span>
                    <span class="value">{$QAaffixes.answer.prefix || '(none)'}</span>
                </div>
            {:else}
                <div class="preview-detail">
                    <span class="label">Groups (Columns)</span>
                    <span class="value">{previewData.columns}</span>
                </div>
                <div class="preview-detail">
                    <span class="label">Max Rows</span>
                    <span class="value">{previewData.rows}</span>
                </div>
            {/if}
            <div class="preview-detail">
                <span class="label">Tags</span>
                <span class="value">{$tags || '(none)'}</span>
            </div>
        </div>

        {#if previewData.totalCards === 0}
        <div class="warning-box">
            <strong>⚠ Warning</strong>
            No cards will be created. Make sure your selections are properly contained in groups!
        </div>
        {/if}

        <div class="button-group">
            <button class="cancel" on:click={closeExportPreview}>
                Cancel
            </button>
            <button class="confirm" on:click={handleExport} disabled={previewData.totalCards === 0}>
                Export {previewData.totalCards} Cards
            </button>
        </div>
    </div>
</div>
{/if}

<svelte:window on:keydown={(e) => {
    if ($showExportPreview && e.key === 'Escape') {
        closeExportPreview();
    }
}} />
