from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user, require_manager
from app.models import Employee, RoleEnum
from app.schemas import EmployeeOut, EmployeeListResponse

router = APIRouter(prefix="/employees", tags=["Employees"])


@router.get("", response_model=EmployeeListResponse)
def list_employees(
    search: Optional[str] = Query(None, description="Search by name or email"),
    department: Optional[str] = None,
    role: Optional[RoleEnum] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    _manager: Employee = Depends(require_manager),
):
    """Manager-only: list/search employees with filtering and pagination."""
    query = db.query(Employee)

    if search:
        like = f"%{search}%"
        query = query.filter((Employee.name.ilike(like)) | (Employee.email.ilike(like)))
    if department:
        query = query.filter(Employee.department == department)
    if role:
        query = query.filter(Employee.role == role)

    total = query.count()
    items = (
        query.order_by(Employee.name)
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    return EmployeeListResponse(items=items, total=total, page=page, page_size=page_size)


@router.get("/me", response_model=EmployeeOut)
def get_my_profile(current_user: Employee = Depends(get_current_user)):
    return current_user


@router.get("/{employee_id}", response_model=EmployeeOut)
def get_employee(
    employee_id: str,
    db: Session = Depends(get_db),
    current_user: Employee = Depends(get_current_user),
):
    """Employees may only view their own profile; managers may view anyone."""
    if current_user.role != RoleEnum.MANAGER and current_user.id != employee_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to view this profile")

    employee = db.query(Employee).filter(Employee.id == employee_id).first()
    if not employee:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found")
    return employee
