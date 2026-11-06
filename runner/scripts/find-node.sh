# The Node binary Threadbear's scripts run. Sourced by each of them (bash),
# it sets NODE: THREADBEAR_NODE if that's set; else the newest Node 24 or
# later under nvm; else `node` on PATH if it's 24 or later; else nothing,
# and the script says so. Each script used to pin one nvm version
# (v24.22.1), which broke them all once nvm had moved on (Yuriy, 6 Nov).
threadbear_node() {
  if [ -n "${THREADBEAR_NODE:-}" ]; then printf '%s' "$THREADBEAR_NODE"; return 0; fi
  local dir version best="" best_version="" onpath
  for dir in "$HOME"/.nvm/versions/node/v*; do
    version="${dir##*/v}"
    { [ -x "$dir/bin/node" ] && [ "${version%%.*}" -ge 24 ]; } 2>/dev/null || continue
    if [ -z "$best" ] || [ "$(printf '%s\n%s\n' "$best_version" "$version" | sort -V | tail -1)" = "$version" ]; then
      best="$dir/bin/node"
      best_version="$version"
    fi
  done
  if [ -n "$best" ]; then printf '%s' "$best"; return 0; fi
  onpath="$(command -v node 2>/dev/null)" || return 0
  version="$("$onpath" -v 2>/dev/null)" || return 0
  version="${version#v}"
  { [ "${version%%.*}" -ge 24 ]; } 2>/dev/null && printf '%s' "$onpath"
  return 0
}
NODE="$(threadbear_node)"
