"""
Generates a structured, professional Merchant Catalog PDF for Cairn Studio demo.
Contains Merchant Profile (Name, Vendor ID, GSTIN, Address) and a table of products
with Item ID / SKU, Name, Description, Specs, Category, Price in INR, and Stock Units.
"""

import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

def generate_pdf(output_path: str):
    os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
    doc = SimpleDocTemplate(
        output_path,
        pagesize=letter,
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
    elements.append(Paragraph('Cairn Verified Merchant Catalog', header_style))
    elements.append(Paragraph('Official Artisan & OEM Supplier Registry | Pre-Audited Inventory Feed', sub_style))
    elements.append(Spacer(1, 10))

    # Merchant Info Block
    merchant_info = [
        [Paragraph('<b>Merchant Name:</b> Aura Craft & Tech Studios', cell_normal), Paragraph('<b>Vendor ID:</b> VEN-BLR-001 (Indiranagar OEM)', cell_normal)],
        [Paragraph('<b>GSTIN:</b> 29ABCDE1234F1Z5 | Verified Partner', cell_normal), Paragraph('<b>Fulfillment:</b> Local Bengaluru Escrow Delivery (Same-Day)', cell_normal)],
        [Paragraph('<b>Governance Rating:</b> 100% Policy Compliant', cell_normal), Paragraph('<b>Contact:</b> merchant-support@cairn-oem.in', cell_normal)]
    ]
    t_info = Table(merchant_info, colWidths=[270, 270])
    t_info.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#F7FAFC')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#CBD5E0')),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
    ]))
    elements.append(t_info)
    elements.append(Spacer(1, 14))

    # Products Table with separate SKU, Name, Specs, Category, Price, Stock columns
    headers = ['Item SKU', 'Product Name', 'Specifications & Features', 'Category', 'Price (INR)', 'Stock Units']

    products_data = [
        [
            'SKU-AURA-801',
            'Aura Pro Silent Mechanical Keyboard',
            'Solid Walnut Chassis | Hot-swappable Kailh Box Mute switches | PBT Keycaps',
            'Hardware',
            'INR 12499',
            '25 Units'
        ],
        [
            'SKU-AURA-802',
            'Aura Studio Monitor 4K Ultra-Wide',
            '34-inch Curved IPS | 99% DCI-P3 | USB-C 90W Power Delivery | Zero Glare',
            'Hardware',
            'INR 48500',
            '10 Units'
        ],
        [
            'SKU-AURA-803',
            'Aura Acoustic ANC Wireless Headphones',
            'Planar Magnetic Drivers | 40dB Hybrid ANC | 45-Hour Battery | Sustainable Flax',
            'Audio',
            'INR 24990',
            '18 Units'
        ],
        [
            'SKU-AURA-804',
            'Aura Minimalist Japanese Pour-Over Stand',
            'Cast Brass & Smoked Oak Base | Heat-Resistant Borosilicate Carafe 700ml',
            'Kitchen',
            'INR 3650',
            '30 Units'
        ],
        [
            'SKU-AURA-805',
            'Aura Ergonomic Linen Task Armchair',
            'Natural European Linen | Synchronous Tilt Mechanism | Cast Iron Base',
            'Living',
            'INR 18900',
            '12 Units'
        ],
        [
            'SKU-AURA-806',
            'Aura Heavyweight Organic Cotton Overshirt',
            '450 GSM Organic Cotton | Botanical Indigo Dye | Corozo Nut Buttons',
            'Apparel',
            'INR 4200',
            '40 Units'
        ]
    ]

    table_rows = []
    # Header row
    table_rows.append([Paragraph(f'<b>{h}</b>', cell_bold_white) for h in headers])

    for pid, p_name, p_spec, cat, price, stock in products_data:
        table_rows.append([
            Paragraph(f'<b>{pid}</b>', cell_bold),
            Paragraph(p_name, cell_normal),
            Paragraph(p_spec, cell_spec),
            Paragraph(cat, cell_normal),
            Paragraph(f'<b>{price}</b>', cell_bold),
            Paragraph(stock, cell_normal)
        ])

    col_widths = [85, 125, 150, 55, 70, 55]
    t_prod = Table(table_rows, colWidths=col_widths)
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
    elements.append(Paragraph(
        '<b>Governance Notice:</b> All catalog entries are parsed deterministically upon upload. '
        'Prices are checked against buyer spending caps and price fluctuation guardrails. Zero dropshipping allowed.',
        sub_style
    ))

    doc.build(elements)
    print(f"Generated PDF at {output_path}")

if __name__ == '__main__':
    generate_pdf('public/demo_merchant_catalog.pdf')
    generate_pdf('public/sample_merchant_catalog.pdf')
