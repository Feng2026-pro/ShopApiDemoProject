"""Database setup for demo project."""

from __future__ import annotations

import os
from contextlib import contextmanager

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, scoped_session, sessionmaker

DEFAULT_DB_URL = "mysql+pymysql://root:123456@localhost:3306/demo_project?charset=utf8mb4"

DATABASE_URL = os.getenv("DEMO_DATABASE_URL", DEFAULT_DB_URL)

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    pool_recycle=3600,
    future=True,
)

SessionFactory = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)
SessionLocal = scoped_session(SessionFactory)

Base = declarative_base()


@contextmanager
def get_session():
    session = SessionLocal()
    try:
        yield session
        session.commit()
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()


def init_db():
    # Import models for metadata registration.
    import models  # noqa: F401

    Base.metadata.create_all(bind=engine)
