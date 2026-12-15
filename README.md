# MolecuLens

**An interactive Protein Data Bank explorer for molecular biology and biophysics.**

Visit the website: [axeclew.github.io/moleculens](https://axeclew.github.io/moleculens/).

MolecuLens retrieves publicly available structure files directly from the RCSB Protein Data Bank and renders them in the browser using NGL. Enter any four-character PDB accession to inspect a molecular structure in three dimensions.

MolecuLens is open source under the [MIT License](LICENSE). It is written in **JavaScript, HTML, and CSS**, with [NGL Viewer](https://nglviewer.org/) providing the 3D rendering.

## What it does

- Search RCSB PDB by protein name, or load an experimental structure by accession (for example `1CRN`, `4HHB`, or `1BNA`)
- Rotate, pan, zoom, and center structures naturally in 3D
- Switch among cartoon, ball-and-stick, and molecular-surface representations
- Color by secondary structure, chain, residue sequence, or element
- Isolate residue ranges, chains, or ligands with NGL selection syntax
- Export a high-resolution PNG snapshot

## Run locally

This is intentionally buildless: static HTML, CSS, and JavaScript. Serve `dist/` from any static web server, for example:

```bash
cd dist
python3 -m http.server 8080
```

Then open [http://localhost:8080](http://localhost:8080). This address works on your own computer while the server is running; everyone who clones the repo can run their own local copy. Press `Ctrl+C` in the terminal to stop the server. An internet connection is required for the NGL viewer and PDB data.

The viewer currently downloads legacy PDB-format coordinates. Some very large entries are available only in mmCIF and cannot yet be loaded by this version.

## Scientific notes

MolecuLens is an exploratory visualization interface, not a replacement for careful interpretation of deposition metadata, experimental methods, validation reports, or the primary literature. Structure coordinates are fetched from the [RCSB Protein Data Bank](https://www.rcsb.org/); 3D rendering is provided by [NGL Viewer](https://nglviewer.org/).

## Contributing

Contributions are welcome! Read [CONTRIBUTING.md](CONTRIBUTING.md) for setup, bug reports, and pull request guidance. You can also [open an issue](https://github.com/axeclew/moleculens/issues/new/choose) to report a problem or suggest an improvement.

## License

MIT
