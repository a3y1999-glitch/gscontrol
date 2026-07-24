# gscontrol

`gscontrol` is a small Python command-line simulator for managing smart-home
devices. It stores its state locally, so it can be run without a database,
Docker, or external services.

It also includes a browser-based dashboard. Open `index.html` directly in a
browser to try the interactive controls; its state is kept in browser local
storage.

## Requirements

- Python 3.10 or newer

## Quick start

```powershell
python gscontrol.py list
python gscontrol.py set living-room-light on
python gscontrol.py set thermostat 24
python gscontrol.py history
```

For the dashboard, open `index.html` in your browser.

The first command creates `storage/state.json`. Local state and logs are
ignored by Git so they cannot accidentally be committed.

## Available commands

```text
list                         Show all registered devices
set <device> <value>         Update a device state
history                      Show the latest device events
reset                        Restore the initial sample devices
```
