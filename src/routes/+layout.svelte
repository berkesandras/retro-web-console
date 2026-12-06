<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import { asset } from '$app/paths';
	import type { LayoutProps } from './$types';
	import './app.css';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<link rel="stylesheet" href={asset('fonts/fonts.css')} />
</svelte:head>

{@render children()}
