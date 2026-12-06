# retro-console

A [SvelteKit](https://svelte.dev/docs/kit) 3 app written in TypeScript, using [Bun](https://bun.com) as the runtime, test runner and build tool.

## Requirements

- [Bun](https://bun.com) 1.4 or newer (required by `@sveltejs/adapter-bun`)

## Setup

```sh
bun install
```

## Developing

Start the development server:

```sh
bun run dev

# or start the server and open the app in a new browser tab
bun run dev -- --open
```

## Game library

The library is the `roms/` folder, read fresh on every page load. There is no database and no upload: copy files in.

```
roms/
  snes/
    Cloudbound.sfc
    Cloudbound.png   <- optional cover: same name, .png/.jpg/.webp
  gb/
    Meadow Signal.gb
```

- Each folder is a console and must be one of the ids in `src/lib/library.ts` (`nes`, `snes`, `gb`, `gba`, `n64`, `megadrive`, `genesis`, `ps1`, `atari`). Other folders are ignored.
- Every non-hidden, non-image file in a console folder is a game. The title is the file name without its extension.
- Set `ROMS_DIR` to read from another location (default `./roms`). `roms/` is git-ignored.

## Testing

Tests use `bun test` and live next to the code as `*.test.ts` files:

```sh
bun run test
```

## Checking

Type-check the Svelte and TypeScript sources with `svelte-check`:

```sh
bun run check

# or re-check on every change
bun run check:watch
```

## Building

Create a production build. It is written to `build/` as a standalone Bun server:

```sh
bun run build
```

Start the production server:

```sh
bun run start
```

The server listens on port `3000` by default. Set `PORT` and `HOST` to change it. See the [Bun adapter docs](https://svelte.dev/docs/kit/adapter-bun) for the other runtime options.

You can preview the production build with `bun run preview`.

## Adding features

Add features to your project with `sv add`:

```sh
bunx sv add
```

For example, to add Tailwind CSS:

```sh
bunx sv add tailwindcss
```
