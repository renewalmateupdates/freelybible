/**
 * Moving between pages loads small files ahead of the click. Built on Windows, Next.js writes
 * them into folders (__next.read/__PAGE__.txt) but asks for them with dots
 * (__next.read.__PAGE__.txt), so every one is missing and each move is a full page load.
 * This gives them the names a build on Linux gives. There it finds nothing to do.
 */
import { existsSync, readdirSync, renameSync, rmdirSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const folders = (dir) => readdirSync(dir, { withFileTypes: true })

/** Moves every file under `dir` up into `to`, its folders joined by dots, and takes the empty folders away. */
function lift(dir, to, name) {
  let moved = 0
  for (const entry of folders(dir)) {
    const from = join(dir, entry.name), dotted = `${name}.${entry.name}`
    if (entry.isDirectory()) { moved += lift(from, to, dotted); continue }
    if (existsSync(join(to, dotted))) throw new Error(`${join(to, dotted)} is there already`)
    renameSync(from, join(to, dotted))
    moved++
  }
  rmdirSync(dir)
  return moved
}

export function nameSegments(dir) {
  let moved = 0
  for (const entry of folders(dir)) {
    if (!entry.isDirectory()) continue
    moved += entry.name.startsWith('__next.') ? lift(join(dir, entry.name), dir, entry.name) : nameSegments(join(dir, entry.name))
  }
  return moved
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const moved = nameSegments('out')
  if (moved) console.log(`Named ${moved} preload files the way a Linux build does.`)
}
