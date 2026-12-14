from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup, WebAppInfo
from telegram.ext import Application, CommandHandler, CallbackQueryHandler, ContextTypes

TOKEN = "9274683333:AAFsu5QAJYuGUoKWGWkzFlLJvfruMfMOV70"
WEB_APP_URL = "https://bananajuce.github.io/Care-Aid-Trade/"

TON_ADDRESS = "UQDnyDuFLKyxXNZk-cQZUmZiDK9QRfEM8PpwMMfkG0Jab1B8"
TRON_ADDRESS = "TEowJSokuwv43nPYbYD7J7ff5xZdodBPtE"

app = Application.builder().token(TOKEN).build()


async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    first_name = update.effective_user.first_name or "صديقنا"

    welcome_text = (
        f"🌟 **مرحباً بك {first_name} | Welcome {first_name}!** 🌟\n\n"
        "أهلاً بك في **مدينة الخير والعطاء (CARE City)** — منظومة تجمع بين **العمل الإنساني على أرض الواقع** وبين **التعدين والفرص الاستثمارية المنظمة**.\n\n"
        "👇 **اضغط على الزر بالأسفل لفتح المدينة وبدء اللعب الآن:**"
    )

    keyboard = [
        [
            InlineKeyboardButton(
                "🏙️ افتح مدينة الخير والتعدين | Launch App",
                web_app=WebAppInfo(url=WEB_APP_URL)
            )
        ],
        [
            InlineKeyboardButton("💎 عناوين المساهمة (TON / TRON)", callback_data="wallets_info"),
            InlineKeyboardButton("📖 ملخص الخطة | Roadmap", callback_data="plan_info")
        ]
    ]

    await update.message.reply_text(
        welcome_text,
        parse_mode="Markdown",
        reply_markup=InlineKeyboardMarkup(keyboard)
    )


async def callbacks(update: Update, context: ContextTypes.DEFAULT_TYPE):
    query = update.callback_query
    await query.answer()

    if query.data == "wallets_info":
        text = (
            "💎 **المساهمة في الخير واستكمال تطوير البوت**\n\n"
            f"🔹 **TON:**\n`{TON_ADDRESS}`\n\n"
            f"🔸 **TRON:**\n`{TRON_ADDRESS}`"
        )
    else:
        text = (
            "📖 **ملخص خارطة الطريق | Roadmap Summary**\n\n"
            "• **الشهر 1–2:** تعليم وتفعيل بـ **3$ TON**.\n"
            "• **الشهر 3:** تعدين يومي (**1,000 قطعة/يوم** بسعر `$0.0000018`) حتى 150,000 قطعة.\n"
            "• **الشهر 8:** الإدراج الرسمي بسعر **$1.8** وفتح السحب.\n"
            "• **المساهمون ($35–$2,000):** احتساب 150,000 قطعة كـ **16.2 قطعة** (`$29.16`) + إيردروب من **5 إلى 500 قطعة**."
        )

    kb = [
        [InlineKeyboardButton("🏙️ فتح التطبيق المصغر", web_app=WebAppInfo(url=WEB_APP_URL))],
        [InlineKeyboardButton("🔙 رجوع", callback_data="back_home")]
    ]
    await query.edit_message_text(text, parse_mode="Markdown", reply_markup=InlineKeyboardMarkup(kb))


app.add_handler(CommandHandler("start", start))
app.add_handler(CallbackQueryHandler(callbacks))

print("CARE City Bot is running...")
app.run_polling()