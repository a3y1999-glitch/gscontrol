"""A small, dependency-free smart-home device controller simulator."""

from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


STORAGE_DIR = Path("storage")
STATE_FILE = STORAGE_DIR / "state.json"
HISTORY_FILE = STORAGE_DIR / "history.json"
DEFAULT_DEVICES: dict[str, Any] = {
    "living-room-light": "off",
    "bedroom-light": "off",
    "thermostat": 22,
    "garage-door": "closed",
}


def load_json(path: Path, default: Any) -> Any:
    """Read JSON data, returning a copy-friendly default on the first run."""
    if not path.exists():
        return default
    with path.open("r", encoding="utf-8") as file:
        return json.load(file)


def save_json(path: Path, value: Any) -> None:
    """Persist a JSON value using a human-readable format."""
    STORAGE_DIR.mkdir(exist_ok=True)
    with path.open("w", encoding="utf-8") as file:
        json.dump(value, file, ensure_ascii=False, indent=2)
        file.write("\n")


def load_devices() -> dict[str, Any]:
    return load_json(STATE_FILE, DEFAULT_DEVICES.copy())


def add_history(device: str, previous: Any, current: Any) -> None:
    history = load_json(HISTORY_FILE, [])
    history.append(
        {
            "at": datetime.now(timezone.utc).isoformat(),
            "device": device,
            "from": previous,
            "to": current,
        }
    )
    save_json(HISTORY_FILE, history[-20:])


def parse_value(raw_value: str) -> Any:
    """Convert simple values to booleans/numbers while preserving text values."""
    normalized = raw_value.strip().lower()
    if normalized in {"on", "off", "open", "closed"}:
        return normalized
    try:
        return int(raw_value)
    except ValueError:
        return raw_value.strip()


def command_list(_: argparse.Namespace) -> None:
    devices = load_devices()
    print("Device                 State")
    print("---------------------  --------")
    for name, state in sorted(devices.items()):
        print(f"{name:<21}  {state}")


def command_set(args: argparse.Namespace) -> None:
    devices = load_devices()
    if args.device not in devices:
        known_devices = ", ".join(sorted(devices))
        raise SystemExit(f"Unknown device '{args.device}'. Known devices: {known_devices}")

    previous = devices[args.device]
    current = parse_value(args.value)
    devices[args.device] = current
    save_json(STATE_FILE, devices)
    add_history(args.device, previous, current)
    print(f"Updated {args.device}: {previous} -> {current}")


def command_history(_: argparse.Namespace) -> None:
    history = load_json(HISTORY_FILE, [])
    if not history:
        print("No device changes recorded yet.")
        return
    for event in history:
        print(f"{event['at']}  {event['device']}: {event['from']} -> {event['to']}")


def command_reset(_: argparse.Namespace) -> None:
    save_json(STATE_FILE, DEFAULT_DEVICES.copy())
    save_json(HISTORY_FILE, [])
    print("Restored the initial device state.")


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Manage sample smart-home devices.")
    commands = parser.add_subparsers(dest="command", required=True)

    list_parser = commands.add_parser("list", help="Show device states")
    list_parser.set_defaults(handler=command_list)

    set_parser = commands.add_parser("set", help="Update a device state")
    set_parser.add_argument("device", help="Device name, such as living-room-light")
    set_parser.add_argument("value", help="New state, such as on, off, or 24")
    set_parser.set_defaults(handler=command_set)

    history_parser = commands.add_parser("history", help="Show the latest device events")
    history_parser.set_defaults(handler=command_history)

    reset_parser = commands.add_parser("reset", help="Restore initial sample devices")
    reset_parser.set_defaults(handler=command_reset)

    return parser


def main() -> None:
    args = build_parser().parse_args()
    args.handler(args)


if __name__ == "__main__":
    main()
