<script>
    import { shots, groups, isQAmode, clearAllSelections, notifySuccess, notifyWarning, settings, showBatchOps, toggleBatchOps } from "../store";

    function selectAllShots() {
        // This is informational - selections are already all "selected"
        notifySuccess(`${$shots.length} shots ready`, 1500);
    }

    function clearAllShots() {
        if ($settings.confirmDestructive) {
            if (!confirm(`Clear all ${$shots.length} shots?`)) return;
        }
        shots.set([]);
        notifySuccess('All shots cleared', 1500);
    }

    function clearAllGroups() {
        if ($settings.confirmDestructive) {
            if (!confirm(`Clear all ${$groups.length} groups?`)) return;
        }
        groups.set([]);
        notifySuccess('All groups cleared', 1500);
    }

    function duplicateLastShot() {
        if ($shots.length === 0) {
            notifyWarning('No shots to duplicate', 1500);
            return;
        }

        const lastShot = $shots[$shots.length - 1];
        const offset = 20; // Offset to make duplicate visible
        const newShot = {
            ...JSON.parse(JSON.stringify(lastShot)),
            x1: lastShot.x1 + offset,
            x2: lastShot.x2 + offset,
            y1: lastShot.y1 + offset,
            y2: lastShot.y2 + offset
        };

        shots.update(s => [...s, newShot]);
        notifySuccess('Shot duplicated', 1500);
    }

    function distributeEvenly() {
        if ($shots.length < 2) {
            notifyWarning('Need at least 2 shots', 1500);
            return;
        }

        // Find bounds
        let minX = Infinity, maxX = -Infinity;
        $shots.forEach(shot => {
            minX = Math.min(minX, shot.x1);
            maxX = Math.max(maxX, shot.x2);
        });

        const spacing = (maxX - minX) / ($shots.length - 1);
        const sortedShots = [...$shots].sort((a, b) => a.x1 - b.x1);

        sortedShots.forEach((shot, i) => {
            const newX1 = minX + (spacing * i);
            const width = shot.x2 - shot.x1;
            shot.x1 = newX1;
            shot.x2 = newX1 + width;
        });

        shots.set(sortedShots);
        notifySuccess('Shots distributed evenly', 1500);
    }

    $: totalItems = $shots.length + $groups.length;
</script>

<style lang="scss">
    .batch-overlay {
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

        .batch-content {
            background: var(--theme-gradient);
            border-radius: 16px;
            padding: 32px;
            max-width: 500px;
            width: 100%;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
            color: white;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;

            h2 {
                margin-top: 0;
                margin-bottom: 24px;
                font-size: 24px;
                font-weight: 700;
                text-align: center;
            }

            .count-display {
                background: rgba(0, 0, 0, 0.2);
                padding: 16px;
                border-radius: 8px;
                text-align: center;
                font-size: 16px;
                margin-bottom: 20px;
                font-weight: 600;
            }

            .batch-section {
                background: rgba(255, 255, 255, 0.1);
                border-radius: 12px;
                padding: 20px;
                margin-bottom: 16px;

                h3 {
                    margin-top: 0;
                    margin-bottom: 12px;
                    font-size: 16px;
                    font-weight: 600;
                }

                .ops-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 10px;

                    button {
                        padding: 12px;
                        background: rgba(255, 255, 255, 0.1);
                        border: 1px solid rgba(255, 255, 255, 0.2);
                        border-radius: 8px;
                        color: white;
                        font-size: 13px;
                        font-weight: 600;
                        cursor: pointer;
                        transition: all 0.2s ease;

                        &:hover:not(:disabled) {
                            background: rgba(255, 255, 255, 0.2);
                            transform: translateY(-2px);
                            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
                        }

                        &:active:not(:disabled) {
                            transform: translateY(0);
                        }

                        &:disabled {
                            opacity: 0.4;
                            cursor: not-allowed;
                        }

                        &.danger {
                            background: rgba(231, 76, 60, 0.3);
                            border-color: rgba(231, 76, 60, 0.5);

                            &:hover:not(:disabled) {
                                background: rgba(231, 76, 60, 0.5);
                            }
                        }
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

{#if $showBatchOps}
<div class="batch-overlay" on:click={toggleBatchOps}>
    <div class="batch-content" on:click|stopPropagation>
        <h2>⚡ Batch Operations</h2>

        <div class="count-display">
            {$shots.length} shots • {$groups.length} groups
        </div>

        <div class="batch-section">
            <h3>Selection Operations</h3>
            <div class="ops-grid">
                <button on:click={duplicateLastShot} disabled={$shots.length === 0}>
                    🔄 Duplicate Last
                </button>
                <button on:click={distributeEvenly} disabled={$shots.length < 2}>
                    📐 Distribute Evenly
                </button>
            </div>
        </div>

        <div class="batch-section">
            <h3>Clear Operations</h3>
            <div class="ops-grid">
                <button class="danger" on:click={clearAllShots} disabled={$shots.length === 0}>
                    🗑️ Clear All Shots
                </button>
                <button class="danger" on:click={clearAllGroups} disabled={$groups.length === 0}>
                    🗑️ Clear All Groups
                </button>
            </div>
        </div>

        <button class="close-button" on:click={toggleBatchOps}>
            Close (ESC)
        </button>
    </div>
</div>
{/if}

<svelte:window on:keydown={(e) => {
    if ($showBatchOps && e.key === 'Escape') {
        toggleBatchOps();
    }
}} />
