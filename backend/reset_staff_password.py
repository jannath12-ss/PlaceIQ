
import asyncio
import getpass

from pwdlib import PasswordHash
from database import users_collection, client

password_hash = PasswordHash.recommended()

async def main():
    try:
        email = "adwaithakrishna@gmail.com"

        user = await users_collection.find_one({
            "email": email,
            "role": "Placement Officer"
        })

        if not user:
            print("Placement Officer account not found!")
            return

        new_password = getpass.getpass("Enter new password: ")
        confirm_password = getpass.getpass("Confirm new password: ")

        if len(new_password) < 8:
            print("Password must be at least 8 characters.")
            return

        if new_password != confirm_password:
            print("Passwords do not match.")
            return

        await users_collection.update_one(
            {"email": email},
            {"$set": {"password": password_hash.hash(new_password)}}
        )

        print("Password changed successfully!")

    finally:
        await client.close()

asyncio.run(main())
