import os
from typing import Dict, List, Optional
import openai
from sqlalchemy.orm import Session
from ..models.database import SessionLocal
from ..models.transaction_curated import MillenniumTransactionCurated
from ..config import OWN_ACCOUNT_BENEFICIARIES

class TransactionCategorizer:
    """
    Service for categorizing bank transactions using keywords and AI.
    """
    
    def __init__(self):
        """Initialize with category mappings and OpenAI setup."""
        openai.api_key = os.getenv("OPENAI_API_KEY", "")
        
        # Define category mappings with keywords - based on your actual data
        self.category_mappings = {
            # Food & Dining
            "Fast Food": [
                "mcdonalds", "kfc", "Subway zlote tarasy", "SUBWAY", "kebab king", "SAPKO KEBAB", "SLIMAK-BIS", "hamburger", "NALESNIKI MONIKI",
                "KUCHNIA TYBETANSKA", "QUATTRO CANTI PIZZA", "ZWROT CATERING", "LUNCH", "pyszne.pl", "Okienko",
                "FITBOXY", "SEN VIET", "Sapko Order", "LAMBERT CATERING", "AMREST SP.", "BOBBY BURGER", "DUY HUNG DAN NGUYEN",
                "BAR ORIENTALNY", "Berlin Doner Kebap", "BIG SZEF", "SKUBACZ.PL", "DONER KEBAP", "SAPKO ORDER", "DONER KEBAB"
            ],
            "Restaurants": [
                "bar wne uw labmasters", "gosciniec", "FHG MANEKIN RADOSLAW", "ORZO PEOPLE MUSIC", "U Szwejka", "JEFF' /GALERIA", "MEZZALIANS", "Pizza",
                "Leket pizzes", "TOP RESTAURACJE_MODEL", "RESTAURACJA PAROS", "MEATING POINT", "RISTORANTE SEMOLINO", "SOFRA CAFE & RESTAURANT",
                "BUBBLE WAFFLE", "BULKA MASLEM", "LOLEK GRILL & BAR", "RESTAURACJA THE MEXICAN", "NADWISLANSKI SWIT", "RESTAURACJA TUTTI SANTI",
                "PIACH WODA", "51 TGIF Bill", "SOL SOMBRA TAPAS", "Otto Pompieri", "Casa di Tuzza", "Restauracja PIEC Sma", "IL PADRE",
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
            "Clothes": [
                "DECATHLON", "INTERSPORT POLSKA", "EOBUWIE"
            ],
            "Furniture & Decoration": [
                "ikea", "IKEA PILLOW QUILT", "Leroy Merlin", "tiger"
            ],
            
            # Personal Care & Health
            "Personal Care": [
                "rossmann"
            ],
            "Hairdresser": [
                "SALON FRYZJERSKI", "Alchemic"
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
                "Krzysztof Karwowski Olsztyn", "Rent Payment", "Bills Payment", "Media Cost", "Połowa depozytu", "czynsz", "kaucja"
            ],
            
            # Services
            "Services": [
                "opłata za wydanie zaświadczenia", "prowizja-transakcja karta", "welcome airport", "poczta polska", "2THELOO",
                "second payment", "FunFotos", "TERMINAL 1", "Lagardere Duty Free KRK", "AB FOTO", "PP ST", "PASSMYINTERVIEW",
                "PRALNIA CHEMICZNA"
            ],
            "Legal Services": [
                "KANC. NOTARIALNA KURCIN", "P24-Y92-B18-Y10"
            ],
            
            # Finance
            "Loan Payments": [
                "SPŁ.RATY-REGULARNA"
            ],
            "Salary": [
                "wynagrodzenie", "SWIADCZENIE ZFSS"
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
                "NETFLIX", "*GOODGAME"
            ],
            "Outdoor Activities": [
                "kinoteka multiplex sp.", "laczynaspilka.pl", "Studio Tanca Agni30282", "PELNA KULTURA", "PADDLE.NET", "SUNTAGO"
            ],
            
            # Miscellaneous
            "Unable to define": [
                "ASY", "gopos_grupa aib", "HB INVESTMENTS", "*Fundacja Reka", "STUDIO TECNICO ING", 
                "JUSTMA SP.Z.O.O.", "Z032", "BABAJAGA Dawid Nowak", "MARTICA Marta Majek", "JOLANTA WISNIEWSKA",
                "Spoldzielnia Pracy SpecWARSZAW", "LILIYA VIALICHKA"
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
            Categorize this bank transaction description into exactly one of these categories:
            {", ".join(categories)}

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

    def recategorize_transactions(self, db: Session = None, use_full_logic: bool = False, user_email: str = None):
        """
        Re-categorize DB transactions with optional full logic.
        
        Args:
            db: Database session.
            use_full_logic: If True, apply special rules (BLIK, cash withdrawals, etc.).
            user_email: Only re-categorize this user's rows. None means every row,
                for the owner's maintenance scripts; API routes always pass it.
        """
        if db is None:
            db = SessionLocal()

        try:
            # Get all transactions
            query = db.query(MillenniumTransactionCurated)
            if user_email is not None:
                query = query.filter(MillenniumTransactionCurated.user_email == user_email)
            transactions = query.all()

            if not transactions:
                print("No transactions found.")
                return

            updated_count = 0

            for transaction in transactions:
                # Start with TransactionCategorizer logic
                new_category = self.categorize_transaction(
                    transaction.description,
                    transaction.transaction_type,
                    getattr(transaction, 'beneficiary', None)
                )

                if use_full_logic:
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
                            transaction.beneficiary in OWN_ACCOUNT_BENEFICIARIES):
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
                print(f"Re-categorized {updated_count} transactions.")
            else:
                print("No transactions needed re-categorization.")

        except Exception as e:
            print(f"Error re-categorizing transactions: {e}")
            db.rollback()
        finally:
            if db:
                db.close()

    def add_category_column_to_database(self, db: Session = None):
        """
        Add category column to the database if it doesn't exist.
        
        Args:
            db: Database session.
        """
        if db is None:
            db = SessionLocal()
            
        try:
            # Check if category column exists by trying to query it
            result = db.execute("SELECT category FROM millennium_transactions_curated LIMIT 1")
            print("Category column already exists.")
        except Exception:
            # Column doesn't exist, add it
            try:
                db.execute("ALTER TABLE millennium_transactions_curated ADD COLUMN category VARCHAR(50) DEFAULT 'Other'")
                db.commit()
                print("Added category column to millennium_transactions_curated table.")
            except Exception as e:
                print(f"Error adding category column: {e}")
                db.rollback()
        finally:
            if db:
                db.close()


# Legacy function aliases for backward compatibility
def add_category_column_to_database():
    """Legacy function - use TransactionCategorizer.add_category_column_to_database instead."""
    categorizer = TransactionCategorizer()
    categorizer.add_category_column_to_database()

def recategorize_all_transactions():
    """Legacy function - use TransactionCategorizer.recategorize_transactions instead."""
    categorizer = TransactionCategorizer()
    categorizer.recategorize_transactions(use_full_logic=True)
