# 3D Scientific Model Attributions & Open Licenses — SCIENCEVERSE 10

SCIENCEVERSE 10 bundles **only** individually verified, openly licensed 3D models that explicitly permit educational and public website redistribution. No copyrighted 3D models are used without permission, and no full-body GLB is substituted for individual organs.

## 1. Bundled Individual Human Anatomy GLB Models (`./models/*.glb`)
- **Author & Source:** Vinish.Dev Free Human Anatomy 3D Pack — https://vinish.dev/free-3d-models/human-anatomy
- **License:** Creative Commons Attribution 4.0 International (**CC BY 4.0**) — https://creativecommons.org/licenses/by/4.0/
- **Embedded License:** Every bundled `.glb` file includes the CC BY 4.0 credit line inside its `asset.copyright` metadata field.
- **Changes Made:** Normalized bounding-box scale and centering for mobile WebGL, added interactive Three.js raycaster selection/highlighting, and mapped Hindi (Devanagari) educational explanations and AI Teacher context.

| Bundled File (`models/`) | Organ / Module | Size | Attribution Line |
| --- | --- | --- | --- |
| `circulatory-heart.glb` | Human Heart (`circulatory`) | 530 KB | `"Anatomical Heart" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0` |
| `respiratory-lungs.glb` | Human Lungs & Trachea (`respiratory`) | 1006 KB | `"Human Lungs" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0` |
| `excretory-kidneys.glb` | Human Kidneys, Ureters & Bladder (`excretory`) | 467 KB | `"Human Kidneys" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0` |
| `nervous-brain.glb` | Human Brain (`nervous`) | 1074 KB | `"Human Brain" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0` |
| `human-eye.glb` | Human Eyeball (`eye3d`) | 189 KB | `"Human Eyeball" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0` |
| `digestive-stomach.glb` | Human Stomach (`digestive`) | 388 KB | `"Human Stomach" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0` |
| `digestive-liver.glb` | Human Liver & Gallbladder (`digestive`) | 360 KB | `"Human Liver" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0` |
| `digestive-intestines.glb` | Human Intestines (`digestive`) | 603 KB | `"Human Intestines" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0` |

> **Note on Reproductive System (`reproductive`):** No separate CC BY 4.0 GLB is bundled for this module; the viewer explicitly informs the student and keeps the textbook-aligned interactive Three.js 3D fallback active.

## 2. NIH / National Library of Medicine — PubChem 3D Conformer Database
- **Source:** https://pubchem.ncbi.nlm.nih.gov/ (`https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/{name}/JSON?record_type=3d`)
- **License:** U.S. Government Public Domain (NIH / NCBI / NLM) — freely usable for educational 3D molecular visualization.
- **Molecules Supported:** Water (H₂O), Methane (CH₄), Carbon Dioxide (CO₂), Ethanol (C₂H₅OH), Ethanoic Acid (CH₃COOH), Glucose (C₆H₁₂O₆), Benzene (C₆H₆).

## 3. Additional Open-License Scientific Repositories Supported via Local Upload
- **HuBMAP Human Reference Atlas (HRA) 3D Reference Library** (CC BY 4.0): https://humanatlas.io/3d-reference-library
- **NIH 3D Portal & MRI Heart Library**: https://3d.nih.gov/collections/heart-library (verify per-entry license before redistribution)
