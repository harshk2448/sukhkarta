import shutil
import os

src_dir = "/Users/bhavik/.gemini/antigravity-ide/brain/0c059487-4666-4f50-9251-b86ecc1eb353"
dest_base = "/Users/bhavik/project/new/assets"

# Create directories
gallery_paths = {
    "2024": os.path.join(dest_base, "images", "gallery", "2024"),
    "2025": os.path.join(dest_base, "images", "gallery", "2025"),
    "2026": os.path.join(dest_base, "images", "gallery", "2026")
}

for yr, path in gallery_paths.items():
    os.makedirs(path, exist_ok=True)
    print(f"Ensured directory exists: {path}")

# Source mappings from brain folder to specific year subfolders
source_mappings = [
    ("ganesha_2025_darshan_1785152836592.png", os.path.join(gallery_paths["2025"], "ganesha_2025_darshan.png")),
    ("ganesha_2025_aagman_1785152849804.png", os.path.join(gallery_paths["2025"], "ganesha_2025_aagman.png")),
    ("ganesha_2024_darshan_1785152863489.png", os.path.join(gallery_paths["2024"], "ganesha_2024_darshan.png")),
    ("ganesha_2024_aagman_1785152878047.png", os.path.join(gallery_paths["2024"], "ganesha_2024_aagman.png"))
]

for src_file, dest_path in source_mappings:
    src_path = os.path.join(src_dir, src_file)
    if os.path.exists(src_path):
        shutil.copy(src_path, dest_path)
        print(f"Copied {src_file} to {dest_path}")
    else:
        print(f"Source not found in brain folder: {src_path}")

# Local mappings (from assets/ root to year-specific folders)
local_mappings = [
    ("gallery_darshan.png", os.path.join(gallery_paths["2026"], "gallery_darshan.png")),
    ("gallery_aagman.png", os.path.join(gallery_paths["2026"], "gallery_aagman.png")),
    ("hero_ganesha.png", os.path.join(gallery_paths["2026"], "hero_ganesha.png")),
    ("gallery_social.png", os.path.join(gallery_paths["2026"], "gallery_social.png")),
    ("gallery_social.png", os.path.join(gallery_paths["2025"], "gallery_social.png")),
    ("gallery_social.png", os.path.join(gallery_paths["2024"], "gallery_social.png")),
]

for src_file, dest_path in local_mappings:
    src_path = os.path.join(dest_base, src_file)
    if os.path.exists(src_path):
        shutil.copy(src_path, dest_path)
        print(f"Copied local {src_file} to {dest_path}")
    else:
        print(f"Local source not found: {src_path}")

# Run manifest updater if it exists
updater_path = "/Users/bhavik/project/new/update_gallery.py"
if os.path.exists(updater_path):
    print("Running update_gallery.py...")
    os.system(f"python3 {updater_path}")
