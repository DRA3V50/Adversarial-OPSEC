"""Non-invasive environment readiness checks using allow-listed probes only."""

from __future__ import annotations

import platform
import shutil
from pathlib import Path
from typing import Any

from .results import ValidationReport

TOOL_PROBES = {
    "wireshark": ("wireshark", "Wireshark"),
    "tshark": ("tshark", "TShark"),
    "nmap": ("nmap", "nmap"),
    "openssl": ("openssl", "OpenSSL"),
    "python": ("python", "python3"),
    "powershell": ("pwsh", "powershell"),
    "sqlite": ("sqlite3",),
    "docker": ("docker",),
}


def _platform_ids() -> set[str]:
    ids: set[str] = set()
    if platform.system().lower() == "windows":
        ids.add("windows")
    elif platform.system().lower() == "linux":
        ids.add("linux")
        try:
            os_release = platform.freedesktop_os_release()
            ids.add(os_release.get("ID", "").lower())
        except (AttributeError, OSError):
            pass
    return ids


def check_environment(metadata: dict[str, Any], report: ValidationReport) -> None:
    current = _platform_ids()
    report.add(
        "host-platform",
        "pass",
        f"Detected host platform: {platform.system()} {platform.release()} ({platform.machine()}).",
        "operating_environments",
    )

    declared = metadata.get("operating_environments", [])
    supported = {item.get("platform") for item in declared if isinstance(item, dict)}
    compatible = "cross-platform" in supported or ("windows" in current and "windows" in supported) or ("ubuntu-linux" in current and "ubuntu-linux" in supported)
    if compatible:
        report.add("declared-platform", "pass", "Host platform matches at least one declared operating environment.", "operating_environments")
    else:
        report.add(
            "declared-platform",
            "fail",
            "Host platform does not match any declared operating environment.",
            "operating_environments",
            detected=sorted(current),
            declared=sorted(item for item in supported if item),
        )

    python_version = tuple(int(part) for part in platform.python_version_tuple()[:2])
    if python_version >= (3, 11):
        report.add("python-runtime", "pass", f"Python {platform.python_version()} meets the framework runtime baseline (3.11+).", "python")
    else:
        report.add("python-runtime", "fail", f"Python {platform.python_version()} is below the framework runtime baseline (3.11+).", "python")

    for tool in metadata.get("tools", []):
        if not isinstance(tool, dict):
            continue
        requirement = tool.get("requirement")
        name = str(tool.get("name", "")).strip()
        key = name.casefold()
        if not name or requirement not in {"required", "optional", "reference", "environment-dependent"}:
            continue
        candidates = TOOL_PROBES.get(key)
        if candidates is None:
            report.add(
                "tool-probe-unavailable",
                "warning",
                "No safe built-in executable probe is defined for this tool; install/license/version status was not assessed.",
                name,
            )
            continue
        found = next((shutil.which(candidate) for candidate in candidates if shutil.which(candidate)), None)
        if found:
            report.add("tool-present", "pass", f"Found executable at {found}; exact version and license status are not verified.", name)
        elif requirement == "required":
            report.add("tool-present", "fail", "Required tool executable was not found on PATH.", name)
        else:
            report.add("tool-present", "warning", "Optional/reference tool executable was not found on PATH.", name)

    report.add(
        "environment-probe-boundary",
        "pass",
        "Checks were limited to host platform, Python runtime, and allow-listed executable presence; no software was installed and no metadata command was executed.",
        ".",
    )
