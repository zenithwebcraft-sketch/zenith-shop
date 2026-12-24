#!/usr/bin/env python3
"""
Phase 2: Send the latest generated drop promo card & Instagram caption to Telegram.
- Reads TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID from environment (exits 0 if missing).
- Sends 4:5 promo PNG via sendPhoto (no parse_mode).
- Sends ready-to-paste plain-text Instagram caption via sendMessage.
"""

from __future__ import annotations

import json
import os
import sys
from pathlib import Path

import requests

ROOT_DIR = Path(__file__).resolve().parent.parent
BRAND_CONFIG_PATH = ROOT_DIR / "src" / "config" / "brand.config.json"
PRODUCTS_JSON_PATH = ROOT_DIR / "src" / "data" / "products.json"
PROMO_IMAGE_PATH = ROOT_DIR / "scripts" / "output" / "latest_drop.png"
DROP_META_PATH = ROOT_DIR / "scripts" / "output" / "latest_drop.json"


def build_shop_url(brand: dict) -> str:
    main_url = brand.get("mainSiteUrl", "https://zenithwebcraft.com").rstrip("/")
    host = main_url.replace("https://", "").replace("http://", "")
    if host.startswith("shop."):
        return f"https://{host}"
    return f"https://shop.{host}"


def build_instagram_caption(brand: dict, product: dict) -> str:
    shop_url = build_shop_url(brand)
    colors = " / ".join(product.get("colors", []))
    snippet = product.get("designCodeSnippet", "").replace("\n", " ")
    handle = brand.get("socialHandle", "@zenithwebcraft")

    return (
        f"NEW DROP: {product['name']} (${product['price']})\n\n"
        f"{product['description']}\n\n"
        f"Print: {snippet}\n"
        f"Colorways: {colors}\n\n"
        f"Available now at {shop_url}\n\n"
        f"{handle} #devapparel #minimalistgear #aiengineer #buildinpublic #techwear"
    )


def main() -> int:
    bot_token = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
    chat_id = os.environ.get("TELEGRAM_CHAT_ID", "").strip()

    if not bot_token or not chat_id:
        print(
            "[telegram] TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not set — skipping Telegram notification."
        )
        return 0

    if not PROMO_IMAGE_PATH.exists():
        print(f"[telegram] Promo image not found at {PROMO_IMAGE_PATH} — skipping.")
        return 0

    brand = json.loads(BRAND_CONFIG_PATH.read_text(encoding="utf-8"))
    if DROP_META_PATH.exists():
        product = json.loads(DROP_META_PATH.read_text(encoding="utf-8"))
    else:
        products = json.loads(PRODUCTS_JSON_PATH.read_text(encoding="utf-8"))
        product = products[-1]

    base_url = f"https://api.telegram.org/bot{bot_token}"

    # 1. Send 4:5 promo image via sendPhoto (no parse_mode)
    with PROMO_IMAGE_PATH.open("rb") as photo_file:
        photo_resp = requests.post(
            f"{base_url}/sendPhoto",
            data={
                "chat_id": chat_id,
                "caption": f"{brand['brandName']} — New Drop: {product['name']} (${product['price']})",
            },
            files={"photo": ("latest_drop.png", photo_file, "image/png")},
            timeout=30,
        )
    photo_resp.raise_for_status()
    print("[telegram] Sent 4:5 promo card via sendPhoto.")

    # 2. Send separate plain-text Instagram caption via sendMessage
    ig_caption = build_instagram_caption(brand, product)
    msg_resp = requests.post(
        f"{base_url}/sendMessage",
        json={
            "chat_id": chat_id,
            "text": ig_caption,
            "disable_web_page_preview": True,
        },
        timeout=20,
    )
    msg_resp.raise_for_status()
    print("[telegram] Sent ready-to-paste Instagram caption via sendMessage.")

    return 0


if __name__ == "__main__":
    sys.exit(main())
