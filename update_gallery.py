import os
import json

base_dir = "/Users/bhavik/project/new/assets/images/gallery"
output_file = os.path.join(base_dir, "manifest.json")

# Metadata mapping for existing files to preserve the exact details
metadata_mapping = {
    # Year, Filename
    ("2026", "gallery_darshan.png"): {
        "category": "darshan",
        "title": "Morning Maha Darshan (2026)",
        "desc": "The beautifully adorned clay murti of Gabheni Cha Sukhkarta."
    },
    ("2026", "gallery_aagman.png"): {
        "category": "procession",
        "title": "Vibrant Aagman Sohala (2026)",
        "desc": "Devotees dancing with flags and colors in joy during arrival."
    },
    ("2026", "gallery_social.png"): {
        "category": "social",
        "title": "Social Service Drive (2026)",
        "desc": "Volunteers distributing books and stationery to local primary schools."
    },
    ("2026", "hero_ganesha.png"): {
        "category": "darshan",
        "title": "Lord Ganesh on Golden Throne (2026)",
        "desc": "Main decoration theme showing a grand royal look."
    },
    ("2025", "ganesha_2025_darshan.png"): {
        "category": "darshan",
        "title": "Divine Shringar Darshan (2025)",
        "desc": "A stunning eco-friendly clay Ganesha idol adorned with warm glowing lights."
    },
    ("2025", "ganesha_2025_aagman.png"): {
        "category": "procession",
        "title": "Grand Arrival Procession (2025)",
        "desc": "A majestic arrival procession with traditional music and colorful celebrations."
    },
    ("2025", "gallery_social.png"): {
        "category": "social",
        "title": "Blood Donation Camp (2025)",
        "desc": "Annual blood drive organized by the mandal, collecting 250+ bottles."
    },
    ("2024", "ganesha_2024_darshan.png"): {
        "category": "darshan",
        "title": "Pratham Darshan (2024)",
        "desc": "First year of Gabheni Cha Sukhkarta on the golden throne with flower decorations."
    },
    ("2024", "ganesha_2024_aagman.png"): {
        "category": "procession",
        "title": "First Welcoming Ceremony (2024)",
        "desc": "Vibrant welcoming celebration in the streets of Gabheni."
    },
    ("2024", "gallery_social.png"): {
        "category": "social",
        "title": "Scholarship & Aid Program (2024)",
        "desc": "Providing textbooks and educational support to underprivileged children."
    }
}

def guess_metadata(year, filename):
    # Strip extension
    name_without_ext = os.path.splitext(filename)[0]
    
    # Clean up name for title
    cleaned_name = name_without_ext.replace("_", " ").replace("-", " ")
    # Capitalize words
    title = " ".join([word.capitalize() for word in cleaned_name.split()])
    
    # Category guess
    lower_filename = filename.lower()
    if "darshan" in lower_filename or "hero" in lower_filename or "ganesha" in lower_filename:
        category = "darshan"
    elif "aagman" in lower_filename or "procession" in lower_filename:
        category = "procession"
    elif "social" in lower_filename or "camp" in lower_filename or "aid" in lower_filename:
        category = "social"
    else:
        category = "darshan" # default fallback
        
    return {
        "category": category,
        "title": f"{title} ({year})",
        "desc": f"Captured moment from the {year} Ganeshotsav celebration."
    }

def main():
    photos = []
    years = ["2024", "2025", "2026"]
    
    for year in years:
        year_dir = os.path.join(base_dir, year)
        if not os.path.exists(year_dir):
            continue
            
        # Get sorted list of files in the directory
        files = sorted(os.listdir(year_dir))
        for f in files:
            # Check if it's an image file
            if f.lower().endswith(('.png', '.jpg', '.jpeg', '.webp', '.gif')):
                # Try to get existing metadata
                meta = metadata_mapping.get((year, f))
                if not meta:
                    meta = guess_metadata(year, f)
                
                relative_src = f"assets/images/gallery/{year}/{f}"
                
                photos.append({
                    "year": year,
                    "category": meta["category"],
                    "src": relative_src,
                    "title": meta["title"],
                    "desc": meta["desc"]
                })
                
    # Write to manifest.json
    with open(output_file, 'w', encoding='utf-8') as outfile:
        json.dump(photos, outfile, indent=2)
        
    print(f"Generated manifest with {len(photos)} photos at: {output_file}")

if __name__ == "__main__":
    main()
