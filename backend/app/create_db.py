from sqlmodel import SQLModel

from app.core.db import engine
from app.models import Item, Project, User  # noqa: F401


def main() -> None:
    SQLModel.metadata.create_all(engine)


if __name__ == "__main__":
    main()
