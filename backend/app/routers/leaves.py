import logging
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user, require_manager
from app.models import Employee, Leave, RoleEnum, LeaveStatusEnum, LeaveTypeEnum
from app.schemas import (
    LeaveCreate,
    LeaveUpdate,
    LeaveOut,
    LeaveListResponse,
    LeaveDecision,
)

logger = logging.getLogger("leave_management.leaves")
router = APIRouter(prefix="/leaves", tags=["Leave Management"])


def _to_out(leave: Leave) -> LeaveOut:
    out = LeaveOut.model_validate(leave)
    out.employee_name = leave.employee.name if leave.employee else None
    out.department = leave.employee.department if leave.employee else None
    return out


def _get_leave_or_404(db: Session, leave_id: str) -> Leave:
    leave = db.query(Leave).filter(Leave.id == leave_id).first()
    if not leave:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Leave request not found")
    return leave


@router.post("", response_model=LeaveOut, status_code=status.HTTP_201_CREATED)
def apply_leave(
    payload: LeaveCreate,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(get_current_user),
):
    leave = Leave(
        employee_id=current_user.id,
        leave_type=payload.leave_type,
        start_date=payload.start_date,
        end_date=payload.end_date,
        reason=payload.reason,
        status=LeaveStatusEnum.PENDING,
    )
    db.add(leave)
    db.commit()
    db.refresh(leave)
    logger.info("Leave %s created by employee %s", leave.id, current_user.email)
    return _to_out(leave)


@router.get("", response_model=LeaveListResponse)
def list_leaves(
    search: Optional[str] = Query(None, description="Search by employee name or reason"),
    status_filter: Optional[LeaveStatusEnum] = Query(None, alias="status"),
    leave_type: Optional[LeaveTypeEnum] = None,
    employee_id: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: Employee = Depends(get_current_user),
):
    """
    Employees see only their own leave history.
    Managers see all leave records and may filter by employee.
    """
    query = db.query(Leave)

    if current_user.role == RoleEnum.MANAGER:
        if employee_id:
            query = query.filter(Leave.employee_id == employee_id)
    else:
        query = query.filter(Leave.employee_id == current_user.id)

    if status_filter:
        query = query.filter(Leave.status == status_filter)
    if leave_type:
        query = query.filter(Leave.leave_type == leave_type)
    if search:
        like = f"%{search}%"
        query = query.join(Employee, Leave.employee_id == Employee.id).filter(
            (Employee.name.ilike(like)) | (Leave.reason.ilike(like))
        )

    total = query.count()
    items = (
        query.order_by(Leave.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    return LeaveListResponse(
        items=[_to_out(l) for l in items], total=total, page=page, page_size=page_size
    )


@router.get("/pending", response_model=LeaveListResponse)
def list_pending_leaves(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    _manager: Employee = Depends(require_manager),
):
    query = db.query(Leave).filter(Leave.status == LeaveStatusEnum.PENDING)
    total = query.count()
    items = (
        query.order_by(Leave.created_at.asc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )
    return LeaveListResponse(
        items=[_to_out(l) for l in items], total=total, page=page, page_size=page_size
    )


@router.get("/{leave_id}", response_model=LeaveOut)
def get_leave(
    leave_id: str,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(get_current_user),
):
    leave = _get_leave_or_404(db, leave_id)
    if current_user.role != RoleEnum.MANAGER and leave.employee_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to view this leave")
    return _to_out(leave)


@router.put("/{leave_id}", response_model=LeaveOut)
def update_leave(
    leave_id: str,
    payload: LeaveUpdate,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(get_current_user),
):
    leave = _get_leave_or_404(db, leave_id)

    if leave.employee_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You can only edit your own leave requests")
    if leave.status != LeaveStatusEnum.PENDING:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only pending leave requests can be edited",
        )

    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(leave, field, value)

    if leave.end_date < leave.start_date:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="end_date must be on or after start_date")

    db.commit()
    db.refresh(leave)
    logger.info("Leave %s updated by employee %s", leave.id, current_user.email)
    return _to_out(leave)


@router.delete("/{leave_id}", status_code=status.HTTP_200_OK)
def cancel_leave(
    leave_id: str,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(get_current_user),
):
    leave = _get_leave_or_404(db, leave_id)

    if leave.employee_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You can only cancel your own leave requests")
    if leave.status != LeaveStatusEnum.PENDING:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only pending leave requests can be cancelled",
        )

    leave.status = LeaveStatusEnum.CANCELLED
    db.commit()
    logger.info("Leave %s cancelled by employee %s", leave.id, current_user.email)
    return {"message": "Leave request cancelled"}


@router.put("/{leave_id}/approve", response_model=LeaveOut)
def approve_leave(
    leave_id: str,
    payload: LeaveDecision,
    db: Session = Depends(get_db),
    manager: Employee = Depends(require_manager),
):
    leave = _get_leave_or_404(db, leave_id)
    if leave.status != LeaveStatusEnum.PENDING:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Only pending requests can be approved")

    leave.status = LeaveStatusEnum.APPROVED
    leave.manager_comments = payload.manager_comments
    leave.reviewed_by = manager.id
    db.commit()
    db.refresh(leave)
    logger.info("Leave %s approved by manager %s", leave.id, manager.email)
    return _to_out(leave)


@router.put("/{leave_id}/reject", response_model=LeaveOut)
def reject_leave(
    leave_id: str,
    payload: LeaveDecision,
    db: Session = Depends(get_db),
    manager: Employee = Depends(require_manager),
):
    leave = _get_leave_or_404(db, leave_id)
    if leave.status != LeaveStatusEnum.PENDING:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Only pending requests can be rejected")
    if not payload.manager_comments:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="A comment is required when rejecting a request")

    leave.status = LeaveStatusEnum.REJECTED
    leave.manager_comments = payload.manager_comments
    leave.reviewed_by = manager.id
    db.commit()
    db.refresh(leave)
    logger.info("Leave %s rejected by manager %s", leave.id, manager.email)
    return _to_out(leave)
