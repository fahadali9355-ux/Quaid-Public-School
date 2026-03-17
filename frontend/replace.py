import os
import glob

def replace_in_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    new_content = content.replace('teal-', 'rose-')
    new_content = new_content.replace('teal', 'rose')
    new_content = new_content.replace('emerald-', 'red-')
    
    if new_content != content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Updated: {filepath}")

for root_dir in ['app', 'components']:
    for path in glob.glob(f"{root_dir}/**/*.tsx", recursive=True):
        replace_in_file(path)
    for path in glob.glob(f"{root_dir}/**/*.ts", recursive=True):
        replace_in_file(path)
    for path in glob.glob(f"{root_dir}/**/*.css", recursive=True):
        replace_in_file(path)

print("Done.")
