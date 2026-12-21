Dotfiles for Linux (Arch/CachyOS) and macOS, managed by [mise dotfiles](https://mise.jdx.dev/dotfiles.html).

This branch is a mise setup repository: mise writes it. Don't edit `home/`, `config/`, or
`.mise-history/` here; edit the live files and let mise sync them.

| Path in repo | Live path |
| --- | --- |
| `config/` | `~/.config/mise/` (tools, `[dotfiles]`, `[bootstrap.*]`) |
| `home/` | `~/` |
| `home@linux/` | `~/`, Linux only |

## Setup

```sh
sh -c "$(curl -fsLS https://raw.githubusercontent.com/danielbeans/dotfiles/refs/heads/main/setup.sh)"
```

`setup.sh` installs mise and runs `mise bootstrap --adopt`, which restores the tracked files,
connects this repo as the sync origin, and applies `~/.config/mise/config.toml`: packages,
oh-my-zsh and plugins, SSH hosts, zsh as login shell, and the history watcher service.

## Usage

The history watcher saves edits to tracked files and syncs them with this repo.

```sh
mise dot status              # tracked files, sync state, conflicts
mise dot track ~/.gitconfig  # start tracking a file (add it to [dotfiles] in config.toml to keep it declared)
mise dot sync && mise dot pull  # sync now instead of waiting for the watcher
mise dot history             # browse checkpoints; `mise dot undo` / `rollback` to restore
mise bootstrap               # apply config changes (packages, repos, ssh hosts, tools)
mise bootstrap --update      # also fast-forward oh-my-zsh and plugins
```

### Tools

```sh
mise use --global node@24 # install node 24 and set it as the global default
mise exec -- node my-script.js
```

### SSH hosts

Declare hosts in `~/.config/mise/config.toml`; they sync like any other edit. This repo is
public, so anything declared here is too.

```toml
[bootstrap.ssh.config.myserver]
hostname = "203.0.113.10"
user = "daniel"
```

`mise bootstrap ssh apply` writes them between markers in `~/.ssh/config`; lines outside the
markers stay as they are. Supported keys: `hostname`, `user`, `port`, `identity_agent`,
`identity_file`, `identities_only`, `os`.

## Testing

```sh
docker run -it archlinux bash -c "
  pacman -Syu --noconfirm sudo curl git openssh;
  useradd -m -G wheel testuser;
  echo '%wheel ALL=(ALL) NOPASSWD: ALL' > /etc/sudoers.d/wheel;
  su - testuser
"
```
