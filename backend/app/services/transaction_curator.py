import re
from sqlalchemy.orm import Session
from ..models.transaction_raw import MillenniumTransactionRaw
from ..models.transaction_curated import MillenniumTransactionCurated
from .transaction_categorizer import TransactionCategorizer

def clean_description(desc: str) -> str:
    if not desc:
        return desc

    # Convert to uppercase for consistent processing
    desc = desc.upper()

    # Canonicalize certain brands immediately
    if "BILET.INTERCITY.PL" in desc:
        return "BILET.INTERCITY.PL"
    if "ORANGE.PL" in desc:
        return "ORANGE.PL"
    if "UDEMY" in desc:
        return "UDEMY"

    # Remove everything from "Date of the document" onwards (case insensitive)
    desc = re.sub(r"\bDATE OF THE DOCUMENT.*$", "", desc, flags=re.IGNORECASE)

    # Remove date patterns like 19/12, 19/12/11, 19/12/2019
    desc = re.sub(r"\d{2}/\d{2}(/\d{2,4})?", "", desc)

    # Remove ALL date patterns first (various formats) - Enhanced
    desc = re.sub(r"\b\d{4}-\d{2}-\d{2}\b", "", desc)  # YYYY-MM-DD
    desc = re.sub(r"\b\d{4}-\d{2}\b", "", desc)        # YYYY-MM
    desc = re.sub(r"\b\d{2}-\d{2}-\d{4}\b", "", desc)  # DD-MM-YYYY
    desc = re.sub(r"\b\d{2}/\d{2}/\d{4}\b", "", desc)  # DD/MM/YYYY

    # Remove the confirmation text
    desc = desc.replace("CONFIRMATION OF TRANSACTION PERFORMANCE WAS GENERATED ELECTRONICALLY AND REQUIRES NO SIGNATURE OR STAMP.", "")

    # Remove POL date patterns (like "POL 2020-08-29", "POL 2020-08", etc.)
    desc = re.sub(r"\bPOL\s+\d{4}-\d{2}(-\d{2})?", "", desc)

    # Remove city names and locations
    desc = re.sub(r"\bWARSZAWA?\b", "", desc)  # Warsaw/Warszawa
    desc = re.sub(r"\bBERLIN\b", "", desc)      # Berlin
    desc = re.sub(r"\bBUDAPES[T]?\b", "", desc) # Budapest/Budapes
    desc = re.sub(r"\bKRAKOW\b", "", desc)      # Krakow
    desc = re.sub(r"\bTALLINN\b", "", desc)     # Tallinn
    desc = re.sub(r"\bPOZNAN\b", "", desc)      # Poznan
    desc = re.sub(r"\bWROCLAW\b", "", desc)     # Wroclaw
    desc = re.sub(r"\bGDANSK\b", "", desc)      # Gdansk

    # Remove country codes
    desc = re.sub(r"\bPOL\b", "", desc)         # Poland
    desc = re.sub(r"\bHUN\b", "", desc)         # Hungary  
    desc = re.sub(r"\bEST?\b", "", desc)        # Estonia
    desc = re.sub(r"\bUSA\b", "", desc)         # USA

    # Remove store/location numbers and codes
    desc = re.sub(r"\b\d{1,4}[A-Z]?\s+", "", desc)  # Numbers like "38 ", "11 ", "45A "
    desc = re.sub(r"\bZ\d{4}\s+K\.?\d*\s*", "", desc)  # ZABKA patterns like "Z6860 K.1 ", "Z4030 K."
    desc = re.sub(r"\bR\d{2,3}\b", "", desc)    # Carrefour patterns like "R96", "R60"
    desc = re.sub(r"\bD\d{2,3}\b", "", desc)    # Store patterns like "D74", "D06"
    desc = re.sub(r"\bE\d{2,3}\b", "", desc)    # Store patterns like "E09"
    desc = re.sub(r"\bS\s+\d{2}\b", "", desc)   # Patterns like "S 19"

    # Remove address patterns and specific location info
    desc = re.sub(r",\s*\d+[A-Z]?\s*", "", desc)  # ", 45A "
    desc = re.sub(r"\b\d+[A-Z]?\s+(WARSZAW|KRAKOW|BERLIN)", "", desc)  # "45A WARSZAW"

    # Remove booking codes, transaction references, and order numbers
    desc = re.sub(r"\b\d{3}[A-Z0-9]{6,}\b", "", desc)  # Booking codes like "000HIPI4R"
    desc = re.sub(r"\bXX\d{10}XX\b", "", desc)          # Phone recharge codes like "XX1563008352XX"
    desc = re.sub(r"\bNR\s+ZAM\.\s+\d+", "", desc)     # Order numbers like "NR ZAM. 8373796"
    desc = re.sub(r"\bPAYMENT IDENTIFIER\s+[A-Z0-9]+", "", desc)  # Payment IDs
    desc = re.sub(r"\bTICKET NUMBER:\d+,?\s*", "TICKET ", desc)     # Keep "TICKET" but remove number
    desc = re.sub(r"\bNR\s+\d+", "", desc)              # Number patterns like "NR 24621"
    desc = re.sub(r"\b\d{6,}\b", "", desc)              # Long number sequences

    # Remove specific location descriptors
    desc = re.sub(r"\bGROCHOWSKA\b", "", desc)
    desc = re.sub(r"\bWOLOSKA\b", "", desc)
    desc = re.sub(r"\bZLOTE TARASY\b", "", desc)
    desc = re.sub(r"\bGRUBA KWA\b", "", desc)
    desc = re.sub(r"\bSTARE BABICE\b", "", desc)
    desc = re.sub(r"\bWOL WARS ZAWA\b", "", desc)
    desc = re.sub(r"\bSRO WARS ZAWA\b", "", desc)

    # Remove technical terms and descriptors
    desc = re.sub(r"\bSP\.?\s*Z\.?\s*O\.?O\.?\b", "", desc)  # "SP. Z O.O.", "SP Z O O"
    desc = re.sub(r"\bSPOLKA\s+CYWIL\b", "", desc)
    desc = re.sub(r"\bHTTPSWWW\.[A-Z]+\b", "", desc)        # Website patterns
    desc = re.sub(r"/[A-Z]/", "", desc)                  # Remove patterns like "/R/", "/O/"
    desc = re.sub(r"\bAMP;\s*QUOT;\b", "", desc)            # HTML entities

    # Remove time and date related patterns
    desc = re.sub(r"\bMIN\s+[A-Z]\s+STREFA\s+I+\b", "", desc)  # "MIN N STREFA I"
    desc = re.sub(r"\b\d{2}:\d{2}\b", "", desc)                # Time patterns

    # Clean up and standardize major brand names - be very specific to avoid false matches
    brand_mappings = {
        # Food chains
        r"\bMCDONALDS?\b": "MCDONALDS",
        r"\bKFC\b": "KFC",
        r"\bSUBWAY\s+ZLOTE\s+TARASY\b": "SUBWAY",
        r"\bSUBWAY\b": "SUBWAY",
        
        # Stores
        r"\bJMP\s+S\.A\.\s+BIEDRONKA\b": "BIEDRONKA",
        r"\bBIEDRONKA\b": "BIEDRONKA",
        r"\bZABKA\s+Z\d+\s+K\.?\d*": "ZABKA",
        r"\bZABKA\b": "ZABKA",
        r"\bLIDL\s+[A-Z]+\b": "LIDL",
        r"\bLIDL\b": "LIDL",
        r"\bROSSMANN\b": "ROSSMANN",
        r"\bCARREFOUR\s+EXPRESS\s+[A-Z0-9]+\b": "CARREFOUR",
        r"\bCARREFOUR\s+HIPERMARKET\b": "CARREFOUR",
        r"\bCARREFOUR\b": "CARREFOUR",
        r"\bMEDIA\s+MARKT\b": "MEDIA MARKT",
        r"\bIKEA\s+RETAIL.*?KRAKOW\b": "IKEA",
        r"\bIKEA\b": "IKEA",
        
        # Transport
        r"\bBOLT\.EU.*?\b": "BOLT",
        r"\bBOLT\b": "BOLT",
        r"\bWIZZ\s*AIR\b": "WIZZ AIR",
        r"\bFLIXBUS\b": "FLIXBUS",
        
        # Services
        r"\bDOLADOWANIA\.PLAY\.PL.*?PLAY\b": "PLAY",
        r"\bNETFLIX\s+PAYMENT\b": "NETFLIX",
        r"\bNETFLIX.*?\b": "NETFLIX",
        r"\bALLEGRO\.PL.*?ALLEGRO.*?\b": "ALLEGRO",
        r"\bALLEGRO\s+[A-F0-9-]+\s+ALLEGRO\s+[A-F0-9-]+\b": "ALLEGRO",
        r"\bALLEGRO\.PL\b": "ALLEGRO",
        r"\bPAYU\*ALLEGRO\b": "ALLEGRO",
        r"\bUDEMY\s+ONLINE\s+COURSES.*?\b": "UDEMY",
        r"\bUDEMY.*?\b": "UDEMY",
        
        # Restaurants/Food
        r"\bKEBAB\s+KING\b": "KEBAB KING",
        r"\bSAPKO-KEBAB\b": "SAPKO KEBAB",
        r"\bDONER\s+KEBAP\b": "DONER KEBAB",
        r"\bGREEN\s+CAFFE?\s+NERO\b": "GREEN CAFFE NERO",
        r"\bGREEN\s+COFFEE\s+SP\s+Z\s+O\s+O\b": "GREEN COFFEE",
        r"\bGREEN\s+COFFEE\b": "GREEN COFFEE",
        r"\bCOSTA\b": "COSTA",
        r"\bSTARBUCKS\b": "STARBUCKS",
        
        # Gas stations
        r"\bSHELL\b": "SHELL",
        r"\bLOTOS\b": "LOTOS",
        r"\bORLEN\b": "ORLEN",
        
        # Other brands
        r"\bEOBUWIE\.PL\b": "EOBUWIE",
        r"\bDECATHLON\b": "DECATHLON",
        r"\bPOCZTA\s+POLSKA\s+\([^)]*\)\s*[A-Z]*\b": "POCZTA POLSKA",
        r"\bPOCZTA\s+POLSKA.*?\b": "POCZTA POLSKA",
        r"\bBILETOMAT.*?\b": "BILETOMAT",
    }

    # Apply brand mappings
    for pattern, replacement in brand_mappings.items():
        desc = re.sub(pattern, replacement, desc)

    # Post-brand mapping cleanup - remove any remaining patterns
    # Remove any remaining dates that might have been preserved
    desc = re.sub(r"\b\d{4}-\d{2}-\d{2}\b", "", desc)
    desc = re.sub(r"\b\d{4}-\d{2}\b", "", desc)
    
    # Remove any remaining transaction codes and IDs
    desc = re.sub(r"\b[A-F0-9]{8}-[A-F0-9]{3}\b", "", desc)  # Patterns like "456E0911-AF3"
    desc = re.sub(r"\bALLEGRO\s+[A-F0-9-]+\b", "", desc)    # Remove ALLEGRO followed by codes
    
    # Remove remaining location/technical patterns
    desc = re.sub(r"\bHTTPS?[^\s]*\b", "", desc)
    desc = re.sub(r"\bWWW\.[^\s]*\b", "", desc)
    desc = re.sub(r"\b/[OR]/\b", "", desc)
    desc = re.sub(r"\s+/\s+", " ", desc)  # Remove " / " in middle
    desc = re.sub(r"\s+/\s*$", "", desc)  # Remove trailing " /"
    desc = re.sub(r"/\s*$", "", desc)      # Remove trailing "/"
    desc = re.sub(r"^\s*/", "", desc)      # Remove leading "/"
    
    # Remove remaining store codes from known brands
    desc = re.sub(r"\b(MEDIA MARKT)\s+[A-Z]\d+\b", r"\1", desc)
    desc = re.sub(r"\b(BILETOMAT)\s+TW\s+\d+\b", r"\1", desc)
    desc = re.sub(r"\b(CARREFOUR)\s+EXPRESS\b", r"\1", desc)
    
    # Enhanced parentheses cleanup for POCZTA POLSKA
    desc = re.sub(r"\b(POCZTA POLSKA)\s+\([^)]*\)", r"\1", desc)  # Remove anything in parentheses after POCZTA POLSKA
    desc = re.sub(r"\([^)]*WOL[^)]*\)", "", desc)
    desc = re.sub(r"\([^)]*WARS[^)]*\)", "", desc)
    desc = re.sub(r"\(\s*\)", "", desc)
    desc = re.sub(r"\(\s*[A-Z]{1,3}\s*\)", "", desc)  # Remove patterns like "(WOL)"
    desc = re.sub(r"\(\s*\([^)]*\)", "", desc)  # Remove nested or malformed parentheses
    
    # Remove any remaining location fragments
    desc = re.sub(r"\s+(WOL|WARS|ZAWA)\s*$", "", desc)  # Remove trailing location codes
    desc = re.sub(r"\s+\(\s*\([^)]*$", "", desc)  # Remove trailing malformed parentheses

    # Final cleanup for trailing characters
    desc = re.sub(r"\s+\(\s*$", "", desc)  # Remove trailing " ("

    # Remove extra spaces and clean up
    desc = re.sub(r"\s+", " ", desc).strip()

    # Final slash cleanup - do this last to catch any remaining slashes
    desc = re.sub(r"\s*/$", "", desc)      # Remove trailing "/"
    desc = re.sub(r"^\s*/", "", desc)      # Remove leading "/"
    desc = re.sub(r"\s+/\s*$", "", desc)   # Remove " /" at end
    desc = re.sub(r"^\s*/\s+", "", desc)   # Remove "/ " at start

    # Remove trailing/leading punctuation and special characters
    desc = re.sub(r"^[^A-Z0-9]*|[^A-Z0-9]*$", "", desc)

    # Final cleanup - remove any remaining standalone single characters or numbers
    desc = re.sub(r"\b[A-Z0-9]\b", "", desc)
    desc = re.sub(r"\s+", " ", desc).strip()

    return desc

def curate_transactions(db: Session):
    """
    Process transactions from MillenniumTransactionRaw and create/update MillenniumTransactionCurated records.
    This function only processes transactions that haven't been curated yet.
    """
    try:
        # Get all raw transactions that haven't been processed yet
        # We'll use a combination of key fields to identify duplicates
        existing_curated = db.query(MillenniumTransactionCurated).all()

        # Create a set of existing transaction signatures for quick lookup
        existing_signatures = set()
        for curated in existing_curated:
            # Create a signature based on key transaction fields
            signature = (
                curated.transaction_date,
                curated.description,
                curated.beneficiary,
                curated.amount_received,
                curated.amount_spent,
                curated.transaction_type,
                curated.source_account
            )
            existing_signatures.add(signature)

        # Get all raw transactions
        raw_transactions = db.query(MillenniumTransactionRaw).all()

        # Initialize categorizer
        categorizer = TransactionCategorizer()

        new_transactions_count = 0

        for t in raw_transactions:
            # Create signature for current transaction
            amt = t.amount_posted if t.amount_posted is not None else t.amount
            amount_received = abs(amt) if amt and amt > 0 else None
            amount_spent = abs(amt) if amt and amt < 0 else None

            # Handle cases where both beneficiary and description are null
            description_to_use = t.description
            if (t.description is None or t.description.strip() == "") and \
               (t.beneficiary is None or t.beneficiary.strip() == "") and \
               t.transaction_location:
                description_to_use = t.transaction_location

            # Clean the description
            cleaned_description = clean_description(description_to_use)

            current_signature = (
                t.transaction_date,
                cleaned_description,
                t.beneficiary,
                amount_received,
                amount_spent,
                t.transaction_type,
                t.source_account
            )

            # Only process if this transaction hasn't been curated yet
            if current_signature not in existing_signatures:
                # Categorize the transaction
                category = categorizer.categorize_transaction(cleaned_description, t.transaction_type, t.beneficiary)

                # Special handling for BLIK payments
                if (t.transaction_type in ["TRANSFER TO MOBILE", "INTERNET BLIK PAYMENT"] and
                    t.description == "BLIK TRANSFER TO MOBILE"):
                    if amount_received is None:
                        category = "Blik Outgoing Payment"
                    elif amount_spent is None:
                        category = "Blik Incoming Payment"

                # Additional BLIK payment condition
                if t.transaction_type == "TRANSFER TO MOBILE":
                    if amount_spent is None:
                        category = "Blik Incoming Payment"
                    elif amount_received is None:
                        category = "Blik Outgoing Payment"

                # Additional categorization conditions
                if t.transaction_type:
                    # Cash withdrawal rules
                    if t.transaction_type in ["CASH WITHDRAWAL", "ATM BLIK WITHDRAWAL", "ATM CASH WITHDRAWAL"]:
                        category = "Cash Withdrawal"

                    # Internal transfer rules
                    if t.transaction_type == "INTERNAL TRANSFER IN" and t.beneficiary in ["ABAZI REZART <address removed>", "ABAZI REZART <address removed>"]:
                        category = "Incoming Payment"

                    # New conditions for DOMESTIC TRANSFER
                    if t.transaction_type == "INTERNAL TRANSFER IN" and t.description == "DOMESTIC TRANSFER":
                        category = "Incoming Payment"
                    if t.transaction_type == "INTERNAL TRANSFER OUT" and t.description == "DOMESTIC TRANSFER":
                        category = "Outgoing Payment"

                # New condition for JANA PAWŁA II cash deposits
                if t.description == "JANA PAWŁA II" and amount_received is not None:
                    category = "Cash Deposit"
                curated = MillenniumTransactionCurated(
                    transaction_date=t.transaction_date,
                    transaction_type=t.transaction_type,
                    beneficiary=t.beneficiary,
                    description=cleaned_description,
                    card_number=t.card_number,
                    card_holder=t.card_holder,
                    amount_received=amount_received,
                    amount_spent=amount_spent,
                    daily_transaction_number=t.daily_transaction_number,
                    source_account=t.source_account,
                    originator=t.originator,
                    payer=t.payer,
                    beneficiary_bank=t.beneficiary_bank,
                    destination_account=t.destination_account,
                    transaction_location=t.transaction_location,
                    category=category
                )
                db.add(curated)
                new_transactions_count += 1

        if new_transactions_count > 0:
            db.commit()
            print(f"Successfully curated {new_transactions_count} new transactions")
        else:
            print("No new transactions to curate")

    except Exception as e:
        print(f"Error in curate_transactions: {str(e)}")
        db.rollback()
        raise

def test_description_cleaning():
    """Test function to validate description cleaning logic with sample 2020 data"""
    test_descriptions = [
        "JMP S.A. BIEDRONKA POL 2020-08",
        "MCDONALDS POL 2020-05-19",
        "CARREFOUR EXPRESS R96 POL 2020-05-10",
        "ZABKA Z4030 K.POL 2020-08-17",
        "BOLT.EU /R/ TALLINN TALLINN EST 2020-08-01",
        "DOLADOWANIA.PLAY.PL XX1563008352XX PLAY",
        "UDEMY ONLINE COURSES HTTPSWWW.UDEM HTTPSWWW.UDEM USA 2020-08-11",
        "GREEN COFFEE SP Z O O",
        "MEDIA MARKT P501 K.POL 2021-12-30",
        "WIZZ AIR HUN 2020-06",
        "ROSSMANN POL 2020-08-05",
        "LIDL GROCHOWSKA",
        "NETFLIX PAYMENT",
        "ALLEGRO.PL ALLEGRO 456E0911-AF3 ALLEGRO 456E0911-AF3",
        "SUBWAY ZLOTE TARASY",
        "KEBAB KING POL 2020-05-16",
        "SAPKO-KEBAB POL 2020-07-21",
        "SHELL POL 2020-08-10",
        "POCZTA POLSKA (WOL WARS ZAWA (WOL POL 2020-05-13",
        "TICKET NUMBER:90549307, MIN U STREFA I",
        "BILETOMAT TW 32871 POL 2020-05-18",
        "SKLEP SZULBBORSKA 38 WARSZAW",
        "BAR WNE UW LABMASTERS",
        # User's examples
        "BULKA MASLEM WROCLAW WROCLAW PO",
        "PIACH WODA GDANSK GDANSK"
    ]
    
    print("=== Description Cleaning Test Results ===")
    print(f"{'Original':<50} -> {'Cleaned':<30}")
    print("-" * 85)
    
    for desc in test_descriptions:
        cleaned = clean_description(desc)
        print(f"{desc:<50} -> {cleaned:<30}")
    
    print("\n=== Summary ===")
    print("The cleaning function should:")
    print("✓ Remove POL date patterns")
    print("✓ Remove city names (WARSZAW, TALLINN, etc.)")
    print("✓ Remove store codes (R96, Z4030, etc.)")
    print("✓ Remove country codes (POL, HUN, EST, USA)")
    print("✓ Remove technical patterns (SP Z O O, /R/, etc.)")
    print("✓ Standardize brand names")
    print("✓ Remove transaction IDs and codes")
    print("✓ Keep only essential brand/merchant information")

if __name__ == "__main__":
    # Run test if script is executed directly
    test_description_cleaning()
