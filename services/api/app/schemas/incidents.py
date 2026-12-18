from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


Category = Literal["TECHNICAL", "BILLING", "ACCESS", "HR_QUERY", "COMPLAINT"]
IncidentStatus = Literal["OPEN", "CLOSED", "DISCARDED"]


class InvalidReasonCounts(BaseModel):
    model_config = ConfigDict(extra="forbid")

    invalid_ticket_id: int = Field(ge=0, default=0)
    duplicate_ticket_id: int = Field(ge=0, default=0)
    invalid_date: int = Field(ge=0, default=0)
    missing_client_company: int = Field(ge=0, default=0)
    invalid_category: int = Field(ge=0, default=0)
    invalid_description: int = Field(ge=0, default=0)
    invalid_agent_id: int = Field(ge=0, default=0)
    invalid_status: int = Field(ge=0, default=0)
    invalid_email: int = Field(ge=0, default=0)
    closed_without_score: int = Field(ge=0, default=0)
    invalid_score: int = Field(ge=0, default=0)


class IncidentCategoryCounts(BaseModel):
    model_config = ConfigDict(extra="forbid")

    TECHNICAL: int = Field(ge=0, default=0)
    BILLING: int = Field(ge=0, default=0)
    ACCESS: int = Field(ge=0, default=0)
    HR_QUERY: int = Field(ge=0, default=0)
    COMPLAINT: int = Field(ge=0, default=0)


class IncidentStatusCounts(BaseModel):
    model_config = ConfigDict(extra="forbid")

    OPEN: int = Field(ge=0, default=0)
    CLOSED: int = Field(ge=0, default=0)
    DISCARDED: int = Field(ge=0, default=0)


class ScoreDistribution(BaseModel):
    model_config = ConfigDict(extra="forbid")

    score_1: int = Field(ge=0, default=0)
    score_2: int = Field(ge=0, default=0)
    score_3: int = Field(ge=0, default=0)
    score_4: int = Field(ge=0, default=0)
    score_5: int = Field(ge=0, default=0)


class AnalysisResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    total_records: int = Field(ge=0)
    valid_records: int = Field(ge=0)
    invalid_records: int = Field(ge=0)
    invalid_reasons: InvalidReasonCounts
    categories: IncidentCategoryCounts
    category_percentages: dict[Category, float | None]
    statuses: IncidentStatusCounts
    status_percentages: dict[IncidentStatus, float | None]
    scored_tickets: int = Field(ge=0)
    score_distribution: ScoreDistribution
    average_score: float | None = Field(default=None, ge=1, le=5)


class APIErrorResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    detail: str
