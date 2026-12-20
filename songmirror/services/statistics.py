"""Numbers for the Statistics page: library, sync history and resolve caches."""

import os
import sqlite3
from contextlib import closing

from ..engine.config import song_archive_path
from ..engine.targets import target_class


class StatisticsService:
    def __init__(self, settings, resolve_cache, syncs, history, profiles=None):
        self._settings = settings
        self._resolve_cache = resolve_cache
        self._syncs = syncs
        self._history = history
        self._profiles = profiles

    def _library(self):
        """Songs the archive has seen, per archive source key."""
        path = self._settings.get("SONG_CACHE_FILE") or song_archive_path(self._settings.data_dir)
        if not os.path.exists(path):
            return {}
        try:
            # Read-only: the archive belongs to the engine, which also migrates it.
            with closing(sqlite3.connect(f"file:{path}?mode=ro", uri=True, timeout=5)) as db:
                rows = db.execute(
                    "SELECT source, COUNT(*), COUNT(NULLIF(isrc, '')), MAX(last_seen) FROM songs GROUP BY source"
                ).fetchall()
        except sqlite3.Error:
            return {}
        return {
            source: {"songs": songs, "with_isrc": with_isrc, "last_seen": last_seen}
            for source, songs, with_isrc, last_seen in rows
        }

    def overview(self):
        cache = self._resolve_cache.stats()
        library = self._library()
        providers = []
        for row in cache["providers"]:
            cls = target_class(row.get("provider") or row["id"])
            providers.append({**row, "library": library.get(getattr(cls, "source", None))})
        jobs = self._syncs.list()
        return {
            "general": {
                "accounts": len(self._profiles.list()) if self._profiles is not None else None,
                "syncs": {"total": len(jobs), "enabled": sum(1 for job in jobs if job.enabled)},
                "runs": self._history.stats(),
                "library": {
                    "songs": sum(item["songs"] for item in library.values()),
                    "with_isrc": sum(item["with_isrc"] for item in library.values()),
                    "services": len(library),
                },
                "cache": cache["totals"],
                "coverage": cache["coverage"],
            },
            "providers": providers,
        }
