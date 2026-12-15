# Contributing to MolecuLens

Thanks for helping improve MolecuLens. Bug fixes, documentation, accessibility improvements, tests, and ideas are welcome.

## Get started

1. Fork the [repository](https://github.com/axeclew/moleculens) and clone your fork.
2. Run the app locally:

   ```bash
   cd moleculens/dist
   python3 -m http.server 8080
   ```

3. Open [http://localhost:8080](http://localhost:8080). An internet connection is required for NGL and RCSB data.
4. Create a branch for your change, make your edits, and test the affected behavior in a browser. Check that the sample structures load and that controls work when relevant.
5. Push your branch to your fork and open a pull request against `main`. Explain the problem, the change, and how you tested it; screenshots are useful for visual changes.

For a larger change, open an issue first to discuss the approach. Please keep pull requests focused, avoid committing secrets or downloaded dependencies, and credit external data and libraries where appropriate.

## Reporting bugs

Open a GitHub issue with the steps to reproduce the problem, what you expected, what happened, your browser and operating system, and any relevant PDB ID or console error. Don't include private information.

## License

By submitting a contribution, you agree that it may be distributed under this project's [MIT License](LICENSE).
