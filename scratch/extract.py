import json
import os

transcript_path = r"C:\Users\akash\.gemini\antigravity-ide\brain\f368dc90-b6ea-4626-8dd8-d3d8a637376c\.system_generated\logs\transcript.jsonl"
output_path = r"C:\Users\akash\Downloads\sky_nextv9\scratch\extracted_toggle.html"

with open(transcript_path, 'r', encoding='utf-8') as f:
    for line in f:
        data = json.loads(line)
        if data.get("step_index") == 184:
            content = data.get("content", "")
            # We want to extract everything between <USER_REQUEST> and </USER_REQUEST> or just the code block
            # Let's save the full content of the message first
            with open(output_path, 'w', encoding='utf-8') as out_f:
                out_f.write(content)
            print("Successfully extracted content to:", output_path)
            break
