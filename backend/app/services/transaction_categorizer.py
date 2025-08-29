import os
import re
import json
from typing import Dict, List, Optional
from datetime import datetime
import openai
from sqlalchemy.orm import Session
from app.models.database import SessionLocal
from app.models.statement_curated import CuratedStatement

class TransactionCategorizer:
    def __init__(self):
        # Initialize OpenAI client
        openai.api_key = os.getenv("OPENAI_API_KEY", "")

        # Define category mappings with keywords - based on your actual data
        self.category_mappings = {
            # Food & Dining
            "Fast Food": [
                "mcdonalds", "kfc", "RESTAURACJA SUBWAY", "kebab king", "SAPKO-KEBAB", "SLIMAK-BIS", "hamburger", "NALESNIKI U MONIKI",
                "KUCHNIA TYBETANSKA", "QUATTRO CANTI PIZZA", "ZWROT CATERING", "LUNCH", "pyszne.pl", "KUCHNIA TYBETANSKA", "Okienko",
                "www.fitboxy.pl", "SEN VIET", "Sapko Order", "LAMBERT CATERING", "AMREST SP.", "BOBBY BURGER 17", "DUY HUNG DAN NGUYEN",
                "BAR ORIENTALNY", "Berlin Doner Kebap", "BIG SZEF",

            ],
            "Dinner": [
                "bar wne uw labmasters", "gosciniec", "FHG MANEKIN RADOSLAW", "ORZO PEOPLE MUSIC", "U Szwejka", "Jeff's", "MEZZALIANS", "Pizza",
                "Leket e pizzes", "TOP RESTAURACJE_MODEL", "RESTAURACJA PAROS", "MEATING POINT", "RISTORANTE SEMOLINO", "SOFRA CAFE & RESTAURANT",
                "BUBBLE WAFFLE", "BULKA Z MASLEM", "LOLEK GRILL & BAR", "RESTAURCJA THE MEXICAN", "NADWISLANSKI SWIT", "RESTAURACJA TUTTI SANTI",
                "PIACH i WODA", "51 TGIF Bill", "SOL Y SOMBRA TAPAS", "Otto Pompieri", "Casa di Tuzza", "Restauracja PIEC Sma", "IL PADRE",
                "LOKMA", "Restaurant", "Miss Kimchi", "MUNJA", "AIOLI-CANTINE", "PORTO BELLO", "PIWPAW BEER HEAVEN", "VEGAN RAMEN SHOP",
                "RESTAURACJA ENJOY", "RESTAURACJA SI", "RESTAURACJA PANKEJK",


            ],
            "Drinks": [
                "Startbucks", "pwip", "green coffee", "pewex", "poziomy", "mex bistro", "pijana wisnia", "KATANE", "BANIALUKA", 
                "B.O.H.O COFFEE AND BAR", "TEATRO CUBANO", "AD OPERA", "PAWILON 31", "SZKLANKI", "ESZEWERIA", "SZPRYCER", "PL.2012+",
                "RAFAL RYCHLEWSKI BAR", "COYOTE BAR", "Alcool Money", "LAKA BAR", "KLUB JAS AND MALGOSIA", "Bulwary Wislane Pawilon",
                "Szerokie Bary", "BIERHALLE", "COSTA", "Vodka Klar Bar", "Swiat ALKOHOLI", "CROQUE & BEER", "RESORT", "AURA", 
                "AKWARIUM SKWER HOOVERA", "Ze Ho Ho", "Opera Club", "PO2IOMY"

            ],
            "Groceries": [
                "zabka", "sklep szulbborska", "biedronka", "piekarnie", "piekarnia", "kwg food", "spolem wss wola sklep",
                "miedzy bulkami", "piekarnie lubaszka", "lidl", "carrefour", "ZLOTY ORZECH", "7 days", "Biedronka shopping",
                "KUCHNIE SWIATA", "VINCENT BOULANGERIE", "CARREFOUR HIPERMARKET", "MANUFAKTURA CUKIERKO", "ZAKLAD CUKIERNICZY",
                "zakupy biedronka", "SKLEP", "PUTKA SLOMINSKIEGO", "CARREFOUR EXPRESS", "RUCH", "AUTOMATY UVP", "AUTOMATY MM CONCEPT",
            ],
            
            # Transportation
            "Flights": [
                "wizz air", "RYANAIR",
            ],
            "Transport": [
                "flixbus", "bolt", "panek car sharing", "Panek", "INNOGYGO",
            ],
            "Public Transport": [
                "mpsa", "biletomat mza", "ticket number", "Bileta Trenit", "20 min N strefa", "bilet.intercity.pl", "AUT BILET",
                "MENNICA AUTOMAT", "BILETOMAT TW", "jedenslad.pl"

            ],
            "Car Expenses": [
                "lotos", "ORLEN STACJA", "SHELL", "Dotyczy umowy ubezpieczenia", "JAROSLAW KOC HERMES", "SPP"
            ],
            
            # Shopping
            "Online Shopping": [
                "media markt", "allegro.pl", "PAYPAL *FREELANCER", "Sonic toothbrush", 
            ],
            "Clothes" : [
                "DECATHLON", "INTERSPORT POLSKA", "EOBUWIE.PL",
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
                "SYNEVO SP. Z O.O.", "www.medistore.com.pl", "MILY USMIECH", "Ziko Apteka", "DOZ APTEKA DBAM", "ZUS Contribution",
                "zakład ubezpieczeń społecznych"
            ],
            "Physical Activities": [
                "squash4you"
            ],
            
            # Housing
            "Accommodation": [
                "WILLA ELA MONIKA URBANS",
            ],
            "Rent": [
                "Krzysztof Karwowski Olsztyn", "Rent Payment", "Bills Payment", "Media Cost", "Połowa depozytu", "czynsz", "kaucja",
            ],
            
            # Services
            "Services": [
                "opłata za wydanie zaświadczenia", "prowizja-transakcja karta", "welcome airport", "poczta polska", "2THELOO",
                "second payment", "FunFotos", "TERMINAL 1", "Lagardere Duty Free KRK", "AB FOTO", "PP WARSZAWA", "PASSMYINTERVIEW",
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
                "wynagrodzenie", "SWIADCZENIE ZFSS", "WYNAGRODZENIE",
            ],
            
            # Government & Education
            "Government": [
                "WYDZ. SPRAW CUDZOZIEMC", "Gmina Miejska", "opłata skarbowa za wydanie zaswiadc zenia o zameldowaniu", "opłata dodatkowa (WND 01327)",
                "Wydanie karty pobytu", "oplata skarbowa za pelnomocnictwo", "oplata skarbowa od wniosku o udziel enie zezwolenia",
                "zaświadczenie o niezaleganiu w poda tkach", "Opłata za uwierzytelnienie podpisu", "Opłata za wydanie karty pobytu", "DLSK",
                "Opłata skarbowa za apostille", "Składka ZUS",
            ],
            "Education": [
                "UDEMY: ONLINE COURSES", "UDEMY ONLINE COURSES", "Czesne Rezart Abazi", "Oplata za powtarzanie szkolenia POW I Rezart Abazi",
                "oplata za dyplom w jezyku angielski m na studiach I i II stopnia Rezart Abazi", "Czesne Rezart Abazi rata", "PAYSEND",
                "PAYPAL *FREELANCER", "Czesne semestr letni"
            ],
            
            # Utilities & Entertainment
            "Utilities": [
                "www.upc.pl", "doladowania.play.pl", "orange.pl", "EBS SPOLKA", 
            ],
            "Subscriptions": [
                "Netflix Payment", "*GOODGAME", 
            ],
            "Outdoor Activities": [
                "kinoteka muliplex", "laczynaspilka.pl", "Suntago", "Studio Tanca Agni30282", "PELNA KULTURA",
            ],
            
            # Miscellaneous
            "Unable to define": [
                "ASY", "gopos_grupa aib", "HB INVESTMENTS 2 WARSZAW", "*Fundacja Reka", "STUDIO TECNICO ING.", 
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
            - Fast Food (McDonald's, KFC, etc.)
            - Drinks (Starbucks, etc.)
            - Groceries (Zabka, Biedronka, shops, etc.)
            - Shop (Tiger, etc.)
            - Restaurants (bars, restaurants, bakeries, etc.)
            - Flights (Wizz Air, etc.)
            - Transport (Flixbus, etc.)
            - Electronics (Media Markt, etc.)
            - Services (fees, commissions, post office, etc.)
            - Government (ZUS, taxes, etc.)
            - Cash Deposit (ATM deposits, etc.)
            - Internet Bill (phone top-ups, etc.)
            - Furnitures (IKEA, etc.)
            - Rent (landlord payments, etc.)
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
        transactions = db.query(CuratedStatement).all()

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

def add_category_column_to_database():
    """Add category column to the CuratedStatement table if it doesn't exist."""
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

if __name__ == "__main__":
    # Example usage
    categorizer = TransactionCategorizer()

    # Test transactions
    test_transactions = [
        {"description": "MCDONALDS", "transaction_type": "PAYMENT CARD TRANSACTION", "beneficiary": None},
        {"description": "ZABKA Z6860 K", "transaction_type": "PAYMENT CARD TRANSACTION", "beneficiary": None},
        {"description": "WIZZ AIR", "transaction_type": "PAYMENT CARD TRANSACTION", "beneficiary": None},
        {"description": "BAR WNE UW LABMASTERS", "transaction_type": "PAYMENT CARD TRANSACTION", "beneficiary": None},
        {"description": "OPŁATA ZA WYDANIE ZAŚWIADCZENIA", "transaction_type": "FEE", "beneficiary": None},
        # Test beneficiary-based categorization
        {"description": "DOMESTIC TRANSFER", "transaction_type": "EXTERNAL TRANSFER", "beneficiary": "Krzysztof Karwowski Olsztyn, Nienackiego 3"},
        {"description": "DOMESTIC TRANSFER", "transaction_type": "EXTERNAL TRANSFER ZUS", "beneficiary": "Zakład Ubezpieczeń Społecznych"},
    ]

    categorized = categorizer.batch_categorize(test_transactions)

    for transaction in categorized:
        print(f"{transaction['description']} -> {transaction['category']}")

    # Test debug functionality
    print("\n--- Debug Information ---")
    for transaction in test_transactions:
        debug_info = categorizer.debug_categorization(
            transaction['description'],
            transaction.get('beneficiary', ''),
            transaction.get('transaction_type', '')
        )
        print(f"Description: '{transaction['description']}'")
        if transaction.get('beneficiary'):
            print(f"Beneficiary: '{transaction['beneficiary']}'")
        print(f"Category: {debug_info['final_category']}")
        print(f"Matched Field: {debug_info['matched_field']}")
        if debug_info['matched_keyword']:
            print(f"Matched Keyword: '{debug_info['matched_keyword']}'")
        print("---")

    # Add category column to database
    add_category_column_to_database()

    # Re-categorize all transactions with updated logic
    recategorize_all_transactions()
