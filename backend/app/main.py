from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
import os
import sys
from pathlib import Path
import tempfile
from datetime import datetime

# Add the current directory to Python path for imports
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from services.document_processor import DocumentProcessor
from models import ProcessingResponse, ProcessingStatus


app = FastAPI(title="Bank Statement Processor", version="1.0.0")

# Print server URL and docs on startup
@app.on_event("startup")
async def startup_event():
    print("==============================================")
    print("🚀 FastAPI server running at: http://127.0.0.1:8000")
    print("Swagger docs: http://127.0.0.1:8000/docs")
    print("==============================================")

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

@app.post("/api/upload", response_model=ProcessingResponse)
async def upload_document(file: UploadFile = File(...)):
    """Upload and process a PDF document."""
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")
    
    try:
        # Save uploaded file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix='.pdf') as tmp_file:
            content = await file.read()
            tmp_file.write(content)
            tmp_file_path = tmp_file.name
        
        # Process the document (now synchronous)
        result = processor.process_document(tmp_file_path, file.filename)
        
        # Clean up temporary file
        os.unlink(tmp_file_path)
        
        return ProcessingResponse(
            status=ProcessingStatus.SUCCESS,
            message="Document processed successfully",
            transaction_count=result["transaction_count"],
            output_file=result["output_file"],
            processing_time=result["processing_time"]
        )
        
    except Exception as e:
        if 'tmp_file_path' in locals():
            os.unlink(tmp_file_path)
        raise HTTPException(status_code=500, detail=f"Processing failed: {str(e)}")

@app.get("/api/download/{filename}")
async def download_file(filename: str):
    """Download processed CSV file."""
    file_path = Path("../../saved_files") / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    
    return FileResponse(
        path=file_path,
        filename=filename,
        media_type='text/csv'
    )

@app.get("/api/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}
