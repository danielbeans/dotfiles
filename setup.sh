#!/bin/sh
# Bootstrap a Linux or macOS machine from this repository.
set -e

# Install mise to ~/.local/bin
curl -fsSL https://mise.run | sh

# Restore tracked dotfiles, connect this repo as the sync origin, then apply
# packages, repos, ssh hosts, login shell, and the history watcher.
~/.local/bin/mise bootstrap --adopt git@github.com:danielbeans/dotfiles.git

exec zsh
