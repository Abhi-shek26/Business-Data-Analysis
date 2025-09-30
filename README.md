# RAG-Based Document and Image Analysis Platform

## Overview

This project is a full-stack web application that automates the extraction, summarization, and analysis of structured data from documents (PDF, Excel) and images. It implements a Retrieval-Augmented Generation (RAG) pipeline for domain-specific insights.

Your role: **Full Stack Engineer** – responsible for frontend development, REST API integration, backend orchestration, and deployment.

ML/AI components: Implemented by a colleague – includes preprocessing pipelines, embeddings, vector database integration, and language model interaction.

## Features

### Frontend
Built using **React**.

*   **Pages:**
    *   `Upload Page`: Users can upload documents (PDFs, Excel) and provide API keys.
    *   `Result Page`: Displays JSON response generated from backend RAG analysis.
*   **Components:**
    *   `DomainCard.jsx`: Displays a single data domain summary.
    *   `ProductListCard.jsx`: Displays lists of extracted data/reports.
    *   `JsonViewer.jsx`: Visualizes JSON output from the backend.
    *   `LoadingSpinner.jsx`: Shows a loading animation during processing.
*   **Services:**
    *   `api.js`: Manages REST API calls to the backend.
*   **Styling:**
    *   CSS modules are used per component for modular and scoped styling.

### Backend
Written in **Python** with a modular architecture.

*   **Document Preprocessing:**
    *   `excel2txt.py`: Converts Excel files to `.txt`.
    *   `pdf2image.py`: Converts PDF pages to JPEG images.
    *   `image_summary.py`: Summarizes images using the Mistral API.
*   **RAG Pipeline:**
    *   `RAG.py` orchestrates the workflow:
        *   Preprocesses documents and images.
        *   Loads text documents into a FAISS vectorstore with embeddings.
        *   Queries the LLM (Gemini / Vertex AI) for data domain analysis.
        *   Cleans and repairs JSON output.
*   **REST API Integration:**
    *   Exposes endpoints for file upload and analysis results, connecting to the React frontend.

## Backend Requirements

Install dependencies with:
``
pip install -r requirements.txt
``

## Environment Variables

Create a `.env` file in the `backend` folder for authentication with Vertex AI / Gemini APIs. For local development, the Mistral API key is used directly in `image_summary.py`.
``
GEMINI_SERVICE_ACCOUNT_JSON=path/to/service_account.json
GEMINI_PROJECT=your-gcp-project-id
GEMINI_LOCATION=us-central1
``

## How It Works

1.  A user uploads files via the frontend form.
2.  Backend preprocessing begins:
    *   PDFs are converted to JPEGs.
    *   Excel files are converted to TXT.
    *   Images are summarized with the Mistral API.
3.  Documents are loaded into a FAISS vectorstore.
4.  The RAG pipeline queries the Gemini/Vertex AI LLM for domain extraction.
5.  The JSON result is cleaned and returned to the frontend.
6.  The frontend displays the JSON in a readable format.

## Usage

### Backend
``
npm run dev
``

### Frontend
``
npm install
npm start
``

## Notes

*   All ML/NLP/LLM logic was implemented by a colleague. The Full Stack Engineer role is responsible for the frontend, REST API integration, orchestration, and deployment.
*   Ensure GCP Vertex AI API and billing are enabled for Gemini integration.
*   Use environment variables for keys and service account paths.
