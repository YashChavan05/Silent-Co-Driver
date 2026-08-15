"""
Seed the MongoDB database with the Monaco demo session.

Usage (from the backend/ folder with venv active):
    python -m scripts.seed_db
"""

import asyncio
import sys

from app.database import get_db, ping_db, close_db
from app.services.seed import seed_all


async def main() -> None:
    print("Silent Co-Driver — Database Seed")
    print("─" * 40)

    # Check connectivity
    ok = await ping_db()
    if not ok:
        print("ERROR: Cannot reach MongoDB. Is mongod running?")
        sys.exit(1)
    print("MongoDB connection OK")

    db = get_db()
    print("Seeding demo data...")
    await seed_all(db, verbose=True)

    print("─" * 40)
    print("Seed complete. Verifying...")

    # Quick read-back verification
    from app.repositories import session_repo, radio_event_repo, telemetry_repo

    sess = await session_repo.get_active_session(db)
    events = await radio_event_repo.list_events(db, session_id="sess-2024-monaco-r1")
    laps = await telemetry_repo.list_laps(db, session_id="sess-2024-monaco-r1")

    print(f"  Session  : {sess['race']} · {sess['circuit']} · Lap {sess['lap']}")
    print(f"  Events   : {len(events)} documents")
    print(f"  Laps     : {len(laps)} documents")

    await close_db()
    print("Done.")


if __name__ == "__main__":
    asyncio.run(main())
