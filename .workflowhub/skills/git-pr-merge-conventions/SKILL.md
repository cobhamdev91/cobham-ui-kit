---
name: Git PR Merge Conventions
description: "Always create real merge commits (--merge) when merging pull requests into main so branch topology is preserved, unless the user explicitly asks to squash or rebase."
kind: rule
trigger: always_on
---

# Git PR Merge Conventions

Apply these rules whenever merging pull requests or integrating feature branches for the user.

## 1. Preserve Branch Merge Topology (`--merge`)

- When merging a Pull Request into `main` (or another base branch) via `gh pr merge` or GitHub, **always use `--merge`** (`Create a merge commit`) so the repository keeps a two-parent merge commit ("cầu nối nhánh") showing the feature branch history.
- **Never** use `--squash` or `--rebase` unless the user explicitly requests squash or linear history for that specific PR.
- If a repository's GitHub settings block merge commits (e.g., only squash/rebase allowed), **stop and ask the user** before falling back to `--squash` or `--rebase` — never switch merge strategies silently.

## 2. Pre-Merge Verification

- Before running `gh pr merge`, verify CI/local checks on the branch have passed and confirm the PR's base branch matches the intended target (typically `main`).
- Never pass `--admin` or bypass branch protections without explicit user approval.

## 3. Post-Merge Local Sync & Cleanup

- After merging remotely, update local `main` from `origin/main` (e.g., `git fetch origin && git merge --ff-only origin/main`) and inspect `git log --graph --oneline -n 5` to confirm the merge commit is present on `main`.
- Only remove the local feature branch (`git branch -d` instead of `-D` when possible), remote branch (`--delete-branch`), and temporary worktree (`git worktree remove` + `git worktree prune`) after verifying `origin/main` contains the merged work.
