# Mac mini workspaces

Orca connects over SSH on port 22 and creates linked worktrees from
`~/orca/repos/caelinsutch` on a persistent Mac. Workspaces share the macOS
account, credentials, ports and disk. Use this host only for trusted code.

1. Enable Remote Login for the account on the Mini. Confirm the host key
   fingerprint from the Mini before accepting it on the desktop. Verify
   `ssh -o BatchMode=yes user@hostname whoami` succeeds over Tailscale.
2. On the Mini, install Git, Node 24, Bun 1.3.1, Orca and your coding agent.
   Sign in there (for Codex, run `codex login --device-auth`). Configure
   GitHub access with `gh auth login` and `gh auth setup-git`, or set up
   GitHub SSH access. The first clone uses HTTPS if gh is signed in,
   otherwise SSH. The desktop needs Node and SSH.
3. On the desktop, put a single `user@hostname` line in
   `~/.config/orca/caelinsutch-host` or set `WORKSPACE_SSH_TARGET` in
   Orca's environment. The environment variable takes precedence.
4. Run `orca vm recipe doctor mac-mini --json` from the repo. With approval,
   add `--provision` to exercise the connection and prepare the clone.
   Once the primary checkout contains orca.yaml, select Mac mini (SSH)
   in Run on. In a remote worktree run `orca vm env doctor --run-setup --json`.

The disabled destroy warning is expected. The recipe fetches origin without
resetting branches and leaves the shared clone and host running.
