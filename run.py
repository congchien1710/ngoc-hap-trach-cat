"""Single-command fullstack runner for Ngọc Hạp Trạch Cát."""

from __future__ import annotations

import os

import uvicorn


def main() -> None:
    host = os.getenv("NGOC_HAP_HOST", "127.0.0.1")
    port = int(os.getenv("NGOC_HAP_PORT", "8000"))
    uvicorn.run("backend.api.main:app", host=host, port=port, reload=False)


if __name__ == "__main__":
    main()
