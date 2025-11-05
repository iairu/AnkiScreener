<script>
    import { createSelection, updateLastSelection, removeLastSelection, shots, groups, isQAmode, undo, redo, toggleHelp, updateStatistics, saveWorkspace, autoSaveEnabled } from "../store";
    import { exportSelections } from "../controller";
    import { onDestroy } from 'svelte';

    let isSelecting = false;
    let isGroup = false;
    let autoSaveInterval;

    // Auto-save every 30 seconds
    if (typeof window !== 'undefined') {
        autoSaveInterval = setInterval(() => {
            let enabled;
            autoSaveEnabled.subscribe(e => enabled = e)();
            if (enabled) {
                saveWorkspace();
            }
        }, 30000);
    }

    onDestroy(() => {
        if (autoSaveInterval) {
            clearInterval(autoSaveInterval);
        }
    });

    function startSelecting(e) {
        isSelecting = true;
        isGroup = e.button == 2 ? true : false;
        createSelection(isGroup, e.x, e.x, e.y, e.y);
    }
    function continueSelecting(e) {
        if (isSelecting) {
            updateLastSelection(isGroup, e.x, e.y);
        }
    }
    function stopSelecting(e) {
        isSelecting = false;
        updateStatistics(); // Update stats after selection

        // Auto-save after selection
        let enabled;
        autoSaveEnabled.subscribe(e => enabled = e)();
        if (enabled) {
            saveWorkspace();
        }
    }

    function handleLocalKeybinds(e) {
        if (["BUTTON", "INPUT"].includes(e.target.nodeName)) return;

        // Handle Ctrl+Z (Undo) and Ctrl+Y (Redo)
        if (e.ctrlKey || e.metaKey) {
            if (e.key === 'z' || e.key === 'Z') {
                e.preventDefault();
                undo();
                return;
            }
            if (e.key === 'y' || e.key === 'Y') {
                e.preventDefault();
                redo();
                return;
            }
        }

        // Handle F1 (Help)
        if (e.key === 'F1') {
            e.preventDefault();
            toggleHelp();
            return;
        }

        switch(e.key) {
            case "Enter": exportSelections(); break;
            case "x": removeLastSelection(false); updateStatistics(); break;
            case "X": removeLastSelection(false); updateStatistics(); break;
            case "c": removeLastSelection(true); updateStatistics(); break;
            case "C": removeLastSelection(true); updateStatistics(); break;
            default: break;
        }
    }
</script>

<svelte:window 
    on:keyup={handleLocalKeybinds}
/>

<selections 
    on:mousedown={startSelecting}
    on:mousemove={continueSelecting}
    on:mouseup={stopSelecting}
>
    <shots>
        {#each $shots as s, index}
            <shot style={
                    "width:" + ((s.x2 - s.x1 > 0) ? s.x2 - s.x1 : 0) + "px;"
                + " height:" + ((s.y2 - s.y1 > 0) ? s.y2 - s.y1 : 0) + "px;"
                + " left: "  + s.x1 + "px;"
                + " top:"    + s.y1 + "px;"
            }>
                <label for="shot">{index + 1}</label>
            </shot>
        {/each}
    </shots>

    <groups class:qa={$isQAmode}>
        {#each $groups as s, index}
            <group style={
                    "width:" + ((s.x2 - s.x1 > 0) ? s.x2 - s.x1 : 0) + "px;"
                + " height:" + ((s.y2 - s.y1 > 0) ? s.y2 - s.y1 : 0) + "px;"
                + " left: "  + s.x1 + "px;"
                + " top:"    + s.y1 + "px;"
            }>
                <label for="group">{index + 1}</label>
            </group>
        {/each}
    </groups>

</selections>