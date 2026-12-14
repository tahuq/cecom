# cecom

A tiny TypeScript checker: collision scan for UUIDs and IDs, readable in one sitting.

Collision scan checks for UUIDs and IDs (typescript, single file, no dependencies)

## Documentation

- [Usage](./USAGE.md)
- [Design](./DESIGN.md)

## Setup

```sh
npm install github:tahuq/cecom
```

Zero dependencies; requires Node 20 or newer.

## Quick start

```sh
npx cecom sample.uuid
```

From code:

```ts
import { run } from "./index";

process.exitCode = run(["--stop", "sample.uuid"]);
```

Returns 0 if nothing was found, 1 if any check failed, 2 if the input could not be read.

## Command-line options

| Option | Effect |
|---|---|
| `--from-stdin` | take input on standard input |
| `--json` | emit a JSON array of findings |
| `--stop` | halt after the first failing check |
| `--first N` | check only the first N identifiers |
| `--apply` | write fixes to a new file |

## The problem

Edge cases drive this project. Example one: uppercase and lowercase hex forms denote the same UUID. Example two: byte order of UUIDs differs in some Microsoft formats.

## Checks

- UUID version 7 is time-ordered, version 4 is random.
- The nil UUID (all zeros) often slips through validation.
- Some systems store UUIDs with braces or without hyphens.

## Common questions

**CI friendly?**
Yes; exit status plus optional JSON.

**Large inputs?**
It reads identifiers incrementally, so memory use stays low.


## Reporting issues

Please paste the exact input; most bugs are edge cases.

## Reference

Uppercase and lowercase hex forms denote the same UUID. Byte order of UUIDs differs in some Microsoft formats. UUID version 7 is time-ordered, version 4 is random. The nil UUID (all zeros) often slips through validation. Some systems store UUIDs with braces or without hyphens. ULIDs use Crockford base32 and sort lexically by time.

## Example run

```
[WARN] cecom identifier=1 uppercase and lowercase hex forms denote the same UUID
[FIXABLE] cecom identifier=2 byte order of UUIDs differs in some Microsoft formats
[WARN] cecom identifier=3 UUID version 7 is time-ordered, version 4 is random
[FIXABLE] cecom identifier=4 the nil UUID (all zeros) often slips through validation
[OK] cecom identifier=5 some systems store UUIDs with braces or without hyphens
[WARN] cecom identifier=6 ULIDs use Crockford base32 and sort lexically by time
[WARN] cecom identifier=7 uppercase and lowercase hex forms denote the same UUID
[WARN] cecom identifier=8 byte order of UUIDs differs in some Microsoft formats
```

## How it is tested

Tests run every check against small inputs and compare the result with a golden file. Regressions get a new golden file.

## Principles

Fails closed; options open it up. Everything is a command-line option. Stable ordering of results.

## Releases

- 0.1.0 published as a GitHub release.
