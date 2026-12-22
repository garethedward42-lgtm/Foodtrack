# NexDJ

Four-deck Windows DJ workstation prototype.

## Current prototype
- Four visible animated virtual vinyl decks.
- Four-channel mixer UI, master level and crossfader.
- Load local audio files and play them through Web Audio.
- Per-deck pitch, gain, cue and basic loop prototype.
- Electron Windows packaging (NSIS installer and portable build).

## Build
Requires Node.js 22+.
`npm install`
`npm start`
`npm run dist`

A Windows installer build is also configured in GitHub Actions. Download the `NexDJ-Windows-Installers` artifact from the successful workflow run.

## Known limitations
Spotify is not embedded in this standalone app; streaming integration requires a supported, licensed route and is not claimed as working. Hercules Jogvision hardware mapping and DJ-grade audio routing are not implemented yet. The current build is an early local-audio prototype, not a finished professional DJ system.
