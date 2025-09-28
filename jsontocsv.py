import json
import csv
import sys

def json_to_csv(json_file, csv_file):
    with open(json_file, 'r') as file:
        data = json.load(file)
    if not isinstance(data, list):
        data = [data]
    
    headers = list(data[0].keys())
    
    with open(csv_file, 'w', newline='') as file:
        writer = csv.DictWriter(file, fieldnames=headers)
        writer.writeheader()
        writer.writerows(data)

if __name__ == "__main__":
    json_file = "done.json"
    csv_file = "done.csv"
    
    json_to_csv(json_file, csv_file)
    print(f"Conversion complete. CSV file saved as {csv_file}")
