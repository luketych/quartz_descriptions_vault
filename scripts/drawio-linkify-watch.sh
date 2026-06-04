#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PID_FILE="$ROOT_DIR/.drawio-linkify-watch.pid"
LOG_FILE="$ROOT_DIR/.drawio-linkify-watch.log"
WATCHER="$ROOT_DIR/scripts/watch-drawio-linkify.mjs"

is_running() {
  [[ -f "$PID_FILE" ]] || return 1
  local pid
  pid="$(cat "$PID_FILE")"
  [[ -n "$pid" ]] && kill -0 "$pid" 2>/dev/null
}

case "${1:-status}" in
  start)
    if is_running; then
      echo "drawio link watcher already running: pid $(cat "$PID_FILE")"
      exit 0
    fi
    shift || true
    nohup node "$WATCHER" "$@" >> "$LOG_FILE" 2>&1 &
    echo $! > "$PID_FILE"
    echo "started drawio link watcher: pid $(cat "$PID_FILE")"
    echo "log: $LOG_FILE"
    ;;
  stop)
    if is_running; then
      kill "$(cat "$PID_FILE")"
      rm -f "$PID_FILE"
      echo "stopped drawio link watcher"
    else
      rm -f "$PID_FILE"
      echo "drawio link watcher is not running"
    fi
    ;;
  restart)
    "$0" stop
    shift || true
    "$0" start "$@"
    ;;
  status)
    if is_running; then
      echo "drawio link watcher running: pid $(cat "$PID_FILE")"
      echo "log: $LOG_FILE"
    else
      echo "drawio link watcher is not running"
      echo "log: $LOG_FILE"
    fi
    ;;
  log|logs)
    touch "$LOG_FILE"
    tail -f "$LOG_FILE"
    ;;
  once)
    shift || true
    node "$WATCHER" --once "$@"
    ;;
  *)
    cat <<EOF
Usage: scripts/drawio-linkify-watch.sh <command> [watcher options]

Commands:
  start      Start in background
  stop       Stop background watcher
  restart    Restart background watcher
  status     Show status
  logs       Follow log
  once       Run linkifiers once and exit

Examples:
  scripts/drawio-linkify-watch.sh start
  scripts/drawio-linkify-watch.sh once
  scripts/drawio-linkify-watch.sh start --run-on-start
EOF
    exit 1
    ;;
esac
