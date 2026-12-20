"""Read-only app statistics."""

from fastapi import APIRouter, Request

router = APIRouter()


@router.get("/api/statistics")
def statistics(request: Request):
    return request.app.state.statistics.overview()
