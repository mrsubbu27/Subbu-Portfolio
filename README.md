# Subbu — Personal Portfolio

Redesigned editorial portfolio inspired by bold alternating color blocks, SVG wave transitions, cutout hero photography, and tactile CSS 3D depth (swinging ID lanyard badge, tilted push-pin process cards, interactive spotlight project cards).

## Quick Setup & Customization

All text, skills, projects, certifications, and links live in `data/portfolio.json`.

### 1. Add your Resume PDF (enables Hero download link)
1. Save your resume as `assets/resume.pdf`.
2. In `data/portfolio.json`, set:
   ```json
   "resume": "assets/resume.pdf"
   ```

### 2. Enable direct contact form delivery (optional)
By default, submitting the contact form opens a pre-filled email draft (`mailto:`). To send messages directly with no backend, create a free form on [Formspree](https://formspree.io) or [Web3Forms](https://web3forms.com) and set `"formEndpoint"` in `data/portfolio.json`.

### 3. Preview locally
```bash
python -m http.server 8000
```
Open `http://localhost:8000`.

### 4. Deploy to GitHub Pages
Push the contents of this folder to the root of your `Subbu-Portfolio` repository (`main` branch).
