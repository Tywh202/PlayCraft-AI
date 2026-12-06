"""Entry point for the browser's local Python worker."""
from backend.authored_course import publish


async def handle_course(body: dict):
    from judge_shim import app
    return publish(app, body)

