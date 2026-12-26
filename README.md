# clawd-friends

A Claude Code mod that swaps the Clawd in the welcome banner for a random cute one each session, and puts one beside the prompt too so it stays in view. Click either Clawd (or type `/clawd`) and it wiggles, sparkles and turns into another one.

![All the Clawds in colour](assets/clawds.png)

All the Clawds were drawn by me. Thanks to Freddie ([hippogriff101](https://github.com/hippogriff101)) for adding the Clawd beside the prompt, the auto-change settings and `/clawd help`.

<details>
<summary><b>Pride Clawds</b></summary>

<br>

![The pride flag Clawds](assets/pride-clawds.png)

There are 11 Clawds in pride flag colours: MLM, bisexual, lesbian, demiboy, demigirl, trans, non-binary, pan, ace, aro and genderfluid. They're off to start with. To get yours, open `/config`, find clawd-friends and pick it under **Your flag**. With **Mix in the other Clawds** off you always get your flag Clawd; turn it on to go through all the other Clawds and your flag (no other flags).

</details>

## Install

In Claude Code:

```
/plugin install clawd-friends --marketplace glimmercharger/clawd-friends
```

Or from a shell:

```sh
claude plugin install clawd-friends --marketplace glimmercharger/clawd-friends
```

Then start a new session. To install from a local copy, `git clone` this repo and use its path instead of `glimmercharger/clawd-friends`. Claude can also install it for you using [CLAUDE.md](CLAUDE.md).

## Using it

- Click the Clawd in the banner, or the one beside the prompt, or type `/clawd` to swap it.
- `/clawd help` lists the commands and settings.
- It works in the terminal and in the desktop app's Code tab. The desktop app has no welcome banner, so there you get the Clawd beside the message box (when the window is wide enough to have room next to it).
- It updates itself when a new version is out.

## Settings

In `/config` under clawd-friends:

- **Auto-change** (off) and **Auto-change every** (5 minutes): swap the Clawd on a timer. Pick **Custom** and set **Custom auto-change minutes** for your own time.
- **Clawd beside the prompt** (on): show one next to the prompt too.
- **Keep both Clawds the same** (on): turn off to let the banner and prompt Clawds change separately.
- **Your flag** (None): pick a pride flag (MLM, bisexual, lesbian, demiboy, demigirl, trans, non-binary, pan, ace, aro or genderfluid) to get a Clawd in its colours.
- **Mix in the other Clawds** (off): with a flag picked, off keeps your flag Clawd; on goes through all the other Clawds and your flag.
- **Auto-update** (on): install new versions by itself.

## Turning it off

```sh
claude plugin disable clawd-friends@will-mods    # off, but still installed
claude plugin uninstall clawd-friends@will-mods  # gone
```

## Releasing an update

1. Change the mod, usually the art in `hooks/register.tsx`. `claude plugin test .` checks every Clawd still draws in the terminal and the desktop app.
2. Run:

   ```sh
   ./scripts/release.sh "What changed"
   ```

   It bumps the version, checks the mod, commits and pushes. Add `minor` or `major` after the message for a bigger version jump.
3. Everyone else gets it by itself the next time they start Claude Code.
