# Updating this fork

Use [Bringing in Mike’s updates](bringing-in-updates.md) for the merge procedure. This policy records the choices for Yuriy’s fork so they do not have to be made again for each release.

## Approval and merge

- Review the signed release reported by `tb updates` and record the exact commit. Compare both histories and preview conflicts without checking out or running release code. Review the change in permissions, data handling, and external commands as well as the visible features.
- Once the release is approved for merging, merge that commit in the thread’s worktree and keep both parents. Reuse upstream fixes when they preserve our behavior. Follow this policy to settle routine conflicts without asking about each one.
- Run `./check.sh --all` and the fork checks below. Report any unresolved behavior, failed checks, or new setup steps. An approval to prepare a merge leaves the decision to land with Yuriy. Installing the runner or backend, switching desktop apps, and pushing the fork each require their own authorization.

## Where custom behavior belongs

1. **Use supported settings first.** Keep the new-thread default at Auto through `defaults.permissionMode` on this install. Set it explicitly in this install’s `runner.json` before the first activation that uses that setting. Preserve the choice to install each runner and backend update and to restart the Mac app onto its staged build. Keep the existing cadence for prompts about Mike’s releases.
2. **Use patches and hooks for project and machine workflows.** Fleet, Away, and NEOCRM already use `~/.threadbear/patches/`. Keep those independent of this checkout and put shared project workflows in the project’s own patches. Use the documented patch contract for chips, panels, worktree setup, and notifications. Review changed code before renewing its trust. Keep any existing folder exception scoped to its explicitly configured checkout and verified worktrees, and honor upstream holds on moved worktrees.
3. **Keep a small core change for behavior that needs the runner or app to enforce it.** Manual updates and standalone Codex recognition and updates fall here. Keep each change near its existing entry point with focused tests. If upstream exposes a setting or equivalent behavior, use it and remove the duplicate implementation. Fleet Listen currently uses a custom environment flag. When the hook itself can recognize a Threadbear-managed session through `THREADBEAR_THREAD_ID`, move that check there. Favor an upstreamable, opt-in setting over a new plugin loader or a hook with blanket access to approval and update internals.

Away is currently a local Claude permission hook plus a patch that exposes its state and controls. Runner-owned approval cards are a separate path. Extending Away to cover them would need a tested runner integration and an explicit choice about which approvals it can refuse. Treat that as its own change. The new desktop app also has a separate update path. Verify its manual update controls and the fork’s patch workflows before switching to it.

## Fork checks for each release

- A runner or backend update waits for installation of the commit shown, and a staged Mac app waits for the user to restart or quit. Check the owner-only update action and a change to `main` after approval. In manual mode an update failure is reported for the user to inspect before any repair is landed.
- A new thread with no explicit mode starts on Auto on this install. Check the composer, command line, and schedules. Keep explicit mode choices and upstream’s remembered composer choice.
- The standalone Codex binary reports its version and can use `codex update` under the selected CLI update policy. Other manually configured binaries retain upstream’s behavior.
- Check that Fleet Listen stays off inside threads, that Fleet, Away, and NEOCRM still load, and that NEOCRM’s scheduled checks use the intended scripts and trust scope. Use local fixtures or read-only probes when checking these workflows. A check needs a separate go-ahead if it would change project or account data.
- Confirm that the shared build fixes still work, including Node selection, SwiftPM without a Keychain prompt, and pasting an image in both the composer and an answer box.
- Use a Rust toolchain supported by the release when checking the desktop app. If the Mac’s default is too old, select a separate toolchain for the check and keep the Mac’s default in place.
