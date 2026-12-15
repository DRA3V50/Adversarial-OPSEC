"""Stable result objects shared by CLI validation commands."""

from __future__ import annotations

from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone
from typing import Any, Literal

CheckStatus = Literal["pass", "fail", "warning", "not_applicable"]


@dataclass(slots=True)
class Check:
    check_id: str
    status: CheckStatus
    message: str
    subject: str = "."
    details: dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


@dataclass(slots=True)
class ValidationReport:
    command: str
    framework_version: str
    checks: list[Check] = field(default_factory=list)
    challenge_id: str | None = None
    challenge_version: str | None = None
    generated_at_utc: str = field(
        default_factory=lambda: datetime.now(timezone.utc).isoformat(timespec="seconds")
    )

    @property
    def overall_status(self) -> str:
        statuses = {check.status for check in self.checks}
        if "fail" in statuses:
            return "fail"
        if "warning" in statuses:
            return "warning"
        if not self.checks:
            return "warning"
        return "pass"

    def add(
        self,
        check_id: str,
        status: CheckStatus,
        message: str,
        subject: str = ".",
        **details: Any,
    ) -> None:
        self.checks.append(Check(check_id, status, message, subject, details))

    def to_dict(self) -> dict[str, Any]:
        return {
            "command": self.command,
            "framework_version": self.framework_version,
            "generated_at_utc": self.generated_at_utc,
            "challenge_id": self.challenge_id,
            "challenge_version": self.challenge_version,
            "overall_status": self.overall_status,
            "checks": [check.to_dict() for check in self.checks],
        }
