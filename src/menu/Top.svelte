<script>
    import { exitApp, devTools, restartApp, setSavePath, shortPathFileName, clearAll, previewExport } from "../controller";
    import { isDev,
             isCapturing, startCapturing, stopCapturing,
             hasMenuHidden, hideMenu, showMenu,
             csvPath, turnQAon, turnQAoff, isQAmode,
             toggleHelp, toggleSettings, undo, redo, toggleBatchOps} from "../store";
</script>

<div id="top" class="buttonRow">
    <button aria-label="Exit the app" on:click={exitApp}>✕</button>
    <button aria-label="Help & Shortcuts" on:click={toggleHelp} title="Press F1">❓</button>
    <button aria-label="Settings & Info" on:click={toggleSettings}>⚙️</button>

    {#if !$isQAmode}
        <button aria-label="Turn QA mode ON" on:click={turnQAon}>QA</button>
    {:else}
        <button aria-label="Turn QA mode OFF" on:click={turnQAoff}>G</button>
    {/if}

    <button aria-label="Choose a CSV output" on:click={setSavePath}
            style="max-width: 100px; text-overflow: ellipsis; white-space: nowrap;">
        {$csvPath ? "📄 " + shortPathFileName($csvPath) : "Save to..."}
    </button>

{#if !$isCapturing}
    <button aria-label="Start capturing" on:click={startCapturing}>▶ TAB</button>
{:else}
    <button aria-label="Stop capturing" on:click={stopCapturing}>⏹ ESC</button>
    <button aria-label="Export to CSV" on:click={previewExport} class="export-btn" title="Press Enter">📤 Export</button>
    <button aria-label="Batch operations" on:click={toggleBatchOps} title="Batch operations">⚡</button>
    <button aria-label="Undo" on:click={undo} title="Ctrl+Z">↶</button>
    <button aria-label="Redo" on:click={redo} title="Ctrl+Y">↷</button>
    <button aria-label="Clear all selections" on:click={clearAll} class="danger">🗑️</button>
    {#if !$hasMenuHidden}
        <button aria-label="Hide additional info" on:click={hideMenu}>△</button>
    {:else}
        <button aria-label="Show additional info" on:click={showMenu}>▽</button>
    {/if}
{/if}

{#if $isDev}
    <button class="dev" aria-label="Launch dev tools" on:click={devTools}>DT</button>
    <button class="dev" aria-label="Restart the app" on:click={restartApp}>R</button>
{/if}

</div>

<style>
    .danger {
        background: rgba(231, 76, 60, 0.3) !important;
        border-color: rgba(231, 76, 60, 0.5) !important;
    }

    .danger:hover {
        background: rgba(231, 76, 60, 0.5) !important;
    }

    .export-btn {
        background: rgba(76, 175, 80, 0.3) !important;
        border-color: rgba(76, 175, 80, 0.5) !important;
        font-weight: 600;
    }

    .export-btn:hover {
        background: rgba(76, 175, 80, 0.5) !important;
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
    }
</style>