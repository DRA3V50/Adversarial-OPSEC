"""Filesystem path validation helpers. All package access is read-only."""

from __future__ import annotations

from pathlib import Path
import re

_WINDOWS_DRIVE = re.compile(r"^[A-Za-z]:")


class UnsafePathError(ValueError):
    """Raised when a package path is absolute, traverses upward, or escapes its root."""


def resolve_package_path(package_root: Path, relative_path: str, *, must_exist: bool = False) -> Path:
    """Resolve a declared relative path while preventing traversal and escaping symlinks."""
    if not isinstance(relative_path, str) or not relative_path.strip():
        raise UnsafePathError("Path must be a non-empty string.")
    if "\\" in relative_path:
        raise UnsafePathError("Use forward slashes in repository-relative paths.")

    candidate_path = Path(relative_path)
    if candidate_path.is_absolute() or _WINDOWS_DRIVE.match(relative_path):
        raise UnsafePathError("Absolute paths are not permitted.")
    if any(part in {"", ".", ".."} for part in relative_path.split("/")):
        raise UnsafePathError("Empty, current-directory, and parent-directory path segments are not permitted.")

    root = package_root.resolve(strict=True)
    resolved = (root / candidate_path).resolve(strict=must_exist)
    try:
        resolved.relative_to(root)
    except ValueError as exc:
        raise UnsafePathError("Resolved path escapes the challenge package root.") from exc

    if must_exist and not resolved.is_file():
        raise UnsafePathError("Declared path does not resolve to a regular file.")
    return resolved
