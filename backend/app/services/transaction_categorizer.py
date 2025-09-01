import os
import re
import json
from typing import Dict, List, Optional
from datetime import datetime
import openai
from sqlalchemy.orm import Session
from app.models.database import SessionLocal
from app.models.statement_curated import MillenniumTransactionCurated

class TransactionCategorizer:
    def __init__(self):
        # Initialize OpenAI client
        openai.api_key = os.getenv("OPENAI_API_KEY", "")

        # Define category mappings with keywords - based on your actual data
        self.category_mappings = {
            # Food & Dining
            "Fast Food": [
                "mcdonalds", "kfc", "Subway zlote tarasy", "SUBWAY", "kebab king", "SAPKO KEBAB", "SLIMAK-BIS", "hamburger", "NALESNIKI U MONIKI",
                "KUCHNIA TYBETANSKA", "QUATTRO CANTI PIZZA", "ZWROT CATERING", "LUNCH", "pyszne.pl", "Okienko",
                "FITBOXY", "SEN VIET", "Sapko Order", "LAMBERT CATERING", "AMREST SP.", "BOBBY BURGER", "DUY HUNG DAN NGUYEN",
                "BAR ORIENTALNY", "Berlin Doner Kebap", "BIG SZEF", "SKUBACZ.PL", "DONER KEBAP", "SAPKO ORDER", "DONER KEBAB"

            ],
            "Restaurants": [
                "bar wne uw labmasters", "gosciniec", "FHG MANEKIN RADOSLAW", "ORZO PEOPLE MUSIC", "U Szwejka", "JEFF' /GALERIA", "MEZZALIANS", "Pizza",
                "Leket pizzes", "TOP RESTAURACJE_MODEL", "RESTAURACJA PAROS", "MEATING POINT", "RISTORANTE SEMOLINO", "SOFRA CAFE & RESTAURANT",
                "BUBBLE WAFFLE", "BULKA MASLEM", "LOLEK GRILL & BAR", "RESTAURCJA THE MEXICAN", "NADWISLANSKI SWIT", "RESTAURACJA TUTTI SANTI",
                "PIACH i WODA", "51 TGIF Bill", "SOL SOMBRA TAPAS", "Otto Pompieri", "Casa di Tuzza", "Restauracja PIEC Sma", "IL PADRE",
                "LOKMA", "Restaurant", "Miss Kimchi", "MUNJA", "AIOLI-CANTINE", "PORTO BELLO", "PIWPAW BEER HEAVEN", "VEGAN RAMEN SHOP",
                "RESTAURACJA ENJOY", "RESTAURACJA SI", "RESTAURACJA PANKEJK", "BAR GRILL & MORE"


            ],
            "Drinks": [
                "starbucks", "pwip", "green coffee", "pewex", "poziomy", "mex bistro", "pijana wisnia", "KATANE", "BANIALUKA", 
                "B.O.H.O COFFEE AND BAR", "TEATRO CUBANO", "AD OPERA", "PAWILON", "SZKLANKI", "ESZEWERIA", "SZPRYCER", "PL.2012+",
                "RAFAL RYCHLEWSKI BAR", "COYOTE BAR", "Alcool Money", "LAKA BAR", "KLUB JAS AND MALGOSIA", "Bulwary Wislane Pawilon",
                "Szerokie Bary", "BIERHALLE", "COSTA", "Vodka Klar Bar", "Swiat ALKOHOLI", "CROQUE & BEER", "RESORT", "AURA", 
                "AKWARIUM SKWER HOOVERA", "Ze Ho Ho", "Opera Club", "PO2IOMY", "GREEN CAFFE NERO", "PAWILON", "... COFFEE AND BAR"

            ],
            "Groceries": [
                "zabka", "sklep szulbborska", "biedronka", "piekarnie", "piekarnia", "kwg food", "spolem wss wola sklep",
                "miedzy bulkami", "piekarnie lubaszka", "lidl", "carrefour", "ZLOTY ORZECH", "7 days", "Biedronka shopping",
                "KUCHNIE SWIATA", "VINCENT BOULANGERIE", "CARREFOUR HIPERMARKET", "MANUFAKTURA CUKIERKO", "ZAKLAD CUKIERNICZY",
                "zakupy biedronka", "SKLEP", "PUTKA SLOMINSKIEGO", "CARREFOUR EXPRESS", "RUCH", "AUTOMATY UVP", "AUTOMATY MM CONCEPT",
                "TGIF Bill", "BIEDRONKA", "DAYS"
            ],
            
            # Transportation
            "Flights": [
                "wizz air", "RYANAIR", "TERMINAL"
            ],
            "Transport": [
                "flixbus", "bolt", "panek car sharing", "INNOGYGO", "PANEK THANK"
            ],
            "Public Transport": [
                "mpsa", "biletomat mza", "ticket number", "Bileta Trenit", "20 min N strefa", "bilet.intercity.pl", "AUT BILET",
                "MENNICA AUTOMAT", "BILETOMAT", "jedenslad.pl", "Konstancin-jeziorna", "Mobile-Traffic-Data"

            ],
            "Car Expenses": [
                "lotos", "ORLEN STACJA", "SHELL", "Dotyczy umowy ubezpieczenia", "JAROSLAW KOC HERMES", "SPP", "ORLEN",
                "OPŁATA DODATKOWA (WND 01327", "HAIR CUT + CAR REPAIR"
            ],
            
            # Shopping
            "Online Shopping": [
                "media markt", "allegro.pl", "PAYPAL *FREELANCER", "SONIC TOOTHBRUSH KOTKU", "ALLEGRO", "ALLEGRO ALLEGRO"
            ],
            "Clothes" : [
                "DECATHLON", "INTERSPORT POLSKA", "EOBUWIE",
            ],
            "Furniture & Decoration": [
                "ikea", "IKEA PILLOW QUILT", "Leroy Merlin", "tiger",
            ],
            
            # Personal Care & Health
            "Personal Care": [
                "rossmann",
            ],
            "Hairdresser": [
                "SALON FRYZJERSKI", "Alchemic", 
            ],
            "Medical Expenses": [
                "CENTRUM DENTAL ESTHETI", "APTEKA", "STOMATOLOGIA LEK.DENT", "ODONTO", "VISION EXPRESS", "SUPER-PHARM",
                "SYNEVO", "www.medistore.com.pl", "MILY USMIECH", "Ziko Apteka", "DOZ APTEKA DBAM",
                "zakład ubezpieczeń społecznych"
            ],
            "Physical Activities": [
                "squash4you"
            ],
            
            # Housing
            "Travel Accomodation": [
                "WILLA ELA MONIKA URBANS", "HOSTEL"
            ],
            "Rent": [
                "Krzysztof Karwowski Olsztyn", "Rent Payment", "Bills Payment", "Media Cost", "Połowa depozytu", "czynsz", "kaucja",
            ],
            
            # Services
            "Services": [
                "opłata za wydanie zaświadczenia", "prowizja-transakcja karta", "welcome airport", "poczta polska", "2THELOO",
                "second payment", "FunFotos", "TERMINAL 1", "Lagardere Duty Free KRK", "AB FOTO", "PP ST", "PASSMYINTERVIEW",
                "PRALNIA CHEMICZNA",
            ],
            "Legal Services": [
                "KANC. NOTARIALNA KURCIN", "P24-Y92-B18-Y10",
            ],
            
            # Finance
            "Loan Payments": [
                "SPŁ.RATY-REGULARNA"
            ],
            "Salary": [
                "wynagrodzenie", "SWIADCZENIE ZFSS",
            ],
            
            # Government & Education
            "Government": [
            "WYDZ. SPRAW CUDZOZIEMC", 
            "Gmina Miejska",
            "Wydanie karty pobytu", 
            "oplata skarbowa za pelnomocnictwo", 
            "zaświadczenie o niezaleganiu w poda tkach", 
            "Opłata za uwierzytelnienie podpisu", 
            "Opłata za wydanie karty pobytu", "DLSK",
            "Opłata skarbowa za apostille", "Składka ZUS", "ZUS Contribution",
            "OPLATA SKARBOWA OD WNIOSKU UDZIEL ENIE ZEZWOLENIA NA POBYT CZASOWY PRACE",
            "OPŁATA SKARBOWA ZA WYDANIE ZASWIADC ZENIA ZAMELDOWANIU"
            ],
            "Education": [
                "UDEMY", "Czesne Rezart Abazi", 
                "Oplata za powtarzanie szkolenia POW Rezart Abazi",
                "oplata za dyplom jezyku angielski na studiach II stopnia Rezart Abazi",
                "oplata za dyplom jezyku polskim na studiach II stopnia Rezart Abazi", 
                "Czesne Rezart Abazi rata", "PAYSEND",
                "PAYPAL *FREELANCER", "Czesne semestr letni",
                "OPLATA ZA DYPLOM JEZYKU POLSKIM STUDIACH II STOPNIA REZART AB AZI"
            ],
            
            # Utilities & Entertainment
            "Utilities": [
                "www.upc.pl", "doladowania.play.pl", "orange.pl", "EBS SPOLKA", "DOTPAY.PL", "PLAY"
            ],
            "Subscriptions": [
                "NETFLIX", "*GOODGAME", 
            ],
            "Outdoor Activities": [
                "kinoteka multiplex sp.", "laczynaspilka.pl", "Studio Tanca Agni30282", "PELNA KULTURA", "PADDLE.NET", "SUNTAGO"
            ],
            
            # Miscellaneous
            "Unable to define": [
                "ASY", "gopos_grupa aib", "HB INVESTMENTS", "*Fundacja Reka", "STUDIO TECNICO ING", 
                "JUSTMA SP.Z.O.O.", "Z032", "BABAJAGA Dawid Nowak", "MARTICA Marta Majek", "JOLANTA WISNIEWSKA",
                "Spoldzielnia Pracy SpecWARSZAW", "LILIYA VIALICHKA",
            ],
            "Other": []
        }

        # Create reverse mapping for quick lookup
        self.keyword_to_category = {}
        for category, keywords in self.category_mappings.items():
            for keyword in keywords:
                self.keyword_to_category[keyword.lower()] = category

    def categorize_transaction(self, description: str, transaction_type: str = None, beneficiary: str = None) -> str:
        """
        Categorize a transaction based on its description, beneficiary, and type.
        Uses keyword matching first on description, then beneficiary, then falls back to AI if available.
        """
        # Clean the description
        clean_desc = description.lower().strip() if description else ""
        clean_beneficiary = beneficiary.lower().strip() if beneficiary else ""

        # Try keyword matching using category_mappings on description first
        if clean_desc:
            for keyword, category in self.keyword_to_category.items():
                if keyword in clean_desc:
                    return category

        # If description didn't match, try beneficiary
        if clean_beneficiary:
            for keyword, category in self.keyword_to_category.items():
                if keyword in clean_beneficiary:
                    return category

        # If keyword matching fails and we have OpenAI API key, try AI categorization
        if openai.api_key:
            try:
                # Use description for AI if available, otherwise beneficiary
                text_to_categorize = clean_desc or clean_beneficiary
                if text_to_categorize:
                    return self._categorize_by_ai(text_to_categorize, transaction_type)
            except Exception as e:
                print(f"AI categorization failed: {e}")

        return "Other"



    def _categorize_by_ai(self, description: str, transaction_type: str = None) -> str:
        """Categorize using OpenAI's GPT model."""
        try:
            categories = list(self.category_mappings.keys())

            prompt = f"""
            Categorize this bank transaction description into one of these categories based on your actual transaction data:
            - Fast Food (McDonald's, KFC, hamburgers, etc.)
            - Dinner (restaurants, bars, cafes, pizza, etc.)
            - Drinks (coffee shops, bars, alcohol, etc.)
            - Groceries (supermarkets, shops, Zabka, Biedronka, etc.)
            - Flights (airlines, airports, Wizz Air, Ryanair, etc.)
            - Transport (buses, taxis, ride sharing, Flixbus, Bolt, etc.)
            - Public Transport (tickets, trains, trams, buses, etc.)
            - Car Expenses (fuel, insurance, car washes, etc.)
            - Online Shopping (e-commerce, Allegro, Media Markt, etc.)
            - Clothes (fashion stores, Decathlon, sports wear, etc.)
            - Furniture & Decoration (IKEA, home goods, Leroy Merlin, etc.)
            - Personal Care (cosmetics, pharmacies, Rossmann, etc.)
            - Hairdresser (salons, beauty services, etc.)
            - Medical Expenses (doctors, hospitals, pharmacies, etc.)
            - Physical Activities (gyms, sports, fitness, etc.)
            - Accommodation (hotels, motels, lodging, etc.)
            - Rent (apartment payments, landlord, etc.)
            - Services (fees, commissions, post office, etc.)
            - Legal Services (notaries, lawyers, legal fees, etc.)
            - Loan Payments (credit payments, installments, etc.)
            - Salary (income, wages, benefits, etc.)
            - Government (taxes, ZUS, administrative fees, etc.)
            - Education (courses, tuition, Udemy, etc.)
            - Utilities (internet, phone, electricity, etc.)
            - Subscriptions (Netflix, streaming, memberships, etc.)
            - Outdoor Activities (cinemas, theaters, events, etc.)
            - Other (anything else)

            Transaction Description: "{description}"
            Transaction Type: "{transaction_type or 'Unknown'}"

            Return only the category name, nothing else.
            If you're not sure, return "Other".
            """

            client = openai.OpenAI(api_key=openai.api_key)
            response = client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": "You are a financial transaction categorizer. Be precise and consistent."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=50,
                temperature=0.1
            )

            ai_category = response.choices[0].message.content.strip()

            # Validate that the AI returned a valid category
            if ai_category in categories:
                return ai_category

            return "Other"

        except Exception as e:
            print(f"AI categorization failed: {e}")
            return "Other"

    def batch_categorize(self, transactions: List[Dict]) -> List[Dict]:
        """Categorize multiple transactions efficiently."""
        categorized = []

        for transaction in transactions:
            description = transaction.get('description', '')
            beneficiary = transaction.get('beneficiary', '')
            transaction_type = transaction.get('transaction_type', '')

            category = self.categorize_transaction(description, transaction_type, beneficiary)

            transaction_copy = transaction.copy()
            transaction_copy['category'] = category
            categorized.append(transaction_copy)

        return categorized

    def update_category_mappings(self, new_mappings: Dict[str, List[str]]):
        """Update category mappings with new keywords."""
        self.category_mappings.update(new_mappings)

        # Rebuild reverse mapping
        self.keyword_to_category = {}
        for category, keywords in self.category_mappings.items():
            for keyword in keywords:
                self.keyword_to_category[keyword.lower()] = category

    def debug_categorization(self, description: str, beneficiary: str = None, transaction_type: str = None) -> Dict[str, str]:
        """
        Debug categorization process to understand which field and keyword matched.
        Returns detailed information about the categorization process.
        """
        result = {
            "final_category": "Other",
            "matched_field": None,
            "matched_keyword": None,
            "description_used": description or "",
            "beneficiary_used": beneficiary or "",
            "ai_used": False
        }

        # Clean inputs
        clean_desc = description.lower().strip() if description else ""
        clean_beneficiary = beneficiary.lower().strip() if beneficiary else ""

        # Try description first
        if clean_desc:
            for keyword, category in self.keyword_to_category.items():
                if keyword in clean_desc:
                    result.update({
                        "final_category": category,
                        "matched_field": "description",
                        "matched_keyword": keyword
                    })
                    return result

        # Try beneficiary if description didn't match
        if clean_beneficiary:
            for keyword, category in self.keyword_to_category.items():
                if keyword in clean_beneficiary:
                    result.update({
                        "final_category": category,
                        "matched_field": "beneficiary",
                        "matched_keyword": keyword
                    })
                    return result

        # Try AI if available
        if openai.api_key:
            try:
                text_to_categorize = clean_desc or clean_beneficiary
                if text_to_categorize:
                    ai_category = self._categorize_by_ai(text_to_categorize, transaction_type)
                    if ai_category != "Other":
                        result.update({
                            "final_category": ai_category,
                            "matched_field": "ai_categorization",
                            "ai_used": True
                        })
            except Exception as e:
                print(f"AI categorization failed: {e}")

        return result

# Database integration functions
def recategorize_all_transactions(db: Session = None):
    """Re-categorize ALL existing transactions in the database with updated logic."""
    if db is None:
        db = SessionLocal()

    try:
        # Get all transactions
        transactions = db.query(MillenniumTransactionCurated).all()

        if not transactions:
            print("No transactions found.")
            return

        categorizer = TransactionCategorizer()
        updated_count = 0

        for transaction in transactions:
            # Get the new category using updated logic
            new_category = categorizer.categorize_transaction(
                transaction.description,
                transaction.transaction_type,
                getattr(transaction, 'beneficiary', None)
            )

            # Update if category changed
            if transaction.category != new_category:
                old_category = transaction.category
                transaction.category = new_category
                updated_count += 1
                print(f"Updated transaction {transaction.id}: '{old_category}' -> '{new_category}'")

        if updated_count > 0:
            db.commit()
            print(f"Re-categorized {updated_count} transactions.")
        else:
            print("No transactions needed re-categorization.")

    except Exception as e:
        print(f"Error re-categorizing transactions: {e}")
        db.rollback()
    finally:
        if db:
            db.close()

def recategorize_curated_with_full_logic(db: Session = None):
    """
    Re-categorize existing curated transactions using BOTH:
    1. TransactionCategorizer logic (keywords + AI)
    2. Special handling rules from curate_transactions.py (BLIK, cash withdrawals, internal transfers)

    This is faster than full reprocessing since it works on existing curated data.
    """
    if db is None:
        db = SessionLocal()

    try:
        # Get all transactions
        transactions = db.query(MillenniumTransactionCurated).all()

        if not transactions:
            print("No transactions found.")
            return

        categorizer = TransactionCategorizer()
        updated_count = 0

        for transaction in transactions:
            # Start with TransactionCategorizer logic
            new_category = categorizer.categorize_transaction(
                transaction.description,
                transaction.transaction_type,
                getattr(transaction, 'beneficiary', None)
            )

            # Apply special handling rules from curate_transactions.py

            # Special handling for BLIK payments
            if (transaction.transaction_type in ["TRANSFER TO MOBILE", "INTERNET BLIK PAYMENT"] and
                transaction.description == "BLIK TRANSFER TO MOBILE"):
                if transaction.amount_received is None or transaction.amount_received == 0:
                    new_category = "Blik Outgoing Payment"
                elif transaction.amount_spent is None or transaction.amount_spent == 0:
                    new_category = "Blik Incoming Payment"

            # Additional categorization conditions
            if transaction.transaction_type:
                # Cash withdrawal rules - match actual database values
                transaction_type_str = str(transaction.transaction_type).strip()
                if (transaction_type_str == "CASH WITHDRAWAL" or
                    transaction_type_str == "ATM BLIK WITHDRAWAL" or
                    transaction_type_str == "ATM CASH WITHDRAWAL" or
                    "CASH WITHDRAWAL" in transaction_type_str or
                    "ATM" in transaction_type_str and "WITHDRAWAL" in transaction_type_str):
                    new_category = "Cash Withdrawal"

                # Internal transfer rules
                if (transaction.transaction_type == "INTERNAL TRANSFER IN" and
                    transaction.beneficiary in ["ABAZI REZART <address removed>", "ABAZI REZART <address removed>"]):
                    new_category = "Incoming Payment"

                # New conditions for DOMESTIC TRANSFER
                if transaction.transaction_type == "INTERNAL TRANSFER IN" and transaction.description == "DOMESTIC TRANSFER":
                    new_category = "Incoming Payment"
                if transaction.transaction_type == "INTERNAL TRANSFER OUT" and transaction.description == "DOMESTIC TRANSFER":
                    new_category = "Outgoing Payment"

            # New condition for JANA PAWŁA II cash deposits
            if transaction.description == "JANA PAWŁA II" and transaction.amount_received is not None:
                new_category = "Cash Deposit"

            # Update if category changed
            if transaction.category != new_category:
                old_category = transaction.category
                transaction.category = new_category
                updated_count += 1
                print(f"Updated transaction {transaction.id}: '{old_category}' -> '{new_category}'")

        if updated_count > 0:
            db.commit()
            print(f"Re-categorized {updated_count} transactions with full logic.")
        else:
            print("No transactions needed re-categorization.")

    except Exception as e:
        print(f"Error re-categorizing transactions: {e}")
        db.rollback()
    finally:
        if db:
            db.close()

def add_category_column_to_database():
    """Add category column to the MillenniumTransactionCurated table if it doesn't exist."""
    db = SessionLocal()
    try:
        # Check if category column exists
        from sqlalchemy import text
        result = db.execute(text("""
            SELECT COLUMN_NAME
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_NAME = 'millennium_transaction_curated'
            AND COLUMN_NAME = 'category'
        """))

        if not result.fetchone():
            # Add category column
            db.execute(text("""
                ALTER TABLE millennium_transaction_curated
                ADD COLUMN category VARCHAR(50) DEFAULT 'Other'
            """))
            db.commit()
            print("Added category column to database.")
        else:
            print("Category column already exists.")

    except Exception as e:
        print(f"Error adding category column: {e}")
        db.rollback()
    finally:
        db.close()
