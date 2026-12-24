#!/usr/bin/env python3
"""
Phase 2: Config-driven Print-on-Demand product drop generator.
- Reads src/config/brand.config.json & src/data/products.json
- Uses google-genai (gemini-3.5-flash-lite) + Pydantic for structured product generation
- Renders a 1080x1350px (4:5) dark minimal promo card PNG with Pillow
- Appends the new product to src/data/products.json
- Optionally syncs with Printify REST API when PRINTIFY_API_TOKEN & PRINTIFY_SHOP_ID are set
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
from pathlib import Path
from typing import Literal

import requests
from PIL import Image, ImageDraw, ImageFont
from pydantic import BaseModel, Field

ROOT_DIR = Path(__file__).resolve().parent.parent
BRAND_CONFIG_PATH = ROOT_DIR / "src" / "config" / "brand.config.json"
PRODUCTS_JSON_PATH = ROOT_DIR / "src" / "data" / "products.json"
OUTPUT_DIR = ROOT_DIR / "scripts" / "output"
PROMO_IMAGE_PATH = OUTPUT_DIR / "latest_drop.png"
DROP_META_PATH = OUTPUT_DIR / "latest_drop.json"

GEMINI_MODEL = "gemini-3.5-flash-lite"


class GeneratedProductConcept(BaseModel):
    name: str = Field(
        description='Product title, e.g. \'"git push --force" Heavyweight Tee\''
    )
    category: Literal["tees", "caps", "hoodies"] = Field(
        description='Apparel category: "tees", "caps", or "hoodies"'
    )
    price: int = Field(
        ge=24,
        le=75,
        description="Retail price in USD (caps ~28, tees ~32-36, hoodies ~56-64)",
    )
    description: str = Field(
        description="Concise 1-2 sentence minimalist product description mentioning fabric weight/fit."
    )
    designCodeSnippet: str = Field(
        description="Short minimalist code/terminal/geek text printed on the item (max 2 lines, <= 24 chars per line)."
    )
    colors: list[str] = Field(
        min_length=2,
        max_length=3,
        description='2-3 dark/neutral colorway names, e.g. ["Obsidian Black", "Washed Charcoal"]',
    )
    sizes: list[str] = Field(
        min_length=1,
        max_length=5,
        description='Sizes list: ["S", "M", "L", "XL", "2XL"] for tees/hoodies or ["OSFA"] for caps',
    )


def hex_to_rgb(hex_color: str, fallback: tuple[int, int, int]) -> tuple[int, int, int]:
    cleaned = hex_color.strip().lstrip("#")
    if len(cleaned) == 6:
        try:
            return tuple(int(cleaned[i : i + 2], 16) for i in (0, 2, 4))  # type: ignore[return-value]
        except ValueError:
            pass
    return fallback


def slugify(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug or "minimal-drop-item"


def load_font(size: int, mono: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = (
        [
            "/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Medium.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf",
        ]
        if mono
        else [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
        ]
    )
    for path in candidates:
        if Path(path).exists():
            return ImageFont.truetype(path, size=size)
    return ImageFont.load_default()


def generate_concept_with_gemini(
    brand: dict, existing_products: list[dict]
) -> GeneratedProductConcept:
    from google import genai
    from google.genai import types

    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY environment variable is not set.")

    existing_snippets = [p.get("designCodeSnippet", "") for p in existing_products]
    existing_slugs = [p.get("slug", "") for p in existing_products]
    existing_names = [p.get("name", "") for p in existing_products]

    prompt = f"""
You are the Creative Director for {brand["brandName"]}.
Brand niche & tagline: "{brand["tagline"]}"
Aesthetic: Ultra-minimalist, dark monochrome luxury for AI engineers, Python/backend builders, and systems thinkers.

Create ONE brand-new Print-on-Demand apparel product concept.
Constraints:
- MUST NOT repeat or closely imitate any existing designCodeSnippet: {json.dumps(existing_snippets)}
- MUST NOT repeat any existing product name or slug: {json.dumps(existing_names)} / {json.dumps(existing_slugs)}
- Keep `designCodeSnippet` crisp, witty, and minimal (max 2 lines, max 24 characters per line).
- Match realistic pricing: caps ~$28, tees ~$32-$36, hoodies ~$56-$62.
- If category is "caps", `sizes` must be ["OSFA"]. Otherwise `sizes` must be ["S", "M", "L", "XL", "2XL"].
""".strip()

    client = genai.Client(api_key=api_key)
    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=GeneratedProductConcept,
            temperature=0.85,
        ),
    )

    if not response.text:
        raise RuntimeError("Gemini returned an empty response.")

    return GeneratedProductConcept.model_validate_json(response.text)


def generate_mock_concept(existing_products: list[dict]) -> GeneratedProductConcept:
    """Fallback concept used only with --mock for offline smoke testing."""
    existing_snippets = {p.get("designCodeSnippet", "") for p in existing_products}
    candidates = [
        GeneratedProductConcept(
            name='"rm -rf /sleep" Heavyweight Tee',
            category="tees",
            price=34,
            description="280 GSM combed organic cotton tee with a boxy architectural fit and matte bone print.",
            designCodeSnippet="rm -rf /sleep",
            colors=["Obsidian Black", "Washed Charcoal"],
            sizes=["S", "M", "L", "XL", "2XL"],
        ),
        GeneratedProductConcept(
            name='"async def dream()" Hoodie',
            category="hoodies",
            price=58,
            description="420 GSM French terry pullover built for late-night inference runs and quiet mornings.",
            designCodeSnippet="async def dream():\n    await ship()",
            colors=["Void Black", "Graphite"],
            sizes=["S", "M", "L", "XL", "2XL"],
        ),
    ]
    for c in candidates:
        if c.designCodeSnippet not in existing_snippets:
            return c
    return candidates[0]


def draw_apparel_wireframe(
    draw: ImageDraw.ImageDraw,
    category: str,
    snippet: str,
    bg_rgb: tuple[int, int, int],
    accent_rgb: tuple[int, int, int],
) -> None:
    """Draws a centered minimalist garment wireframe inside the 1080x1350 canvas."""
    garment_fill = (24, 24, 26)
    garment_stroke = (68, 66, 62)
    pocket_fill = (18, 18, 20)

    # Center coordinates for garment area
    cx, cy = 540, 620

    if category == "tees":
        # Scaled tee polygon centered at (cx, cy)
        pts = [
            (cx - 130, cy - 230),
            (cx - 65, cy - 245),
            (cx, cy - 215),
            (cx + 65, cy - 245),
            (cx + 130, cy - 230),
            (cx + 275, cy - 125),
            (cx + 215, cy - 10),
            (cx + 150, cy - 55),
            (cx + 150, cy + 250),
            (cx - 150, cy + 250),
            (cx - 150, cy - 55),
            (cx - 215, cy - 10),
            (cx - 275, cy - 125),
        ]
        draw.polygon(pts, fill=garment_fill, outline=garment_stroke, width=3)
        # Collar arc
        draw.arc(
            [cx - 68, cy - 260, cx + 68, cy - 195],
            start=10,
            end=170,
            fill=garment_stroke,
            width=3,
        )
        text_y = cy - 45

    elif category == "hoodies":
        # Hood
        hood_pts = [
            (cx - 100, cy - 190),
            (cx - 75, cy - 270),
            (cx + 75, cy - 270),
            (cx + 100, cy - 190),
        ]
        draw.polygon(hood_pts, fill=pocket_fill, outline=garment_stroke, width=3)
        # Body & sleeves
        body_pts = [
            (cx - 125, cy - 190),
            (cx + 125, cy - 190),
            (cx + 270, cy - 100),
            (cx + 250, cy + 165),
            (cx + 175, cy + 165),
            (cx + 160, cy - 35),
            (cx + 155, cy + 255),
            (cx - 155, cy + 255),
            (cx - 160, cy - 35),
            (cx - 175, cy + 165),
            (cx - 250, cy + 165),
            (cx - 270, cy - 100),
        ]
        draw.polygon(body_pts, fill=garment_fill, outline=garment_stroke, width=3)
        # Kangaroo pocket
        pocket_pts = [
            (cx - 105, cy + 110),
            (cx + 105, cy + 110),
            (cx + 125, cy + 215),
            (cx - 125, cy + 215),
        ]
        draw.polygon(pocket_pts, fill=pocket_fill, outline=garment_stroke, width=2)
        text_y = cy - 55

    else:  # caps
        # Crown
        draw.pieslice(
            [cx - 210, cy - 160, cx + 210, cy + 170],
            start=180,
            end=360,
            fill=garment_fill,
            outline=garment_stroke,
            width=3,
        )
        # Brim
        brim_pts = [
            (cx - 215, cy + 5),
            (cx + 215, cy + 5),
            (cx + 265, cy + 55),
            (cx, cy + 40),
            (cx - 245, cy + 55),
        ]
        draw.polygon(brim_pts, fill=pocket_fill, outline=garment_stroke, width=3)
        text_y = cy - 65

    # Render designCodeSnippet centered on the garment
    lines = snippet.split("\n")[:2]
    longest = max((len(line) for line in lines), default=1)
    font_size = 24 if longest <= 14 else 20 if longest <= 20 else 17
    snippet_font = load_font(font_size, mono=True)

    line_height = font_size + 12
    start_y = text_y - ((len(lines) - 1) * line_height) // 2
    for idx, line in enumerate(lines):
        draw.text(
            (cx, start_y + idx * line_height),
            line,
            fill=accent_rgb,
            font=snippet_font,
            anchor="mm",
        )


def render_promo_card(brand: dict, product: dict, out_path: Path) -> None:
    """Renders a 1080x1350px (4:5) vertical promo card PNG."""
    width, height = 1080, 1350
    bg_rgb = hex_to_rgb(brand.get("bgColor", "#121212"), (18, 18, 18))
    accent_rgb = hex_to_rgb(brand.get("accentColor", "#E6E0D4"), (230, 224, 212))
    muted_rgb = (150, 146, 138)
    border_rgb = (42, 42, 44)

    img = Image.new("RGB", (width, height), color=bg_rgb)
    draw = ImageDraw.Draw(img)

    # Subtle architectural grid
    for x in range(0, width, 54):
        draw.line([(x, 0), (x, height)], fill=(26, 26, 28), width=1)
    for y in range(0, height, 54):
        draw.line([(0, y), (width, y)], fill=(26, 26, 28), width=1)

    # Outer editorial frame
    draw.rectangle([48, 48, width - 48, height - 48], outline=border_rgb, width=2)

    # Top header bar
    mono_sm = load_font(22, mono=True)
    mono_md = load_font(28, mono=True)
    sans_lg = load_font(42, mono=False)
    mono_price = load_font(44, mono=True)

    draw.text((88, 96), brand["brandName"].upper(), fill=accent_rgb, font=mono_md, anchor="lm")
    draw.text(
        (width - 88, 96),
        f"NEW DROP // {product['category'].upper()}",
        fill=muted_rgb,
        font=mono_sm,
        anchor="rm",
    )
    draw.line([(88, 140), (width - 88, 140)], fill=border_rgb, width=2)

    # Wireframe mockup
    draw_apparel_wireframe(
        draw=draw,
        category=product["category"],
        snippet=product["designCodeSnippet"],
        bg_rgb=bg_rgb,
        accent_rgb=accent_rgb,
    )

    # Bottom spec block
    draw.line([(88, 980), (width - 88, 980)], fill=border_rgb, width=2)

    price_text = f"${product['price']}"
    price_bbox = draw.textbbox((0, 0), price_text, font=mono_price)
    price_width = price_bbox[2] - price_bbox[0]
    min_gap = 32
    max_title_width = (width - 88) - price_width - min_gap - 88

    # Try single-line title with gentle downscaling before wrapping to 2 lines
    title_text = product["name"].strip()
    title_font = sans_lg
    for size in (40, 36, 33, 30):
        candidate_font = load_font(size, mono=False)
        bbox = draw.textbbox((0, 0), title_text, font=candidate_font)
        if (bbox[2] - bbox[0]) <= max_title_width:
            title_font = candidate_font
            title_lines = [title_text]
            break
    else:
        title_font = load_font(32, mono=False)
        words = title_text.split()
        title_lines = []
        current = ""
        for word in words:
            trial = f"{current} {word}".strip()
            bbox = draw.textbbox((0, 0), trial, font=title_font)
            if (bbox[2] - bbox[0]) <= max_title_width or not current:
                current = trial
            else:
                title_lines.append(current)
                current = word
        if current:
            title_lines.append(current)
        if len(title_lines) > 2:
            second = title_lines[1]
            while len(second) > 3:
                bbox = draw.textbbox((0, 0), f"{second}...", font=title_font)
                if (bbox[2] - bbox[0]) <= max_title_width:
                    break
                second = second[:-1].rstrip()
            title_lines = [title_lines[0], f"{second}..."]

    if len(title_lines) == 1:
        draw.text((88, 1045), title_lines[0], fill=accent_rgb, font=title_font, anchor="lm")
        draw.text(
            (width - 88, 1045),
            price_text,
            fill=accent_rgb,
            font=mono_price,
            anchor="rm",
        )
        colors_y = 1118
    else:
        draw.text((88, 1024), title_lines[0], fill=accent_rgb, font=title_font, anchor="lm")
        draw.text((88, 1066), title_lines[1], fill=accent_rgb, font=title_font, anchor="lm")
        draw.text(
            (width - 88, 1045),
            price_text,
            fill=accent_rgb,
            font=mono_price,
            anchor="rm",
        )
        colors_y = 1126

    # Snippet pill & colors
    colors_str = "  ·  ".join(product["colors"])
    draw.text((88, colors_y), colors_str.upper(), fill=muted_rgb, font=mono_sm, anchor="lm")

    # Footer CTA
    draw.line([(88, 1185), (width - 88, 1185)], fill=border_rgb, width=1)
    site_host = brand.get("mainSiteUrl", "https://zenithwebcraft.com").replace("https://", "")
    shop_host = f"shop.{site_host}" if not site_host.startswith("shop.") else site_host
    draw.text((88, 1242), shop_host, fill=accent_rgb, font=mono_md, anchor="lm")
    draw.text(
        (width - 88, 1242),
        brand.get("socialHandle", "@zenithwebcraft"),
        fill=muted_rgb,
        font=mono_sm,
        anchor="rm",
    )

    out_path.parent.mkdir(parents=True, exist_ok=True)
    img.save(out_path, format="PNG", optimize=True)


def sync_to_printify(product: dict, brand: dict) -> str | None:
    """
    Ready-to-enable Printify REST API helper.
    Runs only when PRINTIFY_API_TOKEN and PRINTIFY_SHOP_ID are present in env.
    """
    token = os.environ.get("PRINTIFY_API_TOKEN", "").strip()
    shop_id = os.environ.get("PRINTIFY_SHOP_ID", "").strip()

    if not token or not shop_id:
        print(
            "[printify] PRINTIFY_API_TOKEN or PRINTIFY_SHOP_ID not set — skipping Printify API sync."
        )
        return None

    # Default blueprint mapping (Bella+Canvas 3001 Tee / Gildan 18500 Hoodie / Yupoong Cap)
    blueprint_map = {
        "tees": {"blueprint_id": 12, "print_provider_id": 99},
        "hoodies": {"blueprint_id": 77, "print_provider_id": 99},
        "caps": {"blueprint_id": 100, "print_provider_id": 99},
    }
    bp = blueprint_map.get(product["category"], blueprint_map["tees"])

    url = f"https://api.printify.com/v1/shops/{shop_id}/products.json"
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
    }
    payload = {
        "title": product["name"],
        "description": f"{product['description']} ({brand['brandName']})",
        "blueprint_id": bp["blueprint_id"],
        "print_provider_id": bp["print_provider_id"],
        "variants": [{"id": 17390, "price": product["price"] * 100, "is_enabled": True}],
        "print_areas": [],
    }

    resp = requests.post(url, headers=headers, json=payload, timeout=20)
    if resp.ok:
        data = resp.json()
        printify_id = str(data.get("id", ""))
        print(f"[printify] Created draft product on Printify: {printify_id}")
        return printify_id

    print(
        f"[printify] Warning: Printify API returned {resp.status_code}: {resp.text[:200]}"
    )
    return None


def next_product_id(brand_name: str, category: str, existing: list[dict]) -> str:
    prefix_letters = "".join(w[0] for w in brand_name.split() if w)[:3].lower() or "pod"
    cat_short = {"tees": "tee", "caps": "cap", "hoodies": "hoodie"}.get(category, "item")
    num = len(existing) + 1
    existing_ids = {p.get("id") for p in existing}
    while True:
        candidate = f"{prefix_letters}-{cat_short}-{num:03d}"
        if candidate not in existing_ids:
            return candidate
        num += 1


def unique_slug(name: str, existing: list[dict]) -> str:
    base = slugify(name)
    existing_slugs = {p.get("slug") for p in existing}
    if base not in existing_slugs:
        return base
    i = 2
    while f"{base}-{i}" in existing_slugs:
        i += 1
    return f"{base}-{i}"


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate a new POD drop product.")
    parser.add_argument(
        "--mock",
        action="store_true",
        help="Use offline mock concept instead of calling Gemini API (for local testing).",
    )
    args = parser.parse_args()

    brand = json.loads(BRAND_CONFIG_PATH.read_text(encoding="utf-8"))
    existing_products: list[dict] = json.loads(PRODUCTS_JSON_PATH.read_text(encoding="utf-8"))

    if args.mock:
        print("[generator] Running in --mock mode (skipping Gemini API call).")
        concept = generate_mock_concept(existing_products)
    else:
        print(f"[generator] Calling {GEMINI_MODEL} for a new {brand['brandName']} drop...")
        concept = generate_concept_with_gemini(brand, existing_products)

    new_product = {
        "id": next_product_id(brand["brandName"], concept.category, existing_products),
        "slug": unique_slug(concept.name, existing_products),
        "name": concept.name,
        "category": concept.category,
        "price": concept.price,
        "description": concept.description,
        "designCodeSnippet": concept.designCodeSnippet,
        "colors": concept.colors,
        "sizes": concept.sizes,
        "imageUrl": "",
        "printProviderId": f"pf_pending_{concept.category}",
    }

    # Optional Printify sync
    printify_id = sync_to_printify(new_product, brand)
    if printify_id:
        new_product["printProviderId"] = printify_id

    # Render 1080x1350 promo PNG
    render_promo_card(brand, new_product, PROMO_IMAGE_PATH)
    print(f"[generator] Rendered 4:5 promo card -> {PROMO_IMAGE_PATH}")

    # Persist to src/data/products.json
    updated_products = [*existing_products, new_product]
    PRODUCTS_JSON_PATH.write_text(
        json.dumps(updated_products, indent=2) + "\n", encoding="utf-8"
    )
    print(f"[generator] Appended {new_product['id']} ({new_product['name']}) to products.json")

    # Save drop metadata for Telegram script
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    DROP_META_PATH.write_text(json.dumps(new_product, indent=2) + "\n", encoding="utf-8")

    return 0


if __name__ == "__main__":
    sys.exit(main())
