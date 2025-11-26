# My Finances Analyst

A comprehensive



c:\Users\re_zi\AppData\Local\Packages\Microsoft.ScreenSketch_8wekyb3d8bbwe\TempState\Recordings\20251126-2156-42.4231674.mp4



A financial analysis platform that processes bank statements, categorizes transactions, and provides insightful visualizations. This application combines PDF extraction, transaction categorization, and a modern web dashboard to help you understand your spending patterns.

## Features

- **PDF Processing:** Extract transaction data from bank statements using Azure Document Intelligence
- **Smart Categorization:** Automatically categorize transactions using AI and rule-based systems
- **Interactive Dashboard:** Modern React dashboard with comprehensive spending analysis and visualizations
- **Transaction Analysis:** Compare spending patterns across years with detailed insights
- **Data Export:** Export processed data to CSV for further analysis
- **Multi-Bank Support:** Support for different bank statement formats

## Prerequisites

- Python 3.12
- [pipenv](https://pipenv.pypa.io/en/latest/) or [virtualenv](https://virtualenv.pypa.io/en/latest/)
- An active Azure Document Intelligence account and corresponding credentials

## Installation

1. **Clone the repository:**

    ```sh
    git clone https://github.com/rezart95/my-finances-analyst.git
    cd my-finances-analyst
    ```

2. **Install dependencies:**

    ```sh
    pip install -r requirements.txt
    ```

3. **Configure Environment Variables:**  
   Create a `.env` file in the root directory with your Azure credentials and other necessary configurations:

    ```env
    AZURE_FORM_RECOGNIZER_ENDPOINT=<your_endpoint>
    AZURE_FORM_RECOGNIZER_KEY=<your_key>
    ```

## Usage

### Backend Processing
The backend provides REST APIs for transaction processing and categorization:

```sh
# Start the backend server
cd backend
python -m uvicorn main:app --reload
```

### Frontend Dashboard
The React frontend provides an interactive dashboard for transaction analysis:

```sh
# Start the frontend
cd frontend
npm install
npm start
```

### Document Processing
Upload bank statements through the web interface or use the backend APIs directly for batch processing.

## Directory Structure

- **backend/** – FastAPI backend with transaction processing and categorization APIs
- **frontend/** – React dashboard application with data visualizations
- **saved_files/** – Processed transaction data organized by year
- **MillenniumBank/** – Bank-specific processing scripts and configurations
- **IntesaSanpaoloBank/** – Additional bank processing utilities

## Contributing

Contributions are welcome! Please open an issue or submit a pull request with enhancements, bug fixes, or suggestions. Make sure to update tests as appropriate.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

For further information or to report issues, please visit the [GitHub repository](https://github.com/rezart95/my-finances-analyst).


