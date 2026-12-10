
from sqlalchemy import create_engine
from sqlalchemy.engine import URL
from sqlalchemy.orm import sessionmaker, declarative_base

# Database connection details
DATABASE_URL = URL.create(
    drivername="postgresql+psycopg",
    username="postgres",
    password="sau@123",
    host="localhost",
    port=5432,
    database="vehicle_analytics"
)

engine = create_engine(
    DATABASE_URL,
    echo=True
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
