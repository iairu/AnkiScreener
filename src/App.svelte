<script>
	import { isCapturing, hasMenuHidden, isScreenshotting, isQAmode, updateStatistics, currentTheme, themes, zoomLevel } from './store.js';
	import { registerGlobalKeybinds, unregisterGlobalKeybinds } from './controller.js';
	import { onMount } from 'svelte';

	import Top from './menu/Top.svelte';
	import QA from './menu/QA.svelte';
	import Groups from './menu/Groups.svelte';
	import Tags from './menu/Tags.svelte';
	import Keybinds from './menu/Keybinds.svelte';
	import Stats from './menu/Stats.svelte';
	import Templates from './menu/Templates.svelte';
	import ZoomControls from './menu/ZoomControls.svelte';
	import Help from './menu/Help.svelte';
	import Settings from './menu/Settings.svelte';
	import BatchOps from './menu/BatchOps.svelte';
	import ExportPreview from './menu/ExportPreview.svelte';

	import Selections from './canvas/Selections.svelte';
	import Screenshot from './canvas/Screenshot.svelte';

	import Notify from './other/Notify.svelte';

	// Reactive theme
	$: theme = themes[$currentTheme];
	$: {
		if (typeof document !== 'undefined' && theme) {
			document.documentElement.style.setProperty('--theme-gradient', theme.gradient);
			document.documentElement.style.setProperty('--theme-primary', theme.primary);
			document.documentElement.style.setProperty('--theme-secondary', theme.secondary);
		}
	}

	onMount(()=>{
		registerGlobalKeybinds();
		updateStatistics(); // Initialize stats
		return ()=>{
			unregisterGlobalKeybinds();
		};
	});
</script>

<style lang="scss" global>
	@import "App.scss";
</style>

{#if !$isScreenshotting}
	<menu>
		<Top />
		{#if $isCapturing && !$hasMenuHidden}
		<div class="capturing">
			{#if $isQAmode}
			<QA />
			{:else}
			<Groups />
			{/if}
			<Tags />
			<Templates />
			<Stats />
			<ZoomControls />
			<Keybinds />
		</div>
		{/if}
	</menu>

	{#if $isCapturing}
		<Selections />
	{/if}

	<Notify />
	<Help />
	<Settings />
	<BatchOps />
	<ExportPreview />
{/if}

{#if $isCapturing}
	<div class="screenshot-container" style="transform: scale({$zoomLevel}); transform-origin: top left;">
		<Screenshot />
	</div>
{/if}
