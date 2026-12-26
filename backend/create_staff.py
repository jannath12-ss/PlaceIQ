
import asyncio
import getpass

from pwdlib import PasswordHash
from database import users_collection

password_hash = PasswordHash.recommended()

STAFF_ROLES = [
    "Placement Officer",
    "Principal",
    "Department Coordinator"
]


async def create_staff():
    print("\n===== PlaceIQ Staff Account Setup =====")

    name = input("Enter staff name: ").strip()
    email = input("Enter staff email: ").strip().lower()

    print("\nAvailable roles:")
    for index, role in enumerate(STAFF_ROLES, start=1):
        print(f"{index}. {role}")

    choice = input("\nChoose role (1-3): ").strip()

    if not name or not email:
        print("Name and email cannot be empty.")
        return

    if choice not in ("1", "2", "3"):
        print("Invalid role selection.")
        return

    role = STAFF_ROLES[int(choice) - 1]

    existing_user = await users_collection.find_one(
        {"email": email}
    )

    if existing_user:
        print("An account with this email already exists.")
        return

    password = getpass.getpass("Create password: ")
    confirm_password = getpass.getpass("Confirm password: ")

    if len(password) < 8:
        print("Password must contain at least 8 characters.")
        return

    if password != confirm_password:
        print("Passwords do not match.")
        return

    staff = {
        "name": name,
        "email": email,
        "password": password_hash.hash(password),
        "role": role
    }

    await users_collection.insert_one(staff)

    print(f"\n{role} account created successfully!")
    print("You can now use this account for staff login.")


async def main():
    try:
        await create_staff()
    finally:
        from database import client
        await client.close()


if __name__ == "__main__":
    asyncio.run(main())