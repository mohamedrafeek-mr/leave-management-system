import enum
import uuid
from datetime import datetime

from sqlalchemy import (
    Column,
    String,
    Enum,
    ForeignKey,
    Text,
    Date,
    DateTime,
    Index,
)
from sqlalchemy.orm import relationship

from app.database import Base


def generate_uuid() -> str:
    return str(uuid.uuid4())


class RoleEnum(str, enum.Enum):
    EMPLOYEE = "employee"
    MANAGER = "manager"


class LeaveTypeEnum(str, enum.Enum):
    CASUAL = "casual"
    SICK = "sick"
    EARNED = "earned"
    UNPAID = "unpaid"
    MATERNITY = "maternity"
    PATERNITY = "paternity"


class LeaveStatusEnum(str, enum.Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    CANCELLED = "cancelled"


class Employee(Base):
    """Represents both employees and managers (differentiated by `role`)."""

    __tablename__ = "employees"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    name = Column(String(120), nullable=False)
    email = Column(String(150), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    department = Column(String(100), nullable=False)
    role = Column(Enum(RoleEnum), nullable=False, default=RoleEnum.EMPLOYEE)

    # Self-referencing FK: an employee reports to a manager.
    manager_id = Column(String(36), ForeignKey("employees.id"), nullable=True)

    leave_balance = Column("leave_balance", String(10), default="18")  # simple annual quota (days) as string for MVP

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    manager = relationship("Employee", remote_side=[id], backref="direct_reports")
    leaves = relationship(
        "Leave", back_populates="employee", cascade="all, delete-orphan", foreign_keys="Leave.employee_id"
    )

    __table_args__ = (Index("ix_employees_department", "department"),)


class Leave(Base):
    __tablename__ = "leaves"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    employee_id = Column(String(36), ForeignKey("employees.id"), nullable=False, index=True)
    leave_type = Column(Enum(LeaveTypeEnum), nullable=False)
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=False)
    reason = Column(Text, nullable=False)
    status = Column(Enum(LeaveStatusEnum), nullable=False, default=LeaveStatusEnum.PENDING, index=True)
    manager_comments = Column(Text, nullable=True)
    reviewed_by = Column(String(36), ForeignKey("employees.id"), nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    employee = relationship("Employee", back_populates="leaves", foreign_keys=[employee_id])
    reviewer = relationship("Employee", foreign_keys=[reviewed_by])

    __table_args__ = (
        Index("ix_leaves_employee_status", "employee_id", "status"),
        Index("ix_leaves_date_range", "start_date", "end_date"),
    )
