import asyncio
import logging
import os
import aiohttp
from aiogram import Bot, Dispatcher, F, types
from aiogram.filters import Command
from aiogram.types import Message
from dotenv import load_dotenv

load_dotenv()

TOKEN = os.getenv("TELEGRAM_BOT_TOKEN", "YOUR_TELEGRAM_BOT_TOKEN")
BACKEND_URL = os.getenv("BACKEND_API_URL", "https://ais-dev-yof4zpqt5rduph2tegp3ty-426561914510.europe-west2.run.app")
WEBHOOK_SECRET = os.getenv("TELEGRAM_WEBHOOK_SECRET", "groupboost_webhook_secret_2026")

logging.basicConfig(level=logging.INFO)
bot = Bot(token=TOKEN)
dp = Dispatcher()

@dp.message(Command("start"))
async def cmd_start(message: Message):
    args = message.text.split()
    if len(args) > 1:
        link_code = args[1]
        async with aiohttp.ClientSession() as session:
            payload = {
                "message": {
                    "chat": {"id": message.chat.id},
                    "from": {"id": message.from_user.id},
                    "text": f"/start {link_code}"
                }
            }
            headers = {"x-telegram-bot-api-secret-token": WEBHOOK_SECRET}
            async with session.post(f"{BACKEND_URL}/api/telegram/webhook", json=payload, headers=headers) as resp:
                data = await resp.json()
                await message.answer(data.get("reply", "تم ربط الحساب بنجاح."))
    else:
        await message.answer("مرحباً بك في بوت GroupBoost الرسمي 🚀\nمنصة التسويق الأولى لنمو مجموعات وقنوات تيليجرام.")

@dp.message(Command("balance"))
async def cmd_balance(message: Message):
    async with aiohttp.ClientSession() as session:
        payload = {
            "message": {
                "chat": {"id": message.chat.id},
                "from": {"id": message.from_user.id},
                "text": "/balance"
            }
        }
        headers = {"x-telegram-bot-api-secret-token": WEBHOOK_SECRET}
        async with session.post(f"{BACKEND_URL}/api/telegram/webhook", json=payload, headers=headers) as resp:
            data = await resp.json()
            await message.answer(data.get("reply", "تعذر جلب الرصيد."))

@dp.message(Command("campaigns"))
async def cmd_campaigns(message: Message):
    async with aiohttp.ClientSession() as session:
        payload = {
            "message": {
                "chat": {"id": message.chat.id},
                "from": {"id": message.from_user.id},
                "text": "/campaigns"
            }
        }
        headers = {"x-telegram-bot-api-secret-token": WEBHOOK_SECRET}
        async with session.post(f"{BACKEND_URL}/api/telegram/webhook", json=payload, headers=headers) as resp:
            data = await resp.json()
            await message.answer(data.get("reply", "تعذر جلب الحملات."))

@dp.message(Command("packages"))
async def cmd_packages(message: Message):
    async with aiohttp.ClientSession() as session:
        payload = {
            "message": {
                "chat": {"id": message.chat.id},
                "from": {"id": message.from_user.id},
                "text": "/packages"
            }
        }
        headers = {"x-telegram-bot-api-secret-token": WEBHOOK_SECRET}
        async with session.post(f"{BACKEND_URL}/api/telegram/webhook", json=payload, headers=headers) as resp:
            data = await resp.json()
            await message.answer(data.get("reply", "تعذر جلب الباقات."))

@dp.message(Command("help"))
async def cmd_help(message: Message):
    await message.answer("الأوامر المتاحة:\n/start - بدء الاستخدام\n/balance - عرض الرصيد\n/campaigns - عرض الحملات\n/packages - عرض الباقات")

async def main():
    print("Starting GROUPBOOST Aiogram 3 Bot...")
    await dp.start_polling(bot)

if __name__ == "__main__":
    asyncio.run(main())
