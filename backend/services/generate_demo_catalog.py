"""
Generates a structured, professional Merchant Catalog PDF for Cairn Studio demo.
Contains Merchant Profile (Name, Vendor ID, GSTIN, Address) and a table of products
with Item ID / SKU, Name, Description, Specs, Category, Price in INR, and Stock Units.
"""

import os
import csv
import html
import random
from reportlab.lib.pagesizes import legal, landscape
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

DATA_PATH = os.path.join(os.path.dirname(__file__), "demo_catalog_data.csv")

CATEGORY_TEMPLATES = {
    "Electronics": [
        ("Smartphone", ["Samsung Galaxy A55 5G", "Google Pixel 8a", "OnePlus Nord CE 4", "Motorola Edge 50 Fusion", "Xiaomi Redmi Note 13 Pro"]),
        ("Computer & Laptop", ["Lenovo IdeaPad Slim 5", "ASUS Vivobook 15 OLED", "Acer Swift Go 14", "HP Pavilion Plus 14", "Dell Inspiron 14"]),
        ("Keyboard & Mouse", ["Logitech G Pro X Mechanical Keyboard", "Keychron K8 Pro Mechanical Keyboard", "Logitech MX Keys S Keyboard", "Razer Pro Click Mouse", "Logitech MX Master 3S Mouse"]),
        ("Audio", ["Sony WH-1000XM5 Headphones", "Sennheiser Momentum 4 Wireless Headphones", "JBL Tune 770NC Headphones", "Bose QuietComfort Ultra Headphones", "Audio-Technica ATH-M50x Headphones"]),
        ("Computer Accessories", ["Anker 8-in-1 USB-C Hub", "Logitech Brio 4K Webcam", "Samsung T7 Shield Portable SSD", "SanDisk Extreme Portable SSD", "Belkin USB-C GaN Charger"]),
        ("Smartphone Accessories", ["Anker MagGo Wireless Charger", "Spigen Rugged Armor Phone Case", "Belkin BoostCharge Power Bank", "Anker USB-C Power Bank", "Samsung 25W USB-C Charger"]),
        ("Gaming", ["Sony PlayStation 5 Slim Console", "Xbox Wireless Controller", "Nintendo Switch OLED Console", "Logitech G502 X Gaming Mouse", "SteelSeries Arctis Nova 7 Headset"]),
    ],
    "Home & Kitchen": [
        ("Home Appliances", ["Philips Air Fryer 6.2L", "Dyson V8 Cordless Vacuum", "Philips 5000 Series Blender", "Havells Room Heater 2000W", "Eureka Forbes Wet Dry Vacuum"]),
        ("Kitchenware", ["Borosilicate Glass Storage Set", "Prestige Omega Deluxe Cookware Set", "Wonderchef Nutri Blend Mixer", "Milton Stainless Steel Flask", "Bergner Cast Iron Skillet"]),
        ("Furniture", ["Ikea Markus Office Chair", "Green Soul Zodiac Pro Chair", "Wakefit Study Desk 120cm", "Urban Ladder Teak Bookshelf", "Featherlite Liberate Office Chair"]),
        ("Home Decor", ["Ikea Fado Table Lamp", "Chumbak Ceramic Planter Set", "Fabindia Handwoven Cushion Cover", "Home Centre Wall Clock", "Ikea Sinnerlig Pendant Lamp"]),
    ],
    "Fashion & Lifestyle": [
        ("Clothing", ["Levi's 511 Slim Fit Jeans", "Uniqlo Oxford Button Down Shirt", "Adidas Essentials Cotton Hoodie", "Nike Dri-FIT Training T-Shirt", "H&M Relaxed Fit Overshirt"]),
        ("Footwear", ["Nike Air Max SC Running Shoes", "Adidas Ultraboost Light Shoes", "Puma Suede Classic Sneakers", "New Balance 574 Core Sneakers", "ASICS Gel-Kayano 30 Running Shoes"]),
        ("Beauty & Personal Care", ["Philips OneBlade Face Trimmer", "Braun Series 5 Electric Shaver", "Dyson Airwrap Multi-Styler", "Cetaphil Gentle Skin Cleanser 500ml", "The Ordinary Niacinamide 10% Serum"]),
        ("Travel Accessories", ["American Tourister 55cm Cabin Trolley", "Samsonite Guardit 2.0 Laptop Backpack", "Wildcraft 45L Travel Backpack", "Pacsafe RFID Travel Wallet", "Decathlon Forclaz Travel Organizer"]),
        ("Fitness & Sports", ["Decathlon Domyos Adjustable Dumbbells", "Fitbit Charge 6 Fitness Tracker", "Garmin Forerunner 255 Watch", "Boldfit Yoga Mat 6mm", "Nivia Storm Football Size 5"]),
    ],
    "Books & Office": [
        ("Books & Stationery", ["Oxford Advanced Learner's Dictionary", "Moleskine Classic Notebook Large", "Parker Jotter Stainless Steel Pen", "Faber-Castell Polychromos Pencil Set", "Classmate Pulse Notebook Pack"]),
    ],
}

MERCHANTS = [
    ("VEN-BLR-001", "TechHub Indiranagar (Demo offers)", 0.94, 0.06, 2),
    ("VEN-BLR-002", "GadgetPoint Koramangala (Demo offers)", 0.89, 0.02, 5),
    ("VEN-BLR-003", "Byte Bazaar HSR (Demo offers)", 0.97, 0.10, 3),
    ("VEN-BLR-004", "ElectroMart Whitefield (Demo offers)", 0.86, 0.00, 7),
]


def build_demo_records():
    random.seed(20261129)
    products = []
    for category, groups in CATEGORY_TEMPLATES.items():
        for subcategory, names in groups:
            for name in names:
                base_price = random.randrange(700, 145000, 100)
                brand = name.split()[0].replace("Levi's", "Levis")
                products.append({
                "product_id": "prod-" + __import__("hashlib").sha1(name.lower().encode()).hexdigest()[:16],
                    "product_name": name, "brand": brand, "category": category,
                    "subcategory": subcategory,
                    "description": f"Illustrative demo listing for {name}.",
                    "specifications": ("Illustrative silent switch variant; verify exact switch type with the manufacturer." if "Silent Switch Variant" in name else "Illustrative product description; verify model specifications with the manufacturer."),
                    "features": "Demo catalogue record; features not independently verified.",
                    "base_price": base_price,
                })

    records = []
    offer_num = 0
    for product_index, product in enumerate(products):
        # Every product has at least two competing offers; selected products have four.
        count = 4 if product_index % 5 == 0 else 2
        merchant_order = random.sample(MERCHANTS, count)
        product_offer_base = offer_num
        for idx, (merchant_id, merchant_name, rating, delivery_fee, days) in enumerate(merchant_order):
            variance = [0.92, 1.0, 1.07, 1.12][idx]
            price = round(product["base_price"] * variance / 10) * 10
            records.append({
                **{k: v for k, v in product.items() if k != "base_price"},
                "offer_id": f"DEMO-O-{product_offer_base + idx + 1:05d}",
                "merchant_id": merchant_id, "merchant_name": merchant_name,
                "price_inr": int(price), "mrp_inr": int(round(price * 1.12 / 10) * 10),
                "stock": random.randint(2, 40), "shipping_charge_inr": int(delivery_fee * 100),
                "estimated_delivery_days": days,
                "merchant_rating_demo": rating,
                "warranty": "See manufacturer; demo seller terms not verified.",
                "return_policy": "Illustrative: 7-day return window; confirm with seller.",
                "pros_demo": "Illustrative seller information; verify before purchase.",
                "cons_demo": "Illustrative seller information; verify before purchase.",
                "image_reference": "No product image supplied; illustrative catalogue record.",
                "data_status": "DEMO DATA - merchant, price, stock, rating and fulfilment are simulated",
            })
            offer_num += 1
    initial_offer_count = len(records)
    variant_suffixes = {
        "Smartphone": ["128GB Variant (Demo)", "256GB Variant (Demo)", "Graphite Color Variant (Demo)", "Blue Color Variant (Demo)"],
        "Computer & Laptop": ["16GB RAM Variant (Demo)", "32GB RAM Variant (Demo)", "512GB SSD Variant (Demo)", "1TB SSD Variant (Demo)"],
        "Keyboard & Mouse": ["Silent Switch Variant (Demo)", "Linear Switch Variant (Demo)", "White Color Variant (Demo)", "Compact Layout Variant (Demo)"],
        "Audio": ["Black Color Variant (Demo)", "Silver Color Variant (Demo)", "USB-C Variant (Demo)", "Wireless Variant (Demo)"],
        "Computer Accessories": ["USB-C Variant (Demo)", "1TB Variant (Demo)", "2TB Variant (Demo)", "Black Color Variant (Demo)"],
        "Smartphone Accessories": ["USB-C Variant (Demo)", "5000mAh Variant (Demo)", "10000mAh Variant (Demo)", "Black Color Variant (Demo)"],
        "Gaming": ["Wireless Variant (Demo)", "Black Color Variant (Demo)", "White Color Variant (Demo)", "Bundle Variant (Demo)"],
        "Home Appliances": ["4L Capacity Variant (Demo)", "6L Capacity Variant (Demo)", "1500W Variant (Demo)", "2000W Variant (Demo)"],
        "Kitchenware": ["1.5L Variant (Demo)", "2L Variant (Demo)", "3-Piece Set Variant (Demo)", "5-Piece Set Variant (Demo)"],
        "Furniture": ["120cm Variant (Demo)", "140cm Variant (Demo)", "Black Color Variant (Demo)", "Natural Finish Variant (Demo)"],
        "Home Decor": ["Warm White Variant (Demo)", "Natural Finish Variant (Demo)", "Small Size Variant (Demo)", "Large Size Variant (Demo)"],
        "Clothing": ["Size M Variant (Demo)", "Size L Variant (Demo)", "Size XL Variant (Demo)", "Navy Color Variant (Demo)"],
        "Footwear": ["UK Size 8 Variant (Demo)", "UK Size 9 Variant (Demo)", "UK Size 10 Variant (Demo)", "Black Color Variant (Demo)"],
        "Beauty & Personal Care": ["100ml Variant (Demo)", "200ml Variant (Demo)", "Travel Size Variant (Demo)", "Twin Pack Variant (Demo)"],
        "Travel Accessories": ["55cm Variant (Demo)", "Cabin Size Variant (Demo)", "Black Color Variant (Demo)", "Navy Color Variant (Demo)"],
        "Fitness & Sports": ["5kg Variant (Demo)", "10kg Variant (Demo)", "Size 5 Variant (Demo)", "Blue Color Variant (Demo)"],
        "Books & Stationery": ["Paperback Variant (Demo)", "Hardcover Variant (Demo)", "A5 Size Variant (Demo)", "Pack of 3 Variant (Demo)"],
    }
    variant_index = 0
    while len(records) < 1000:
        # Add alternate model variants using real product family names, not random names.
        source = products[variant_index % len(products)]
        variant = dict(source)
        suffix_options = variant_suffixes[source["subcategory"]]
        suffix = suffix_options[(variant_index // len(products)) % len(suffix_options)]
        variant["product_name"] = f"{source['product_name']} - {suffix}"
        variant["product_id"] = "prod-" + __import__("hashlib").sha1(variant["product_name"].lower().encode()).hexdigest()[:16]
        variant["base_price"] = source["base_price"]
        seller_count = min(4, 1000 - len(records))
        for seller_index, (merchant_id, merchant_name, rating, fee, days) in enumerate(random.sample(MERCHANTS, seller_count)):
            price = round(variant["base_price"] * (0.90 + seller_index * 0.07) / 10) * 10
            records.append({
                **{k: v for k, v in variant.items() if k != "base_price"},
                "offer_id": "", "merchant_id": merchant_id, "merchant_name": merchant_name,
                "price_inr": int(price), "mrp_inr": int(round(price * 1.12 / 10) * 10),
                "stock": random.randint(2, 40), "shipping_charge_inr": int(fee * 100),
                "estimated_delivery_days": days, "merchant_rating_demo": rating,
                "warranty": "See manufacturer; demo seller terms not verified.",
                "return_policy": "Illustrative: 7-day return window; confirm with seller.",
                "pros_demo": "Illustrative seller information; verify before purchase.",
                "cons_demo": "Illustrative seller information; verify before purchase.",
                "image_reference": "No product image supplied; illustrative catalogue record.",
                "data_status": "DEMO DATA - merchant, price, stock, rating and fulfilment are simulated",
            })
        offer_num += seller_count
        variant_index += 1
    by_product = {}
    for row in records:
        by_product.setdefault(row["product_id"], []).append(row)
    for product_id, offers in list(by_product.items()):
        if len(offers) == 1:
            duplicate = dict(offers[0])
            merchant_index = next(i for i, m in enumerate(MERCHANTS) if m[0] == duplicate["merchant_id"])
            alt = MERCHANTS[(merchant_index + 1) % len(MERCHANTS)]
            duplicate.update({"offer_id": "", "merchant_id": alt[0], "merchant_name": alt[1],
                              "price_inr": int(round(duplicate["price_inr"] * 1.06 / 10) * 10),
                              "mrp_inr": int(round(duplicate["price_inr"] * 1.06 * 1.12 / 10) * 10),
                              "merchant_rating_demo": alt[2], "shipping_charge_inr": int(alt[3] * 100),
                              "estimated_delivery_days": alt[4]})
            records.append(duplicate)
    for number, row in enumerate(records, 1):
        row["offer_id"] = f"DEMO-O-{number:05d}"
    return records

def generate_pdf(output_path: str, records=None):
    records = records or build_demo_records()
    csv_path = os.path.splitext(output_path)[0] + ".csv"
    with open(csv_path, "w", newline="", encoding="utf-8-sig") as csv_file:
        writer = csv.DictWriter(csv_file, fieldnames=list(records[0].keys()))
        writer.writeheader()
        writer.writerows(records)
    os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
    doc = SimpleDocTemplate(
        output_path,
        pagesize=landscape(legal),
        rightMargin=36,
        leftMargin=36,
        topMargin=36,
        bottomMargin=36
    )
    styles = getSampleStyleSheet()

    header_style = ParagraphStyle(
        'MerchantHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=18,
        leading=22,
        textColor=colors.HexColor('#1F4D3A')
    )
    sub_style = ParagraphStyle(
        'MerchantSub',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=colors.HexColor('#4A5568')
    )
    cell_bold_white = ParagraphStyle(
        'CellBoldWhite',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=12,
        textColor=colors.white
    )
    cell_bold = ParagraphStyle(
        'CellBold',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=12,
        textColor=colors.HexColor('#1A202C')
    )
    cell_normal = ParagraphStyle(
        'CellNormal',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=11,
        textColor=colors.HexColor('#2D3748')
    )
    cell_spec = ParagraphStyle(
        'CellSpec',
        parent=styles['Normal'],
        fontName='Helvetica-Oblique',
        fontSize=8,
        leading=10,
        textColor=colors.HexColor('#718096')
    )

    elements = []
    elements.append(Paragraph('Cairn Multi-Merchant Demo Catalog', header_style))
    elements.append(Paragraph(f'{len(records)} simulated seller offers across consumer categories. Product facts, prices, stock, ratings and seller terms are illustrative demo data, not verified listings.', sub_style))
    elements.append(Spacer(1, 10))

    # Products Table with separate SKU, Name, Specs, Category, Price, Stock columns
    headers = ['Offer ID', 'Product ID', 'Product Name', 'Merchant ID', 'Merchant Name', 'Brand', 'Specifications', 'Category', 'Price / MRP (INR)', 'Stock', 'Shipping (INR)', 'ETA', 'Warranty & returns']

    # The checked-in catalogue artifact is a compact index. The CSV contains all
    # offer fields and can be uploaded/imported by merchant offer ingestion.
    products_data = [[r["offer_id"], r["product_id"], r["product_name"], r["merchant_id"], r["merchant_name"], r["brand"], r["specifications"], r["category"] + " / " + r["subcategory"], f"INR {r['price_inr']} / {r['mrp_inr']}", str(r["stock"]), str(r["shipping_charge_inr"]), f"{r['estimated_delivery_days']} days", f"{r['warranty']} {r['return_policy']}"] for r in records]
    table_rows = []
    # Header row
    table_rows.append([Paragraph(f'<b>{h}</b>', cell_bold_white) for h in headers])

    for row in products_data:
        table_rows.append([Paragraph(html.escape(str(value)), cell_bold if idx in (0, 8) else cell_spec if idx in (6, 12) else cell_normal) for idx, value in enumerate(row)])

    col_widths = [50, 82, 130, 68, 110, 56, 120, 82, 74, 34, 46, 42, 130]
    t_prod = Table(table_rows, colWidths=col_widths, repeatRows=1)
    t_prod.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#1F4D3A')),
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('LEFTPADDING', (0,0), (-1,-1), 5),
        ('RIGHTPADDING', (0,0), (-1,-1), 5),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E0')),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor('#F8FAF9')])
    ]))

    elements.append(t_prod)
    elements.append(Spacer(1, 14))

    # Footer notes
    elements.append(Paragraph('<b>Demo data notice:</b> Merchant profiles, offers, prices, stock, ratings, delivery estimates and return terms are simulated. Product name examples and categories are for catalogue testing; verify product details with manufacturers before real sales.', sub_style))

    elements.append(PageBreak())
    elements.append(Paragraph('Machine-readable offer rows', header_style))
    elements.append(Paragraph('Each OFFER_ROW contains offer ID, canonical product ID, product name, merchant ID, merchant name, brand, category, price, stock, specifications, shipping, delivery estimate, warranty, return policy and image reference in that order.', sub_style))
    machine_style = ParagraphStyle('MachineOffer', parent=styles['Normal'], fontName='Courier', fontSize=3.5, leading=4.2, textColor=colors.HexColor('#2D3748'))
    machine_rows = []
    for record in records:
        values = [record['offer_id'], record['product_id'], record['product_name'], record['merchant_id'], record['merchant_name'], record['brand'], record['category'] + ' / ' + record['subcategory'], str(record['price_inr']), str(record['stock']), record['specifications'], str(record['shipping_charge_inr']), str(record['estimated_delivery_days']), record['warranty'], record['return_policy'], record['image_reference']]
        machine_line = 'OFFER_ROW|' + '|'.join(str(value).replace('|', '/').replace('\n', ' ') for value in values)
        machine_rows.append([Paragraph(html.escape(machine_line), machine_style)])
    elements.append(Table(machine_rows, colWidths=[936], repeatRows=0))

    doc.build(elements)
    print(f"Generated {len(records)} offer records: {output_path} and {csv_path}")
    print(f"Generated PDF at {output_path}")

if __name__ == '__main__':
    catalogue_records = build_demo_records()
    generate_pdf('public/demo_merchant_catalog.pdf', catalogue_records)
    sample_records = []
    for sku, name, specs, category, price, stock in [
        ("SKU-AURA-801", "Aura Pro Silent Mechanical Keyboard", "Solid Walnut Chassis | Hot-swappable switches | PBT Keycaps", "Hardware", 12499, 25),
        ("SKU-AURA-802", "Aura Studio Monitor 4K Ultra-Wide", "34-inch Curved IPS | USB-C 90W Power Delivery", "Hardware", 48500, 10),
        ("SKU-AURA-803", "Aura Acoustic ANC Wireless Headphones", "Planar Magnetic Drivers | Hybrid ANC | 45-Hour Battery", "Audio", 24990, 18),
        ("SKU-AURA-804", "Aura Minimalist Japanese Pour-Over Stand", "Cast Brass & Smoked Oak Base | Borosilicate Carafe 700ml", "Kitchen", 3650, 30),
        ("SKU-AURA-805", "Aura Ergonomic Linen Task Armchair", "Natural European Linen | Synchronous Tilt Mechanism", "Living", 18900, 12),
        ("SKU-AURA-806", "Aura Heavyweight Organic Cotton Overshirt", "450 GSM Organic Cotton | Botanical Indigo Dye", "Apparel", 4200, 40),
    ]:
        sample_records.append({
            "offer_id": sku, "product_id": "prod-" + __import__("hashlib").sha1(name.lower().encode()).hexdigest()[:16],
            "product_name": name, "brand": "Aura", "category": category, "subcategory": category,
            "description": "Illustrative sample catalog product.", "specifications": specs,
            "features": "Sample catalog fields; verify before purchase.", "merchant_id": "VEN-BLR-001",
            "merchant_name": "Aura Craft & Tech Studios", "price_inr": price,
            "mrp_inr": int(price * 1.12), "stock": stock, "shipping_charge_inr": 0,
            "estimated_delivery_days": 2, "merchant_rating_demo": 0.95,
            "warranty": "Illustrative; confirm with merchant.",
            "return_policy": "Illustrative; confirm with merchant.",
            "pros_demo": "Illustrative sample data.", "cons_demo": "Illustrative sample data.",
            "image_reference": "No product image supplied.", "data_status": "DEMO DATA",
        })
    generate_pdf('public/sample_merchant_catalog.pdf', sample_records)
