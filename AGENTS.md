<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

# Project rules
- Game state lives in `src/game/store.ts` (localStorage for guests, merged and synced to `profiles.save_data` when signed in) — guests play without an account.
- Game content (topics, classes, items, bosses) lives in `src/game/data.ts`; question generators in `src/game/questions.ts` — add content there, not in routes.
- Duels use Realtime broadcast/presence channels only (no table) — no persistence needed for live races.
- All sound is synthesized in `src/game/audio.ts` with Web Audio — no audio files to ship.
