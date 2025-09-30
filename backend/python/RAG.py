from excel2txt import convert_excel_to_txt
from pdf2img import process_directory_p 
from image_summary import process_directory

import os
import sys
import json
import re
import traceback
from dotenv import load_dotenv
from langchain_community.document_loaders import TextLoader
from langchain_community.vectorstores import FAISS
from langchain.chains import RetrievalQA
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.prompts import PromptTemplate

# Gemini / Vertex AI imports
import vertexai
from vertexai.language_models import TextGenerationModel
from langchain.embeddings import HuggingFaceEmbeddings  

# Load environment variables
load_dotenv()
GEMINI_SERVICE_ACCOUNT_JSON = os.environ.get("GEMINI_SERVICE_ACCOUNT_JSON")  # path to service account JSON
GEMINI_PROJECT = os.environ.get("GEMINI_PROJECT")  # GCP project id
GEMINI_LOCATION = os.environ.get("GEMINI_LOCATION", "us-central1")  # region

if not GEMINI_SERVICE_ACCOUNT_JSON or not GEMINI_PROJECT:
    raise ValueError("Set GEMINI_SERVICE_ACCOUNT_JSON and GEMINI_PROJECT in .env")

# Initialize Vertex AI / Gemini
os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = GEMINI_SERVICE_ACCOUNT_JSON
vertexai.init(project=GEMINI_PROJECT, location=GEMINI_LOCATION)

# --- JSON Cleaning ---
def clean_json_output(raw_output: str) -> str:
    return re.sub(r"```(?:json)?\n?([\s\S]+?)\n?```", r"\1", raw_output.strip())

def repair_json_with_llm(messy_output: str, llm) -> dict:
    fix_prompt = PromptTemplate.from_template("""
    You are a JSON fixing assistant.

    Below is a possibly invalid or unstructured attempt at JSON. Your job is to:
    - Extract and clean the JSON content
    - Ensure it matches this structure exactly:
      {{
        "data_domains": [
            {{"domain": "Domain Name", "description": "Description", "Business Context": "Context", "Data_or_Report": "Data or Report"}}
        ]
      }}

    If no valid domains are found, return:
    {{
        "data_domains": []
    }}

    Here is the text:
    {raw_output}

    Respond ONLY with valid JSON.
    """)
    resp = llm.predict(fix_prompt.format(raw_output=messy_output))
    try:
        return json.loads(resp.text)
    except json.JSONDecodeError:
        return {"error": "Post-processing failed", "raw_output": messy_output, "fixed_attempt": resp.text}

# --- Create FAISS vectorstore ---
def create_vectordb(split_docs):
    try:
        print("+++ Creating embeddings with HuggingFace (Gemini embedding API not yet used)...")
        embedding = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
        vectordb = FAISS.from_documents(split_docs, embedding)
        return vectordb
    except Exception as e:
        print("!!! Embedding failed. Retrying fallback HuggingFace embeddings...")
        embedding = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
        vectordb = FAISS.from_documents(split_docs, embedding)
        return vectordb

# --- Main ---
def main(data_dir):
    data_dir = os.path.abspath(data_dir)
    documents = []

    print(f" Starting preprocessing in: {data_dir}")
    process_directory_p(data_dir)
    process_directory(data_dir, GEMINI_SERVICE_ACCOUNT_JSON)
    convert_excel_to_txt(data_dir)
    print("+++ Preprocessing complete.")

    print("Loading text documents...")
    for root, _, files in os.walk(data_dir):
        for file in files:
            if file.endswith(".txt"):
                file_path = os.path.join(root, file)
                try:
                    with open(file_path, 'r', encoding='utf-8') as f:
                        content = f.read()
                        if not content.strip() or content.strip().startswith("{"):
                            continue
                    documents.extend(TextLoader(file_path, encoding='utf-8').load())
                except Exception as e:
                    print(f"!!! Failed to load {file_path}: {e}")

    if not documents:
        return {"error": "No valid text documents found."}

    print(f"+++ Loaded {len(documents)} document(s).")

    # Prompts
    question_prompt = PromptTemplate.from_template("""
    Analyze document content and identify any business data domains.

    Document:
    {context}

    Respond only in JSON with:
    {{
        "data_domains": [
            {{"domain": "Domain Name", "description": "Description", "Business Context": "Context", "Data_or_Report": "Data or Report"}}
        ]
    }}
    """)

    combine_prompt = PromptTemplate.from_template("""
    Merge JSON summaries of document chunks intelligently.

    Format:
    {{
        "data_domains": [
            {{"domain": "Domain Name", "description": "Description", "Business Context": "Context", "Data_or_Report": "Data or Report"}}
        ]
    }}

    Chunk summaries:
    {summaries}
    """)

    # RAG setup
    print(" Setting up RAG chain...")
    text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=100)
    split_docs = text_splitter.split_documents(documents)
    vectordb = create_vectordb(split_docs)
    retriever = vectordb.as_retriever(search_kwargs={"k": 15})

    # Gemini LLM
    llm = TextGenerationModel.from_pretrained("gemini")  # replace with correct Gemini model name

    query = """Analyze dataset for data domains like Manufacturing, Sales, Product Development etc. Respond in JSON only."""
    print(" Executing query...")
    raw_response = llm.predict(query).text

    try:
        cleaned = clean_json_output(raw_response)
        parsed_json = json.loads(cleaned)
    except json.JSONDecodeError:
        parsed_json = repair_json_with_llm(raw_response, llm)

    return parsed_json

# --- Main Execution ---
if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit("!!! Missing job directory argument.")

    job_directory = os.path.abspath(sys.argv[1])
    result_path = os.path.join(job_directory, '_result.json')
    error_path = os.path.join(job_directory, '_error.log')

    try:
        final_output = main(job_directory)
        with open(result_path, 'w', encoding='utf-8') as f:
            json.dump(final_output, f, indent=4)
        print(f"+++ Analysis complete. Result saved to {result_path}")
    except Exception as e:
        traceback.print_exc()
        with open(error_path, 'w', encoding='utf-8') as f:
            f.write(str(e))
        sys.exit(1)
