import os
import pandas as pd

def convert_excel_to_txt(data_dir):
    """Traverse through the data directory and convert Excel files to TXT."""
    for root, dirs, files in os.walk(data_dir):
        for file in files:
            if file.lower().endswith(('.xlsx', '.xls')) and not file.startswith('~$'):  # skip temp Excel cache files
                excel_path = os.path.join(root, file)
                txt_filename = os.path.splitext(file)[0] + '.txt'
                txt_path = os.path.join(root, txt_filename)

                try:
                    df = pd.read_excel(excel_path)

                    # Save to .txt with tab separator or simple space-separated format
                    df.to_csv(txt_path, index=False, sep='\t')  # Use '\t' for better structure

                    print(f"+++ Converted: {excel_path} → {txt_path}")
                except Exception as e:
                    print(f"!!! Failed to convert {excel_path}: {e}")

# --- MAIN EXECUTION ---
if __name__ == "__main__":
    DATA_DIR = "backend/data"
    convert_excel_to_txt(DATA_DIR)
