import json
import re
import threading
from datetime import datetime
from pathlib import Path


LOG_PATH = Path(__file__).parent / "actions.json"
_lock = threading.Lock()
_LEGACY_ORDER_PATTERN = re.compile(
    r"^Оформлен заказ №(\d+) на сумму (.+)$"
)


def normalize_order_actions(actions):
    changed = False

    for entry in actions:
        action = entry.get("action")
        if not isinstance(action, str):
            continue

        match = _LEGACY_ORDER_PATTERN.match(action)
        if match:
            entry["action"] = (
                f"Оформлен заказ (id: {match.group(1)}) "
                f"на сумму {match.group(2)}"
            )
            changed = True

    return changed


def get_actions():
    with _lock:
        if not LOG_PATH.exists():
            return []

        try:
            actions = json.loads(LOG_PATH.read_text(encoding="utf-8"))
        except (json.JSONDecodeError, OSError):
            return []

        if not isinstance(actions, list):
            return []

        if normalize_order_actions(actions):
            LOG_PATH.write_text(
                json.dumps(actions, ensure_ascii=False, indent=2),
                encoding="utf-8",
            )

        return list(reversed(actions))


def log_action(action: str, actor: str):
    now = datetime.now()
    entry = {
        "date": now.strftime("%Y-%m-%d"),
        "time": now.strftime("%H:%M:%S"),
        "action": action,
        "actor": actor,
    }

    with _lock:
        actions = []
        if LOG_PATH.exists():
            try:
                existing = json.loads(LOG_PATH.read_text(encoding="utf-8"))
                if isinstance(existing, list):
                    actions = existing
            except (json.JSONDecodeError, OSError):
                actions = []

        actions.append(entry)
        LOG_PATH.write_text(
            json.dumps(actions, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )
