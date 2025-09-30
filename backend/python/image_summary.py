import base64
import os
from mistralai import Mistral

def encode_image(image_path):
    """Encode the image to base64."""
    try:
        with open(image_path, "rb") as image_file:
            return base64.b64encode(image_file.read()).decode('utf-8')
    except FileNotFoundError:
        print(f"Error: The file {image_path} was not found.")
        return None
    except Exception as e:
        print(f"Error: {e}")
        return None

def summarize_image(base64_image, client, model="pixtral-12b-2409"):
    """Send image to Mistral and get a summary."""
    messages = [
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "Describe Whatever is present in  the image in structured detail?"},
                {"type": "image_url", "image_url": f"data:image/jpeg;base64,{base64_image}"}
            ]
        }
    ]
    try:
        response = client.chat.complete(model=model, messages=messages)
        return response.choices[0].message.content.strip()
    except Exception as e:
        print(f"Error summarizing image: {e}")
        return "Error during summary"

def process_directory(data_dir, api_key="A09MTex4QtxYpteg8KYoWN6Rj4x4xFH3"):
    """Process all subdirectories and images inside data_dir."""
    client = Mistral(api_key=api_key)

    for subdir in os.listdir(data_dir):
        subdir_path = os.path.join(data_dir, subdir)

        if os.path.isdir(subdir_path):
            print(f"\n Processing folder: {subdir_path}")
            output_txt = os.path.join(subdir_path, "summary.txt")

            with open(output_txt, mode='w', encoding='utf-8') as txtfile:
                for file in os.listdir(subdir_path):
                    if file.lower().endswith((".jpg", ".jpeg", ".png")):
                        image_path = os.path.join(subdir_path, file)
                        print(f" Summarizing: {image_path}")
                        base64_image = encode_image(image_path)

                        if base64_image:
                            summary = summarize_image(base64_image, client)
                        else:
                            summary = "Failed to encode"

                        txtfile.write(f"Image: {file}\nSummary: {summary}\n\n")

# --- MAIN EXECUTION ---
if __name__ == "__main__":
    DATA_DIR = "backend/data"  # root directory
    API_KEY = "A09MTex4QtxYpteg8KYoWN6Rj4x4xFH3"  # use environment var in prod
    process_directory(DATA_DIR, API_KEY)
