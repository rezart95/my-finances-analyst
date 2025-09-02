from .models.transaction_curated import MillenniumTransactionCurated
from fastapi import FastAPI, File, UploadFile, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
import os
import sys
from pathlib import Path
import tempfile
from datetime import datetime, timedelta
import time
import pandas as pd
import jwt
from jose import JWTError
from fastapi import Request
import requests
import re
import asyncio
import uuid
from sqlalchemy.orm import Session
from fastapi import Body
from .models.transaction_raw import MillenniumTransactionRaw
from .models.database import SessionLocal
from .services.transaction_curator import curate_transactions
from .services.transaction_categorizer import add_category_column_to_database, recategorize_all_transactions
from .services.document_processor import DocumentProcessor
from typing import List, Optional
from pydantic import BaseModel
from enum import Enum
from fastapi.staticfiles import StaticFiles

# Progress tracking store
progress_store = {}

class ProcessingStatus(str, Enum):
    SUCCESS = "success"
    ERROR = "error"
    PROCESSING = "processing"

class ProcessingResponse(BaseModel):
    status: ProcessingStatus
    message: str
    transaction_count: int = 0
    output_file: str = ""
    processing_time: float = 0.0
    progress_id: Optional[str] = None

class ProgressResponse(BaseModel):
    progress_id: str
    total_files: int
    completed_files: int
    failed_files: int
    current_file: Optional[str] = None
    status: str
    completed_files_list: List[str] = []
    failed_files_list: List[str] = []



SECRET_KEY = "supersecretkey"  # In production, use a secure env var
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

fake_users_db = {
    "azureuser": {
        "username": "azureuser",
        "full_name": "Azure User",
        "hashed_password": "***REMOVED***",  # In production, hash passwords!
    }
}

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/login")

app = FastAPI(title="Bank Statement Processor", version="1.0.0")

# Mount static files for React app
print("🔧 Attempting to mount static files...")
try:
    static_dir = Path("backend/static")
    print(f"📁 Checking static directory: {static_dir.absolute()}")
    print(f"📁 Static directory exists: {static_dir.exists()}")
    print(f"📁 Static directory is dir: {static_dir.is_dir()}")

    if static_dir.exists() and static_dir.is_dir():
        print(f"📁 Contents of static directory: {list(static_dir.iterdir()) if static_dir.exists() else 'N/A'}")
        app.mount("/", StaticFiles(directory="backend/static", html=True), name="static")
        print(f"✅ Mounted static files from: {static_dir.absolute()}")
    else:
        print(f"⚠️ Static directory not found: {static_dir.absolute()}")
        # Create a simple fallback route
        @app.get("/")
        async def read_root():
            return {
                "message": "Bank Statement Processor API",
                "docs": "/docs",
                "health": "/api/health",
                "static_files_mounted": False
            }
except Exception as e:
    print(f"❌ Error mounting static files: {e}")
    print(f"❌ Error type: {type(e).__name__}")
    import traceback
    traceback.print_exc()

    @app.get("/")
    async def read_root():
        return {
            "message": "Bank Statement Processor API",
            "docs": "/docs",
            "health": "/api/health",
            "static_mounting_error": str(e)
        }

# Print server URL and docs on startup
@app.on_event("startup")
async def startup_event():
    print("=" * 50)
    print("🚀 FastAPI server starting up...")
    print(f"📍 Current working directory: {os.getcwd()}")
    print(f"🐍 Python executable: {sys.executable}")
    print(f"📚 Python path: {sys.path[:3]}...")  # Show first 3 paths
    print(f"🌐 Server will run on: http://0.0.0.0:8000")
    print("📖 Swagger docs: http://0.0.0.0:8000/docs")
    print("⚡ Azure S0 tier: 100 calls/minute rate limit")
    print("=" * 50)

    # Test database connection
    try:
        print("🗄️ Testing database connection...")
        db = SessionLocal()
        # Simple query to test connection
        result = db.execute("SELECT 1").fetchone()
        db.close()
        print("✅ Database connection successful")
    except Exception as e:
        print(f"❌ Database connection failed: {e}")
        print("⚠️ App will continue but database features may not work")

    # Test Azure Document Intelligence connection
    azure_endpoint = os.getenv("AZURE_FORM_RECOGNIZER_ENDPOINT_ANNA")
    azure_key = os.getenv("AZURE_FORM_RECOGNIZER_KEY_ANNA")
    if azure_endpoint and azure_key:
        print("🔗 Azure Document Intelligence configured")
    else:
        print("⚠️ Azure Document Intelligence not configured")

    print("✅ Startup complete!")


GOOGLE_CLIENT_ID = "369884272387-0v4mbms7748bo4v793elialngt3pne7q.apps.googleusercontent.com"  # TODO: Replace with your real client ID

# --- AUTHENTICATION ---
def verify_google_token(id_token: str):
    # Google's tokeninfo endpoint
    print(f"Calling Google tokeninfo endpoint for client ID: {GOOGLE_CLIENT_ID}")
    response = requests.get(f"https://oauth2.googleapis.com/tokeninfo?id_token={id_token}")
    print(f"Google response status: {response.status_code}")
    print(f"Google response content: {response.text}")

    if response.status_code != 200:
        print(f"Google API returned error status: {response.status_code}")
        return None

    data = response.json()
    print(f"Google token data: {data}")

    if data.get("aud") != GOOGLE_CLIENT_ID:
        print(f"Audience mismatch! Expected: {GOOGLE_CLIENT_ID}, Got: {data.get('aud')}")
        return None

    print("Google token verification successful")
    return data

@app.post("/api/google-login")
async def google_login(request: Request):
    body = await request.json()
    id_token = body.get("id_token")
    print(f"Google login attempt - ID token present: {bool(id_token)}")

    if not id_token:
        raise HTTPException(status_code=400, detail="Missing Google ID token")

    print(f"Verifying token with Google: {id_token[:50]}...")
    userinfo = verify_google_token(id_token)
    print(f"Google verification result: {userinfo}")

    if not userinfo:
        print("Google token verification failed")
        raise HTTPException(status_code=401, detail="Invalid Google ID token")

    print(f"Google login successful for user: {userinfo.get('email')}")
    # Issue our own JWT
    access_token = create_access_token(
        data={"sub": userinfo["email"]},
        expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    return {"access_token": access_token, "token_type": "bearer", "user": userinfo.get("name", userinfo["email"])}
def authenticate_user(username: str, password: str):
    user = fake_users_db.get(username)
    if not user or user["hashed_password"] != password:
        return None
    return user

def create_access_token(data: dict, expires_delta: timedelta = None):
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=15))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=401, detail="Invalid credentials")

        # Check if it's a Google user (contains @)
        if "@" in username:
            # For Google users, create a user object with their email
            user = {
                "username": username,
                "full_name": username,  # Use email as full name for Google users
                "hashed_password": "***REMOVED***"  # Placeholder for Google users
            }
            return user

        # For regular users, check the fake database
        user = fake_users_db.get(username)
        if user is None:
            raise HTTPException(status_code=401, detail="Invalid credentials")
        return user
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid credentials")

@app.post("/api/login")
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user = authenticate_user(form_data.username, form_data.password)
    if not user:
        raise HTTPException(status_code=400, detail="Incorrect username or password")
    access_token = create_access_token(
        data={"sub": user["username"]},
        expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    return {"access_token": access_token, "token_type": "bearer", "user": user["full_name"]}

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Initialize document processor
processor = DocumentProcessor()

# --- PROGRESS TRACKING ---
@app.get("/api/progress/{progress_id}", response_model=ProgressResponse)
async def get_progress(progress_id: str):
    """Get progress of file processing."""
    if progress_id not in progress_store:
        raise HTTPException(status_code=404, detail="Progress ID not found")

    return ProgressResponse(**progress_store[progress_id])

# --- PROTECTED UPLOAD ---
@app.post("/api/upload", response_model=ProcessingResponse)
async def upload_document(files: List[UploadFile] = File(...), user: dict = Depends(get_current_user)):
    """Upload and process multiple PDF documents synchronously."""
    if not files:
        raise HTTPException(status_code=400, detail="No files provided")
    if len(files) > 200:
        raise HTTPException(status_code=400, detail="Maximum 200 files allowed")

    print(f"📁 DEBUG: Received {len(files)} files from frontend:")
    for i, file in enumerate(files, 1):
        print(f"  {i}. {file.filename}")

    # Create progress tracking
    progress_id = str(uuid.uuid4())
    progress_store[progress_id] = {
        "progress_id": progress_id,
        "total_files": len(files),
        "completed_files": 0,
        "failed_files": 0,
        "current_file": None,
        "status": "processing",
        "completed_files_list": [],
        "failed_files_list": []
    }

    temp_files = []
    start_time = time.time()

    try:
        # Save uploaded files to temp locations
        for file in files:
            if not file.filename.endswith('.pdf'):
                raise HTTPException(status_code=400, detail=f"File {file.filename} is not a PDF")
            with tempfile.NamedTemporaryFile(delete=False, suffix='.pdf') as tmp_file:
                content = await file.read()
                tmp_file.write(content)
                tmp_file_path = tmp_file.name
                temp_files.append((tmp_file_path, file.filename))

        # Process files synchronously (one by one) to ensure no data loss
        successful_results = []
        output_files = []

        print(f"🚀 Starting batch processing of {len(temp_files)} files...")
        batch_start_time = time.time()

        for i, (tmp_path, orig_name) in enumerate(temp_files, 1):
            file_start_time = time.time()
            try:
                # Update current file being processed
                progress_store[progress_id]["current_file"] = orig_name

                # Process synchronously - no async/await here for safety
                result = processor.process_document_sync(tmp_path, orig_name)

                successful_results.append(result)
                output_files.append(result["output_file"])

                file_processing_time = time.time() - file_start_time
                elapsed_total = time.time() - batch_start_time
                avg_time_per_file = elapsed_total / i
                estimated_remaining = avg_time_per_file * (len(temp_files) - i)

                # Update progress
                progress_store[progress_id]["completed_files"] += 1
                progress_store[progress_id]["completed_files_list"].append(orig_name)

                print(f"⏱️  Elapsed: {round(elapsed_total, 2)}s | Est. remaining: {round(estimated_remaining, 2)}s")
                print(f"📊 Progress: {progress_store[progress_id]['completed_files']}/{len(temp_files)} files ({(progress_store[progress_id]['completed_files']/len(temp_files)*100):.1f}%)")
                print(f"✅ File {i}/{len(temp_files)} completed in {round(file_processing_time, 2)}s")

            except Exception as e:
                file_processing_time = time.time() - file_start_time

                progress_store[progress_id]["failed_files"] += 1
                progress_store[progress_id]["failed_files_list"].append(orig_name)

                # Continue with next file instead of failing completely
                continue

        # Clean up temp files
        for tmp_path, _ in temp_files:
            if os.path.exists(tmp_path):
                os.unlink(tmp_path)

        total_processing_time = time.time() - start_time

        # Update final progress status
        progress_store[progress_id]["status"] = "completed"
        batch_total_time = time.time() - batch_start_time

        # Log completion summary
        print(f"🎉 Batch processing complete! Total time: {round(batch_total_time, 2)}s")
        print(f"📞 Total Azure API calls made: {len(temp_files)}")

        # Combine results if multiple files
        if len(output_files) > 1:
            dfs = []
            for of in output_files:
                path = Path("../../saved_files") / of
                if path.exists():
                    df = pd.read_csv(path)
                    dfs.append(df)
                    print(f"Loaded {len(df)} transactions from {of}")
                    path.unlink()  # Delete individual file

            if dfs:
                combined_df = pd.concat(dfs, ignore_index=True)
                combined_filename = f"combined_transactions_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
                combined_path = Path("../../saved_files") / combined_filename
                combined_df.to_csv(combined_path, index=False, encoding='utf-8-sig')
                total_count = len(combined_df)
                output_file = combined_filename
                print(f"Combined {len(dfs)} files into {total_count} total transactions")
            else:
                raise HTTPException(status_code=500, detail="Failed to combine results")
        else:
            total_count = successful_results[0]["transaction_count"] if successful_results else 0
            output_file = output_files[0] if output_files else ""

        success_message = f"Successfully processed {len(successful_results)}/{len(temp_files)} documents"
        if progress_store[progress_id]["failed_files"] > 0:
            success_message += f" ({progress_store[progress_id]['failed_files']} failed)"

        return ProcessingResponse(
            status=ProcessingStatus.SUCCESS,
            message=success_message,
            transaction_count=total_count,
            output_file=output_file,
            processing_time=round(total_processing_time, 2),
            progress_id=progress_id
        )
    except Exception as e:
        # Update progress on error
        progress_store[progress_id]["status"] = "error"

        # Clean up temp files on error
        for tmp_path, _ in temp_files:
            if os.path.exists(tmp_path):
                os.unlink(tmp_path)
        raise HTTPException(status_code=500, detail=f"Processing failed: {str(e)}")
# --- PROTECTED DOWNLOAD ---
@app.get("/api/download/{filename}")
async def download_file(filename: str, user: dict = Depends(get_current_user)):
    """Download processed CSV file."""
    file_path = Path("../../saved_files") / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(
        path=file_path,
        filename=filename,
        media_type='text/csv'
    )


# --- SERVE CSV AS JSON TABLE ---
@app.get("/api/table/{filename}")
async def get_table(filename: str, user: dict = Depends(get_current_user)):
    file_path = Path("../../saved_files") / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    try:
        df = pd.read_csv(file_path)
        return JSONResponse(content={
            "columns": list(df.columns),
            "rows": df.fillna("").values.tolist()
        })
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to read table: {str(e)}")

# --- SAVE EDITED TABLE TO DATABASE ---

@app.post("/api/save-table")
async def save_table(
    payload: dict = Body(...),
    user: dict = Depends(get_current_user)
):
    print(f"DEBUG: Received payload: {payload}")

    # Handle different payload formats
    if "table_data" in payload:
        # Frontend is sending array of objects
        table_data = payload.get("table_data")
        if not table_data or not isinstance(table_data, list):
            raise HTTPException(status_code=400, detail="Invalid table_data format")

        # Extract columns from first row
        if not table_data:
            raise HTTPException(status_code=400, detail="No data to save")

        columns = list(table_data[0].keys())
        rows = [list(row.values()) for row in table_data]

        print(f"DEBUG: Converted table_data format - columns: {columns}")
        print(f"DEBUG: rows count: {len(rows)}")
    else:
        # Original format with columns and rows
        columns = payload.get("columns")
        rows = payload.get("rows")
        print(f"DEBUG: Original format - columns: {columns}")
        print(f"DEBUG: rows: {rows}")

    if not columns or not rows:
        print(f"DEBUG: Missing columns or rows - columns: {bool(columns)}, rows: {bool(rows)}")
        raise HTTPException(status_code=400, detail="Missing columns or rows")

    def normalize(col):
        return col.lower().replace(" ", "_")
    model_fields = [normalize(col) for col in columns]

    # Get valid fields from MillenniumTransactionRaw model
    valid_fields = set(MillenniumTransactionRaw.__table__.columns.keys())
    float_fields = {"amount_posted", "transaction_amount", "amount"}
    int_fields = set()  # No int fields except id, which is autoincrement
    date_fields = {"transaction_date", "effective_date"}

    import re
    def clean_float(val):
        if val is None or val == "":
            return None
        try:
            # Remove currency symbols, spaces, and thousands separators
            val = str(val)
            val = re.sub(r"[^0-9,\.-]", "", val)  # keep digits, comma, dot, minus
            val = val.replace(",", "")  # remove thousands separator (comma)
            return float(val)
        except Exception:
            return None

    db: Session = SessionLocal()
    try:
        # Check for existing transactions to avoid duplicates
        existing_transactions = db.query(MillenniumTransactionRaw).all()
        existing_signatures = set()

        for existing in existing_transactions:
            # Create signature based on key fields
            amt = existing.amount_posted if existing.amount_posted is not None else existing.amount
            signature = (
                existing.transaction_date,
                existing.description,
                existing.beneficiary,
                amt,
                existing.transaction_type,
                existing.source_account
            )
            existing_signatures.add(signature)

        new_rows_count = 0
        potential_duplicates = []

        for row in rows:
            data = {}
            for field, value in zip(model_fields, row):
                if field not in valid_fields:
                    continue
                if field in float_fields:
                    data[field] = clean_float(value)
                elif field in date_fields:
                    if value:
                        try:
                            data[field] = pd.to_datetime(value).date()
                        except Exception:
                            data[field] = None
                    else:
                        data[field] = None
                else:
                    data[field] = value if value not in (None, "") else None

            # Fill missing fields with None
            for field in valid_fields:
                if field not in data and field != "id":
                    data[field] = None

            # Create signature for current row
            amt = data.get('amount_posted') or data.get('amount')
            current_signature = (
                data.get('transaction_date'),
                data.get('description'),
                data.get('beneficiary'),
                amt,
                data.get('transaction_type'),
                data.get('source_account')
            )

            # Check if this would be a duplicate (for logging purposes)
            if current_signature in existing_signatures:
                potential_duplicates.append(data)

            # Add all transactions regardless of duplicates
            db.add(MillenniumTransactionRaw(**data))
            new_rows_count += 1
            existing_signatures.add(current_signature)

        if new_rows_count > 0:
            db.commit()
            print(f"Added {new_rows_count} new transactions to database")
        else:
            print("No new transactions to add")

        # Log potential duplicates
        if potential_duplicates:
            print(f"⚠️  Found {len(potential_duplicates)} potential duplicate transactions (but all were saved):")
            for i, dup in enumerate(potential_duplicates, 1):
                print(f"  {i}. Date: {dup.get('transaction_date')}, "
                      f"Description: {dup.get('description')}, "
                      f"Beneficiary: {dup.get('beneficiary')}, "
                      f"Amount: {dup.get('amount_posted') or dup.get('amount')}, "
                      f"Type: {dup.get('transaction_type')}, "
                      f"Account: {dup.get('source_account')}")
        else:
            print("✅ No potential duplicate transactions found")

        # Get curated table count before ETL
        curated_before = db.query(MillenniumTransactionCurated).count()

        # Run ETL to populate curated table (only processes new transactions now)
        curate_transactions(db)

        # Get curated table count after ETL
        curated_after = db.query(MillenniumTransactionCurated).count()
        curated_added = curated_after - curated_before

        print(f"📊 ETL Processing: Added {curated_added} transactions to curated table")
        print(f"📈 Total transactions in curated table: {curated_after}")

        return {"status": "success", "message": f"Processed {new_rows_count} transactions, {len(potential_duplicates)} potential duplicates found (all saved), {curated_added} added to curated table"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to save table: {str(e)}")
    finally:
        db.close()

@app.get("/api/health")
async def health_check():
    """Health check endpoint with detailed diagnostics."""
    health_info = {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "python_version": sys.version,
        "working_directory": os.getcwd(),
        "environment": {
            "DATABASE_URI": bool(os.getenv("DATABASE_URI")),
            "AZURE_ENDPOINT": bool(os.getenv("AZURE_FORM_RECOGNIZER_ENDPOINT_ANNA")),
            "AZURE_KEY": bool(os.getenv("AZURE_FORM_RECOGNIZER_KEY_ANNA")),
        }
    }

    # Test database connection
    try:
        db = SessionLocal()
        result = db.execute("SELECT 1").fetchone()
        db.close()
        health_info["database"] = "connected"
    except Exception as e:
        health_info["database"] = f"error: {str(e)}"
        health_info["status"] = "degraded"

    # Check if static files are mounted
    try:
        static_dir = Path("backend/static")
        health_info["static_files"] = {
            "directory_exists": static_dir.exists(),
            "directory_path": str(static_dir.absolute()),
            "files_count": len(list(static_dir.iterdir())) if static_dir.exists() else 0
        }
    except Exception as e:
        health_info["static_files"] = f"error: {str(e)}"

    # Check app routes
    health_info["routes_count"] = len(app.routes)

    return health_info

@app.get("/api/google-client-config")
async def get_google_client_config():
    """Get Google OAuth client configuration for debugging."""
    return {
        "client_id": GOOGLE_CLIENT_ID,
        "redirect_uri": "http://localhost:3000",
        "scope": "openid email profile"
    }

@app.post("/api/categorize-transactions")
async def trigger_categorization(user: dict = Depends(get_current_user)):
    """Trigger transaction categorization process."""
    try:
        # Add category column if it doesn't exist
        add_category_column_to_database()

        # Re-categorize all transactions with updated beneficiary-aware logic
        recategorize_all_transactions()

        return {"status": "success", "message": "Transactions categorized successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Categorization failed: {str(e)}")

@app.post("/api/recategorize-transactions")
async def trigger_recategorization(user: dict = Depends(get_current_user)):
    """Re-categorize all transactions with updated logic."""
    try:
        # Re-categorize all transactions with updated beneficiary-aware logic
        recategorize_all_transactions()

        return {"status": "success", "message": "Transactions re-categorized successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Re-categorization failed: {str(e)}")

@app.get("/api/categories")
async def get_categories(user: dict = Depends(get_current_user)):
    """Get all available categories."""
    from .services.transaction_categorizer import TransactionCategorizer
    categorizer = TransactionCategorizer()
    return {"categories": list(categorizer.category_mappings.keys())}

@app.get("/api/curated")
async def get_curated_transactions(user: dict = Depends(get_current_user)):
    db: Session = SessionLocal()
    try:
        rows = db.query(MillenniumTransactionCurated).all()
        # Convert SQLAlchemy objects to dicts
        result = []
        for row in rows:
            result.append({
                "id": row.id,
                "transaction_date": row.transaction_date.isoformat() if row.transaction_date else None,
                "transaction_type": row.transaction_type,
                "beneficiary": row.beneficiary,
                "description": row.description,
                "card_number": row.card_number,
                "card_holder": row.card_holder,
                "amount_received": row.amount_received,
                "amount_spent": row.amount_spent,
                "daily_transaction_number": row.daily_transaction_number,
                "source_account": row.source_account,
                "originator": row.originator,
                "payer": row.payer,
                "beneficiary_bank": row.beneficiary_bank,
                "destination_account": row.destination_account,
                "transaction_location": row.transaction_location,
                "category": row.category or "Other"
            })
        return result
    finally:
        db.close()