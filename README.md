# clawd-friends

A Claude Code mod that swaps the Clawd in the welcome banner for a random cute one every time you start a session. Click the Clawd (or type `/clawd`) and it wiggles, bursts into gold sparkles and turns into a different one. The banner's version, model and folder lines stay right next to it.

Each Clawd is drawn the same way as the built-in one: small block characters, about 9 columns wide, in colour.

All the Clawds were drawn by me.

Thanks to Freddie ([hippogriff101](https://github.com/hippogriff101)) for adding the Clawd beside the prompt, the auto-change settings and `/clawd help`.

![All the Clawds in colour](assets/clawds.png)

## The Clawds

Here they are as plain text (in the banner they're coloured: orange Clawd, red Santa hat, pink pool ring on blue water, gold crown and so on).

### Classic Clawd

```
 ▐▛███▜▌
▀▜█████▛▀
  ▘▘ ▝▝
```

### Santa Clawd

```
   ▄██▀
 ▐█████▌
 ▐▙███▟▌
▝▜█████▛▘
  ▘▘ ▝▝
```

### Rainbow Clawd

```
 ▐▛███▜▌
▀▜█████▛▀
  ▘▘ ▝▝
```

### Coffee Clawd

```
 ▐▛███▜▌▚
▝▜█████▛█
  ▘▘ ▝▝
```

### Sleepy Clawd

```
       zZ
 ▐─███─▌
▝▜█████▛▘
  ▘▘ ▝▝
```

### Pool Clawd

```
 ▐▛███▜▌
▐███████▌
█████████
```

### Party Clawd

```
   ▄█▄
 ▐▛███▜▌
▝▜█████▛▘
  ▘▘ ▝▝
```

### King Clawd

```
 ▐█████▌
 ▐▛███▜▌
▝▜█████▛▘
  ▘▘ ▝▝
```

### Cosy Clawd

```
 ▐▛███▜▌
▝███████▘
  ▘▘ ▝▝
```

### Alien Clawd

```
  ▐   ▌
 ▐▛███▜▌
▀▜█████▛▀
  ▘▘ ▝▝
```

### Wizard Clawd

```
   ▗█▖ ▝
  ▄███▄
 ▐▛███▜▌
▝▜█████▛▘
  ▘▘ ▝▝
```

## Install

You need Claude Code. Pick one of these.

**From inside Claude Code** (type this at the prompt):

```
/plugin install clawd-friends --marketplace glimmercharger/clawd-friends
```

Answer `y` to add the marketplace, then pick the user scope so it works in every session.

**From a shell:**

```sh
claude plugin install clawd-friends --marketplace glimmercharger/clawd-friends
```

**Manually, from a copy on your computer:**

```sh
git clone https://github.com/glimmercharger/clawd-friends.git ~/claude-mods/clawd-friends
claude plugin install clawd-friends --marketplace ~/claude-mods/clawd-friends
```

**Just try it once, without installing:**

```sh
claude --plugin-dir ~/claude-mods/clawd-friends
```

Then start a new Claude Code session (or type `/clear`). The banner printed before the install won't change.

**Giving it to Claude:** point Claude Code at this repo and ask it to install the mod; [CLAUDE.md](CLAUDE.md) has the steps for it.

## Using it

- A random Clawd shows up in the banner each session.
- Click the Clawd, or type `/clawd`, to swap it for another one with a little animation. Clicking needs a terminal that passes mouse clicks to Claude Code; `/clawd` always works.
- `/clawd help` lists the commands and settings.
- The same Clawd also sits to the right of the prompt, so it's still there once the banner has scrolled away in a long thread. This one shows in Claude Code's fullscreen layout and the desktop app's Code tab. Click it, or the banner one, to swap both.

## Settings

Type `/config` in Claude Code and look for clawd-friends:

- **Auto-change**: swap the Clawd for another one by itself. Off to start with.
- **Auto-change every**: how often, from 1 minute to 1 hour (5 minutes to start with).
- **Clawd beside the prompt**: turn the one next to the prompt on or off.
- **Keep both Clawds the same**: on to start with, so the banner Clawd and the prompt Clawd match and change together. Turn it off and each one shows its own Clawd and only changes when you click that one (`/clawd` and auto-change still change both).
- **Auto-update**: update clawd-friends by itself when a new version is out. On to start with.

## Getting updates

From v0.2.3 on, the mod updates itself: when a session starts it checks GitHub, and if there's a new version it runs the two update commands below for you and pops up a message to restart Claude Code. Turn **Auto-update** off in `/config` if you'd rather do it yourself; it then just tells you a new version is out. (Versions from v0.1.15 to v0.2.2 only show the message.) To update by hand:

```sh
claude plugin marketplace update will-mods
claude plugin update clawd-friends@will-mods
```

Then restart Claude Code. (Inside Claude Code, `/plugin` can do the same from its menu.)

## Turning it off

```sh
claude plugin disable clawd-friends@will-mods    # off, but still installed
claude plugin uninstall clawd-friends@will-mods  # gone
```

## Releasing an update (for the maintainer)

1. Change the mod, usually the art in `hooks/register.tsx`.
2. Run:

   ```sh
   ./scripts/release.sh "What changed"
   ```

   It bumps the version (Claude Code only offers an update when the version goes up), redraws the art in this README, checks the mod, commits, pushes, and updates the copy on your computer. Add `minor` or `major` after the message for a bigger version jump.
3. Anyone else gets it with the two commands under "Getting updates".

## Notes

- macOS Terminal leaves a thin gap between lines that block characters don't reach. The mod draws every solid part of a Clawd as a filled background (with the holes cut out in your terminal's background colour), so the Clawds come out solid. Only small bits like feet stay as plain characters.
- The art lives in `hooks/register.tsx`. Each Clawd is a grid of pixels where every 2x2 block becomes one character, so a colour can only change on a whole character.
