import shutil
import os

src_dir = "/Users/bhavik/.gemini/antigravity-ide/brain/6c190730-8670-4327-b412-3fff5baa7a3e"
dest_dir = "/Users/bhavik/project/new/assets"

os.makedirs(dest_dir, exist_ok=True)

mappings = {
    "hero_ganesha_1784971739250.png": "hero_ganesha.png",
    "gallery_darshan_1784971753247.png": "gallery_darshan.png",
    "gallery_aagman_1784971767569.png": "gallery_aagman.png",
    "gallery_social_1784971782027.png": "gallery_social.png"
}

for src_file, dest_file in mappings.items():
    src_path = os.path.join(src_dir, src_file)
    dest_path = os.path.join(dest_dir, dest_file)
    if os.path.exists(src_path):
        shutil.copy(src_path, dest_path)
        print(f"Copied {src_file} to {dest_file}")
    else:
        print(f"Source not found: {src_path}")
