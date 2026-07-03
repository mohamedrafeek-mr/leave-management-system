from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user, require_manager
from app.models import Employee, Leave, LeaveStatusEnum
from app.schemas import EmployeeDashboard, ManagerDashboard, LeaveOut

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


def _to_out(leave: Leave) -> LeaveOut:
    out = LeaveOut.model_validate(leave)
    out.employee_name = leave.employee.name if leave.employee else None
    out.department = leave.employee.department if leave.employee else None
    return out


@router.get("/employee", response_model=EmployeeDashboard)
def employee_dashboard(
    db: Session = Depends(get_db),
    current_user: Employee = Depends(get_current_user),
):
    base = db.query(Leave).filter(Leave.employee_id == current_user.id)
    total = base.count()
    approved = base.filter(Leave.status == LeaveStatusEnum.APPROVED).count()
    pending = base.filter(Leave.status == LeaveStatusEnum.PENDING).count()
    rejected = base.filter(Leave.status == LeaveStatusEnum.REJECTED).count()
    recent = base.order_by(Leave.created_at.desc()).limit(5).all()

    try:
        balance = int(current_user.leave_balance)
    except (TypeError, ValueError):
        balance = 18

    return EmployeeDashboard(
        total_requests=total,
        approved=approved,
        pending=pending,
        rejected=rejected,
        leave_balance=balance,
        recent_activity=[_to_out(l) for l in recent],
    )


@router.get("/manager", response_model=ManagerDashboard)
def manager_dashboard(
    db: Session = Depends(get_db),
    _manager: Employee = Depends(require_manager),
):
    total_employees = db.query(Employee).count()
    pending = db.query(Leave).filter(Leave.status == LeaveStatusEnum.PENDING).count()
    approved = db.query(Leave).filter(Leave.status == LeaveStatusEnum.APPROVED).count()
    rejected = db.query(Leave).filter(Leave.status == LeaveStatusEnum.REJECTED).count()
    recent = db.query(Leave).order_by(Leave.created_at.desc()).limit(5).all()

    return ManagerDashboard(
        total_employees=total_employees,
        pending_approvals=pending,
        approved=approved,
        rejected=rejected,
        recent_activity=[_to_out(l) for l in recent],
    )
