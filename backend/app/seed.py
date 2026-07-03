"""
Seed the database with sample users and leave requests for demo/testing purposes.

Run with:  python -m app.seed   (from the backend/ directory, venv activated)
"""
from datetime import date, timedelta

from app.database import Base, engine, SessionLocal
from app.models import Employee, Leave, RoleEnum, LeaveTypeEnum, LeaveStatusEnum
from app.security import hash_password

Base.metadata.create_all(bind=engine)


def run():
    db = SessionLocal()
    try:
        if db.query(Employee).count() > 0:
            print("Database already has data. Skipping seed.")
            return

        manager = Employee(
            name="Mohamed Rafeek",
            email="manager@example.com",
            password_hash=hash_password("Manager@123"),
            department="Engineering",
            role=RoleEnum.MANAGER,
            leave_balance="20",
        )
        db.add(manager)
        db.flush()

        employee1 = Employee(
            name="Saran",
            email="employee@example.com",
            password_hash=hash_password("Employee@123"),
            department="Engineering",
            role=RoleEnum.EMPLOYEE,
            manager_id=manager.id,
            leave_balance="18",
        )
        employee2 = Employee(
            name="Mathavan",
            email="maddy@example.com",
            password_hash=hash_password("Employee@123"),
            department="Design",
            role=RoleEnum.EMPLOYEE,
            manager_id=manager.id,
            leave_balance="18",
        )
        db.add_all([employee1, employee2])
        db.flush()

        today = date.today()
        sample_leaves = [
            Leave(
                employee_id=employee1.id,
                leave_type=LeaveTypeEnum.CASUAL,
                start_date=today + timedelta(days=5),
                end_date=today + timedelta(days=6),
                reason="Family function",
                status=LeaveStatusEnum.PENDING,
            ),
            Leave(
                employee_id=employee1.id,
                leave_type=LeaveTypeEnum.SICK,
                start_date=today - timedelta(days=10),
                end_date=today - timedelta(days=9),
                reason="Fever",
                status=LeaveStatusEnum.APPROVED,
                manager_comments="Get well soon.",
                reviewed_by=manager.id,
            ),
            Leave(
                employee_id=employee2.id,
                leave_type=LeaveTypeEnum.EARNED,
                start_date=today + timedelta(days=15),
                end_date=today + timedelta(days=20),
                reason="Annual vacation",
                status=LeaveStatusEnum.PENDING,
            ),
            Leave(
                employee_id=employee2.id,
                leave_type=LeaveTypeEnum.CASUAL,
                start_date=today - timedelta(days=20),
                end_date=today - timedelta(days=20),
                reason="Personal work",
                status=LeaveStatusEnum.REJECTED,
                manager_comments="Insufficient notice period, please reapply.",
                reviewed_by=manager.id,
            ),
        ]
        db.add_all(sample_leaves)
        db.commit()
        print("Seed data created:")
        print("  Manager  -> manager@example.com  / Manager@123")
        print("  Employee -> employee@example.com / Employee@123")
        print("  Employee -> maddy@example.com     / Employee@123")
    finally:
        db.close()


if __name__ == "__main__":
    run()
