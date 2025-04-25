# Bank Statements Extraction

A powerful and flexible Python SDK for processing PDF invoices and extracting transaction data. This codebase leverages regular expressions, Azure Document Intelligence, and LangChain's PDF loaders to reliably parse both single-page and multi-page PDF invoices and output structured data.

## Features

- **PDF Extraction:** Uses [`PyPDFLoader`](https://github.com/langchain-ai/langchain-community) and [PyPDF2](https://pypi.org/project/PyPDF2/) for robust PDF text extraction.
- **Transaction Parsing:** Applies advanced regular expressions to detect, split, and extract key transaction fields like dates, amounts, beneficiary names, card details, and more.
- **Azure Integration:** Seamlessly integrates with [Azure Document Intelligence](https://learn.microsoft.com/en-us/azure/applied-ai-services/document-intelligence/overview) to analyze invoices.
- **Environment Configurations:** Uses [dotenv](https://pypi.org/project/python-dotenv/) to securely manage API credentials and environment settings.
- **CSV Output:** Processes extracted transactions into [pandas](https://pandas.pydata.org/) DataFrames and writes structured CSV files for further analysis.

## Prerequisites

- Python 3.10
- [pipenv](https://pipenv.pypa.io/en/latest/) or [virtualenv](https://virtualenv.pypa.io/en/latest/)
- An active Azure Document Intelligence account and corresponding credentials

## Installation

1. **Clone the repository:**

    ```sh
    git clone https://github.com/your_username/doc-show-python-sdk.git
    cd doc-show-python-sdk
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

The SDK provides multiple approaches for PDF extraction and data parsing:

### Single-Page Extraction
Run the notebook [single_page_test_notebook.ipynb](c:\Users\User\github_projects\doc-show-python-sdk\single_page_test_notebook.ipynb) to test single-page invoice parsing. The notebook combines page texts and applies regex-based parsing to extract transaction fields.

### Multi-Page Extraction
For multi-page PDF documents, use the scripts in the `Azure_Document_Intelligence` folder. These scripts integrate Azure Document Intelligence to validate and improve parsing accuracy.

### Command-Line Example

You can also run the main parser from the command line:

```sh
python working_code_extraction_regex.py
```

This iterates through all PDF files in a provided folder, extracts transaction details, and saves the data into CSV files in the `saved_files` directory.

## Directory Structure

- **Azure_Document_Intelligence/** – Contains scripts for multi-page document extraction.
- **saved_files/** – Generated CSV files are saved here.
- **single_page_test_notebook.ipynb** – Notebook for interactive invoice testing and debugging.
- **working_code_extraction_regex.py** – Command-line executable script for transaction extraction.

## Contributing

Contributions are welcome! Please open an issue or submit a pull request with enhancements, bug fixes, or suggestions. Make sure to update tests as appropriate.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

For further information or to report issues, please visit the [GitHub repository](https://github.com/your_username/doc-show-python-sdk).
