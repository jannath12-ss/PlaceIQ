
from pwdlib import PasswordHash
from database import users_collection, students_collection
import asyncio
import getpass

password_hash = PasswordHash.recommended()

STUDENT_EMAIL = "placeiq.test3@example.com"


async def reset_student_password():
    print("\n===== PlaceIQ Student Password Reset =====")

    user = await users_collection.find_one({
        "email": STUDENT_EMAIL,
        "role": "Student"
    })

    if not user:
        print("Student account not found!")
        return

    new_password = getpass.getpass("Enter your new password: ")
    confirm_password = getpass.getpass("Confirm your new password: ")

    if len(new_password) < 8:
        print("Password must contain at least 8 characters.")
        return

    if new_password != confirm_password:
        print("Passwords do not match!")
        return

    hashed_password = password_hash.hash(new_password)

    await users_collection.update_one(
        {
            "email": STUDENT_EMAIL,
            "role": "Student"
        },
        {
            "$set": {
                "password": hashed_password
            }
        }
    )

    # Keep the students collection synchronized.
    await students_collection.update_one(
        {"email": STUDENT_EMAIL},
        {
            "$set": {
                "password": hashed_password
            }
        }
    )

    print("\nPassword reset successfully!")
    print("Student email:", STUDENT_EMAIL)
    print("You can now log in to PlaceIQ.")


if __name__ == "__main__":
    asyncio.run(reset_student_password())
