<script>
    import { zoomLevel, zoomIn, zoomOut, resetZoom, MIN_ZOOM, MAX_ZOOM } from "../store";

    $: zoomPercent = Math.round($zoomLevel * 100);
    $: canZoomIn = $zoomLevel < MAX_ZOOM;
    $: canZoomOut = $zoomLevel > MIN_ZOOM;
</script>

<style lang="scss">
    .zoom-controls {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 8px 12px;
        background: rgba(0, 0, 0, 0.15);
        border-radius: 8px;

        .zoom-label {
            font-size: 12px;
            opacity: 0.9;
            font-weight: 600;
            min-width: 50px;
            text-align: center;
        }

        button {
            padding: 4px 10px;
            background: rgba(255, 255, 255, 0.1);
            border: 1px solid rgba(255, 255, 255, 0.2);
            border-radius: 4px;
            color: white;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s ease;

            &:hover:not(:disabled) {
                background: rgba(255, 255, 255, 0.2);
                transform: scale(1.1);
            }

            &:disabled {
                opacity: 0.3;
                cursor: not-allowed;
            }
        }
    }
</style>

<details class="zoom-controls dimmed" open>
    <summary>🔍 Zoom</summary>
    <div class="zoom-controls">
        <button on:click={zoomOut} disabled={!canZoomOut} title="Zoom Out">−</button>
        <span class="zoom-label">{zoomPercent}%</span>
        <button on:click={zoomIn} disabled={!canZoomIn} title="Zoom In">+</button>
        <button on:click={resetZoom} disabled={$zoomLevel === 1.0} title="Reset Zoom">↺</button>
    </div>
</details>
