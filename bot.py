import json
from pathlib import Path
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import (
    ApplicationBuilder,
    CommandHandler,
    CallbackQueryHandler,
    MessageHandler,
    ContextTypes,
    filters,
)

BOT_TOKEN = "PUT_YOUR_TELEGRAM_BOT_TOKEN_HERE"
CONFIG_PATH = Path(__file__).with_name("care_config.json")


def load_config() -> dict:
    return json.loads(CONFIG_PATH.read_text(encoding="utf-8"))


async def start(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    cfg = load_config()
    keyboard = [
        [InlineKeyboardButton("تسجيل الدخول بالمحفظة", callback_data="menu_wallets")],
        [InlineKeyboardButton("العضوية الزائرة", callback_data="mem_العضوية الزائرة")],
        [InlineKeyboardButton("🔒 فتح الصفحات المخفية بالكود", callback_data="ask_secret")],
    ]
    await update.message.reply_text(
        f"تحية طيبة، ومرحبًا بك في {cfg['project']}.\n"
        "اختر محفظتك لإضافة العنوان، أو ادخل بالعضوية الزائرة.\n"
        "لعرض الفكرة المخفية أرسل: /vault الكود_السري",
        reply_markup=InlineKeyboardMarkup(keyboard),
    )


async def callbacks(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    query = update.callback_query
    await query.answer()
    cfg = load_config()
    data = query.data

    if data == "menu_wallets":
        rows = [
            [InlineKeyboardButton(w["name"], callback_data=f"wallet_{w['name']}")]
            for w in cfg["wallets"]
        ]
        await query.edit_message_text("اختر محفظتك:", reply_markup=InlineKeyboardMarkup(rows))

    elif data.startswith("wallet_"):
        wallet_name = data.replace("wallet_", "", 1)
        context.user_data["selected_wallet"] = wallet_name
        context.user_data["awaiting_address"] = True
        await query.edit_message_text(f"تم اختيار {wallet_name}. أرسل عنوان محفظتك الآن:")

    elif data.startswith("mem_"):
        mem = data.replace("mem_", "", 1)
        context.user_data["membership"] = mem
        wallet = context.user_data.get("selected_wallet", "بدون محفظة")
        addr = context.user_data.get("wallet_address", "وضع زائر")

        img_path = Path(__file__).with_name(cfg.get("game_image", "game1.png"))
        caption = (
            f"أهلًا بك — العضوية: {mem}\n"
            f"المحفظة: {wallet}\n"
            f"العنوان: {addr}"
        )
        if img_path.exists():
            with img_path.open("rb") as photo:
                await query.message.reply_photo(photo=photo, caption=caption)
        else:
            await query.message.reply_text(caption + "\n(ضع game1.png بجانب bot.py لإرسالها)")

    elif data == "ask_secret":
        await query.edit_message_text("أرسل الأمر: /vault الكود_السري")


async def handle_text(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    cfg = load_config()
    if context.user_data.get("awaiting_address"):
        addr = update.message.text.strip()
        if len(addr) < 6:
            await update.message.reply_text("العنوان قصير جدًا، أرسل عنوانًا صحيحًا.")
            return
        context.user_data["wallet_address"] = addr
        context.user_data["awaiting_address"] = False

        rows = [
            [InlineKeyboardButton(f"{m['name']} ({m['price']})", callback_data=f"mem_{m['name']}")]
            for m in cfg["memberships"]
        ]
        await update.message.reply_text(
            "تم حفظ العنوان. الآن اختر نوع العضوية:",
            reply_markup=InlineKeyboardMarkup(rows),
        )


async def vault(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    cfg = load_config()
    code = " ".join(context.args).strip()
    if code != cfg["secret_passcode"]:
        await update.message.reply_text("الكود السري غير صحيح.")
        return

    tiers_text = "\n".join(f"• {m['name']}: {m['price']}" for m in cfg["memberships"])
    await update.message.reply_text(
        f"🔓 {cfg['vault_summary']['title']}\n"
        f"المستويات: {cfg['total_levels']} | الهدف: {cfg['target_members']} عضو\n\n"
        f"{tiers_text}"
    )


def main() -> None:
    app = ApplicationBuilder().token(BOT_TOKEN).build()
    app.add_handler(CommandHandler("start", start))
    app.add_handler(CommandHandler("vault", vault))
    app.add_handler(CallbackQueryHandler(callbacks))
    app.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, handle_text))
    app.run_polling()


if __name__ == "__main__":
    main()