import logging

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user
from app.models import Employee
from app.schemas import LoginRequest, TokenResponse, RefreshRequest, EmployeeOut
from app.security import verify_password, create_access_token, create_refresh_token, decode_token

logger = logging.getLogger("leave_management.auth")
router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(Employee).filter(Employee.email == payload.email).first()

    if not user or not verify_password(payload.password, user.password_hash):
        logger.warning("Failed login attempt for email=%s", payload.email)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    access_token = create_access_token(user.id, user.role.value)
    refresh_token = create_refresh_token(user.id, user.role.value)
    logger.info("User %s logged in", user.email)

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=EmployeeOut.model_validate(user),
    )


@router.post("/refresh", response_model=TokenResponse)
def refresh(payload: RefreshRequest, db: Session = Depends(get_db)):
    decoded = decode_token(payload.refresh_token)
    if not decoded or decoded.get("type") != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired refresh token"
        )

    user = db.query(Employee).filter(Employee.id == decoded.get("sub")).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User no longer exists")

    access_token = create_access_token(user.id, user.role.value)
    new_refresh_token = create_refresh_token(user.id, user.role.value)

    return TokenResponse(
        access_token=access_token,
        refresh_token=new_refresh_token,
        user=EmployeeOut.model_validate(user),
    )


@router.post("/logout")
def logout(current_user: Employee = Depends(get_current_user)):
    # JWTs are stateless; logout is handled by the client discarding its tokens.
    # This endpoint exists for API completeness, audit logging, and future
    # token-blacklist support.
    logger.info("User %s logged out", current_user.email)
    return {"message": "Logged out successfully"}


@router.get("/me", response_model=EmployeeOut)
def get_me(current_user: Employee = Depends(get_current_user)):
    return current_user
