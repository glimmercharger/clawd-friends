# Installing clawd-friends (instructions for Claude)

This repository is a Claude Code mod (a plugin with a hooks module). It replaces the Clawd in the welcome banner with a random cute one and adds a `/clawd` command. The person has asked you to install it for them.

## Steps

1. Check Claude Code is available: `claude --version`.
2. Install it for the user scope, so it loads in every session. If this repository is already cloned on the machine, install from that folder:

   ```sh
   claude plugin install clawd-friends --marketplace <absolute path to this repository>
   ```

   Otherwise install straight from GitHub:

   ```sh
   claude plugin install clawd-friends --marketplace glimmercharger/clawd-friends
   ```

   If Claude Code asks to add the `will-mods` marketplace, that's this repository. Say yes.
3. Check it installed: `claude plugin list` should show `clawd-friends@will-mods` as enabled.
4. Tell the person:
   - It shows up when they start a new Claude Code session, or after `/clear`. The banner already on screen won't change.
   - Clicking the Clawd, or typing `/clawd`, swaps it for another one with a wiggle and sparkle animation.
   - It also loads in the desktop app's Code tab. There is no welcome banner there, so the Clawd sits beside the message box, when the window is wide enough to leave room next to it.
   - `/clawd help` lists the commands and the settings, which live in `/config` under clawd-friends.
   - `claude plugin disable clawd-friends@will-mods` turns it off; `claude plugin uninstall clawd-friends@will-mods` removes it.
   - Claude Code warns that a hook "may approve or rewrite every tool call". It says that for any plugin with code it can't inspect. This mod only draws the Clawd (in the welcome banner and beside the prompt), registers `/clawd` and, if auto-change is on, runs a timer to swap it. At the start of a session it also reads this repository's `plugin.json` from GitHub to see if a newer version is out, and if so runs `claude plugin marketplace update will-mods` and `claude plugin update clawd-friends@will-mods` to update itself (the Auto-update setting in `/config` turns that off). It doesn't touch tool calls.

## Updating

If it's already installed and the person wants the latest version:

```sh
claude plugin marketplace update will-mods
claude plugin update clawd-friends@will-mods
```

Then tell them to restart Claude Code.

## If something goes wrong

- `Plugin "clawd-friends" not found in marketplace`: the path or repository name is wrong; check it points at the folder holding `.claude-plugin/marketplace.json`.
- To check the mod itself: `claude plugin validate <path to this repository>`, and `claude plugin test <path to this repository>` to check the Clawd beside the prompt draws in the terminal and the desktop app.
- Don't edit the person's settings files by hand to install it; use the `claude plugin` commands above.
