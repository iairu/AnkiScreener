<script>
    import { statistics, settings, shots, groups } from "../store";

    // Update statistics when shots or groups change
    $: totalShots = $shots.length;
    $: totalGroups = $groups.length;
</script>

{#if $settings.showStatistics}
<details id="stats" class="dimmed" open>
    <summary>📊 Stats</summary>
    <div class="stats-content">
        <div class="stat-row">
            <span class="stat-label">Current Shots:</span>
            <span class="stat-value">{totalShots}</span>
        </div>
        <div class="stat-row">
            <span class="stat-label">Current Groups:</span>
            <span class="stat-value">{totalGroups}</span>
        </div>
        <div class="stat-row">
            <span class="stat-label">Total Cards:</span>
            <span class="stat-value">{$statistics.totalCards}</span>
        </div>
    </div>
</details>

<style lang="scss">
    .stats-content {
        font-size: 13px;

        .stat-row {
            display: flex;
            justify-content: space-between;
            padding: 6px 0;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);

            &:last-child {
                border-bottom: none;
            }

            .stat-label {
                opacity: 0.9;
            }

            .stat-value {
                font-weight: 600;
                font-family: monospace;
                background: rgba(255, 255, 255, 0.15);
                padding: 2px 8px;
                border-radius: 4px;
                min-width: 30px;
                text-align: center;
            }
        }
    }
</style>
{/if}
