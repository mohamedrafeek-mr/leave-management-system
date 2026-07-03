from datetime import date, datetime
from typing import Optional, List

from pydantic import BaseModel, EmailStr, Field, field_validator

from app.models import RoleEnum, LeaveTypeEnum, LeaveStatusEnum


# ---------- Auth ----------

class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1)


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: "EmployeeOut"


class RefreshRequest(BaseModel):
    refresh_token: str


# ---------- Employee ----------

class EmployeeBase(BaseModel):
    name: str
    email: EmailStr
    department: str
    role: RoleEnum = RoleEnum.EMPLOYEE
    manager_id: Optional[str] = None


class EmployeeCreate(EmployeeBase):
    password: str = Field(min_length=6)


class EmployeeOut(EmployeeBase):
    id: str
    leave_balance: Optional[str] = "18"
    created_at: datetime

    model_config = {"from_attributes": True}


class EmployeeListResponse(BaseModel):
    items: List[EmployeeOut]
    total: int
    page: int
    page_size: int


# ---------- Leave ----------

class LeaveBase(BaseModel):
    leave_type: LeaveTypeEnum
    start_date: date
    end_date: date
    reason: str = Field(min_length=3, max_length=1000)

    @field_validator("end_date")
    @classmethod
    def end_after_start(cls, v, info):
        start = info.data.get("start_date")
        if start and v < start:
            raise ValueError("end_date must be on or after start_date")
        return v


class LeaveCreate(LeaveBase):
    pass


class LeaveUpdate(BaseModel):
    leave_type: Optional[LeaveTypeEnum] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    reason: Optional[str] = Field(default=None, min_length=3, max_length=1000)


class LeaveDecision(BaseModel):
    manager_comments: Optional[str] = Field(default=None, max_length=1000)


class LeaveOut(LeaveBase):
    id: str
    employee_id: str
    employee_name: Optional[str] = None
    department: Optional[str] = None
    status: LeaveStatusEnum
    manager_comments: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class LeaveListResponse(BaseModel):
    items: List[LeaveOut]
    total: int
    page: int
    page_size: int


# ---------- Dashboard ----------

class EmployeeDashboard(BaseModel):
    total_requests: int
    approved: int
    pending: int
    rejected: int
    leave_balance: int
    recent_activity: List[LeaveOut]


class ManagerDashboard(BaseModel):
    total_employees: int
    pending_approvals: int
    approved: int
    rejected: int
    recent_activity: List[LeaveOut]


TokenResponse.model_rebuild()
