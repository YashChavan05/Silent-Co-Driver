"""
Shared base model and camelCase alias generator.

All API responses use camelCase keys so the existing TypeScript frontend
consumes them without any transformation.
"""

from humps import camelize
from pydantic import BaseModel, ConfigDict


def to_camel(string: str) -> str:
    return camelize(string)


class CamelModel(BaseModel):
    """
    Base model that:
    - serialises field names as camelCase
    - accepts both snake_case and camelCase on input
    - suppresses the model_ namespace warning so fields like `model_used` work
    """

    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,   # also accept snake_case input
        from_attributes=True,    # allow ORM / Motor document dicts
        protected_namespaces=(), # allow fields named model_*
    )
