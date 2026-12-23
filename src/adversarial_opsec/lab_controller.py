from __future__ import annotations

import json
import socket
import subprocess
import sys
import time

from flask import Flask, jsonify, request

HOST = "127.0.0.1"
PORT = 8765
DISTRO = "kali-linux"
VNC_PORT = 5901
WEB_PORT = 6080

DESKTOP_URL = (
    "http://127.0.0.1:6080/vnc.html"
    "?host=127.0.0.1&port=6080&path=websockify"
)

app = Flask(__name__)
websockify_process = None

ALLOWED_ORIGINS = {
    "http://127.0.0.1:5173",
    "http://localhost:5173",
    "http://127.0.0.1:8765",
    "http://localhost:8765",
}


def port_open(port: int) -> bool:
    """Check the noVNC gateway port only; never probe the VNC auth port."""
    try:
        with socket.create_connection((HOST, port), timeout=1):
            return True
    except OSError:
        return False


def run_wsl(args: list[str], timeout: int = 30) -> dict[str, object]:
    result = subprocess.run(
        ["wsl.exe", "-d", DISTRO, *args],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=timeout,
        creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
        check=False,
    )
    return {
        "returncode": result.returncode,
        "stdout": (result.stdout or "").strip(),
        "stderr": (result.stderr or "").strip(),
    }


def vnc_process_running() -> bool:
    """Check Xtigervnc by process name, without opening port 5901."""
    result = run_wsl(
        ["-u", "aopsec-lab", "--", "pgrep", "-x", "Xtigervnc"],
        timeout=10,
    )
    return result["returncode"] == 0


def websockify_process_running() -> bool:
    """Check the local Websockify process without touching the VNC port."""
    result = run_wsl(
        [
            "-u", "aopsec-lab", "--", "sh", "-lc",
            "pgrep -f '[w]ebsockify.*127.0.0.1:6080' >/dev/null",
        ],
        timeout=10,
    )
    return result["returncode"] == 0


def wait_for(check, seconds: int = 20) -> bool:
    deadline = time.time() + seconds
    while time.time() < deadline:
        if check():
            return True
        time.sleep(0.5)
    return bool(check())


def status_data() -> dict[str, object]:
    # IMPORTANT: Do not probe VNC_PORT with a TCP connect. TigerVNC counts
    # incomplete handshakes as authentication failures and can blacklist 127.0.0.1.
    vnc = vnc_process_running()
    gateway = websockify_process_running() and port_open(WEB_PORT)
    return {
        "controller": "online",
        "distribution": DISTRO,
        "vnc": vnc,
        "websockify": gateway,
        "desktop_url": DESKTOP_URL if gateway and vnc else None,
        "binding": HOST,
        "deployment": "local proof of concept",
    }


def start_vnc() -> None:
    if vnc_process_running():
        return

    run_wsl(["-u", "root", "--", "true"])

    command = (
        "set -eu; "
        "mount -t tmpfs -o mode=1777 tmpfs /tmp/.X11-unix; "
        "exec runuser -u aopsec-lab -- "
        "tigervncserver :1 -localhost yes -geometry 1440x900 "
        "-depth 24 -xstartup /home/aopsec-lab/.vnc/xstartup"
    )

    result = run_wsl(
        [
            "-u", "root", "--", "unshare", "--mount", "--propagation", "private",
            "sh", "-c", command,
        ],
        timeout=45,
    )

    if not wait_for(vnc_process_running, 20):
        raise RuntimeError(
            "TigerVNC failed to start: "
            + str(result["stderr"]) + " " + str(result["stdout"])
        )


def start_websockify() -> None:
    global websockify_process

    if websockify_process_running() and port_open(WEB_PORT):
        return

    if websockify_process_running() and not port_open(WEB_PORT):
        raise RuntimeError("Websockify process exists but port 6080 is unavailable.")

    if port_open(WEB_PORT):
        raise RuntimeError("Port 6080 is occupied by a process not identified as Websockify.")

    if websockify_process and websockify_process.poll() is None:
        raise RuntimeError("Websockify launcher is running but port 6080 is unavailable.")

    websockify_process = subprocess.Popen(
        [
            "wsl.exe", "-d", DISTRO, "-u", "aopsec-lab", "--",
            "websockify", "--web=/usr/share/novnc",
            "127.0.0.1:6080", f"127.0.0.1:{VNC_PORT}",
        ],
        stdin=subprocess.DEVNULL,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
    )

    if not wait_for(lambda: websockify_process_running() and port_open(WEB_PORT), 20):
        raise RuntimeError(
            "Websockify failed to open port 6080. "
            f"Exit code: {websockify_process.poll()}"
        )


def start_lab() -> tuple[dict[str, object], int]:
    start_vnc()
    start_websockify()
    data = status_data()
    if not data["vnc"] or not data["websockify"]:
        raise RuntimeError("Lab startup did not produce both running services.")
    return data, 200


def stop_lab() -> tuple[dict[str, object], int]:
    global websockify_process

    run_wsl(
        [
            "-u", "aopsec-lab", "--", "sh", "-lc",
            "pkill -f '[w]ebsockify.*127.0.0.1:6080' || true",
        ]
    )

    if websockify_process and websockify_process.poll() is None:
        websockify_process.terminate()
        try:
            websockify_process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            websockify_process.kill()
            websockify_process.wait(timeout=5)

    websockify_process = None

    if not wait_for(lambda: not websockify_process_running(), 8):
        raise RuntimeError("Websockify did not stop; its Linux process is still running.")

    if vnc_process_running():
        result = run_wsl(
            ["-u", "aopsec-lab", "--", "tigervncserver", "-kill", ":1"],
            timeout=20,
        )
        if not wait_for(lambda: not vnc_process_running(), 10):
            raise RuntimeError(
                "TigerVNC did not stop: "
                + str(result["stderr"]) + " " + str(result["stdout"])
            )

    data = status_data()
    if data["vnc"] or data["websockify"]:
        raise RuntimeError("Lab shutdown incomplete; one or more services remain running.")
    return data, 200


@app.before_request
def protect_local_api():
    if request.method == "OPTIONS":
        return "", 204

    host = request.host.split(":")[0].lower()
    origin = request.headers.get("Origin")

    if host not in {"127.0.0.1", "localhost"}:
        return jsonify({"error": "Request not allowed"}), 403

    if origin and origin not in ALLOWED_ORIGINS:
        return jsonify({"error": "Origin not allowed"}), 403


@app.after_request
def cors_headers(response):
    origin = request.headers.get("Origin")
    if origin in ALLOWED_ORIGINS:
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Vary"] = "Origin"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type"
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    return response


@app.get("/api/lab/status")
def get_status():
    return jsonify(status_data())


@app.post("/api/lab/start")
def post_start():
    try:
        data, code = start_lab()
        return jsonify(data), code
    except Exception as exc:
        app.logger.exception("Lab startup failed")
        return jsonify({
            "error": "Lab startup failed",
            "details": str(exc),
            "status": status_data(),
        }), 500


@app.post("/api/lab/stop")
def post_stop():
    try:
        data, code = stop_lab()
        return jsonify(data), code
    except Exception as exc:
        app.logger.exception("Lab shutdown failed")
        return jsonify({
            "error": "Lab shutdown failed",
            "details": str(exc),
            "status": status_data(),
        }), 500


@app.post("/api/lab/reset")
def post_reset():
    try:
        stop_lab()
        data, code = start_lab()
        return jsonify(data), code
    except Exception as exc:
        app.logger.exception("Lab reset failed")
        return jsonify({
            "error": "Lab reset failed",
            "details": str(exc),
            "status": status_data(),
        }), 500


def main() -> None:
    if len(sys.argv) > 1 and sys.argv[1] == "serve":
        app.run(
            host=HOST,
            port=PORT,
            debug=False,
            use_reloader=False,
            threaded=True,
        )
    else:
        print(json.dumps(status_data(), indent=2))


if __name__ == "__main__":
    main()
