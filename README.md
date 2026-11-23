# MathQuest 3

Build MathQuest 3 based on the attached MathQuest 2 project:

1. RPG & Combat Overhaul:
- Hero classes (Alge-Mage, Geo-Knight, Speed Rogue) with unique abilities and ultimates charged by answer streaks.
- Gold currency, item & gear shop (weapons, shields, wizard hats, companion pets with passive buffs), and equipment inventory.
- Adventure Mode boss battles with multi-phase rage mechanics, animated sprites, and health bars.

2. Audio & Visual Juice:
- Web Audio synthesizer sound effects (ascending combo chimes, hit impacts, red-health heartbeat, victory fanfares) and background music toggles.
- Screen shake on big hits, particle effects, and floating damage numbers with critical hits.

3. Richer Math & Scratchpad:
- Slide-out neon scratchpad canvas so players can write and sketch calculations on-screen.
- Visual and interactive math challenges (coordinate grids, clock faces, fraction slices) alongside the 30 existing math topics and arcade mini-games (Grand Prix, Meteor Shower, Bubble Pop).
- Step-by-step visual hints when a player gets stuck.

4. Modern UI & Mobile-First Design:
- High-polish, playful fantasy RPG interface with smooth transitions, responsive layouts, sound toggles, and dark/light themes.

5. Cloud Backend & Replit Migration:
- Replace the external Replit server and database with Lovable Cloud (PostgreSQL database for profiles, game stats, and global leaderboards).
- Authentication supporting both Guest play and Google sign-in without needing Replit or paid hosting.

6. Non-Event Real-Time Multiplayer:
- 1v1 Math Duels mode available anytime: create or join a duel room with a code or quick-match to race head-to-head in real time.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://mathquest3.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/fac75a79-fa91-47f2-b6b6-3b0b1b5912ea).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
